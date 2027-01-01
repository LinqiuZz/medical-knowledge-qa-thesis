"""Offline candidate coverage ablation. No new answer or citation is produced."""
import hashlib
import json
import os
import sys
from inspect import signature
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from app import chain, gateway, sag2, store, workflow
from app.models import Question
from app.recall import Recall
from benchmarks import sag2_paired


def digest(obj):
    return hashlib.sha256(json.dumps(obj, ensure_ascii=False, sort_keys=True).encode()).hexdigest()


def ablate(pool, plan, anchor, evidence):
    """Keep input order on ties. Rank by loss of verified prefix if one support is removed."""
    if len(pool) != len(set(pool)) or any(p not in evidence for p in pool):
        raise ValueError('duplicate or unknown passage')
    result = {k: list(pool) for k in ('original', 'edges', 'endpoint')}
    if not plan or not plan.steps or not anchor:
        return result, 'no_plan'
    current = anchor
    for i in range(len(plan.steps)):
        branches = chain.branches(evidence, current, plan.steps[i:])
        if len(branches) != 1:
            return result, 'missing_or_ambiguous'
        current = next(iter(branches))

    def measure(ids):
        proof, edges, missing = chain.follow(plan, anchor, [evidence[p] for p in ids])
        return len(edges), int(missing is None), [c['id'] for c in proof]

    depth, end, proof = measure(pool)
    if not proof:
        return result, 'no_support'
    weights = dict.fromkeys(pool, (0, 0))
    for pid in proof:
        d, e, _ = measure([x for x in pool if x != pid])
        weights[pid] = (depth - d, depth + end - d - e)
    for j, arm in enumerate(('edges', 'endpoint')):
        result[arm] = sorted(pool, key=lambda p: weights[p][j], reverse=True)
    return result, 'complete' if end else 'partial'


def predict(question, evidence):
    calls = []
    search = sag2.search

    def capture(*args, **kwargs):
        params = signature(search).bind(*args, **kwargs).arguments
        calls.append((params['plan'], params['ids'], kwargs.get('prescreen', False)))
        return search(*args, **kwargs)

    q = Question(question=question, mode='sag2', decision='local', semantic=False,
                 rerank=False, generator='extract', candidate_limit=16, limit=4,
                 endpoint_lookup=False, relation_lookup=False, save_history=False)
    token = sag2.wide_initial.set(True)
    try:
        with patch.object(sag2, 'search', capture):
            answer = workflow.answer(q, Recall(None))
    finally:
        sag2.wide_initial.reset(token)
    if len(calls) > 1 or answer.get('subanswers'):
        raise ValueError('single-unit benchmark only')
    plan, ids, active = calls[0] if calls else (None, [], False)
    trace = answer.get('trace', {})
    pools = {'lexical': trace.get('retrieved_by', {}).get('bm25', []),
             'sag2': trace.get('final_candidates', [])}
    result = {}
    for stage, pool in pools.items():
        if len(pool) > (100 if stage == 'lexical' else 16):
            raise ValueError('candidate budget exceeded')
        arms, reason = ablate(pool, plan if active else None, ids[0] if active else None, evidence)
        def key(p):
            return evidence[p]['source'] + ':' + p.split('.')[-1]
        if len({key(p) for p in pool}) != len(pool):
            raise ValueError('candidate version collision')
        result[stage] = dict(size=len(pool), pool_hash=digest([key(p) for p in pool]),
                             reason=reason, top4={a: [key(p) for p in v[:4]] for a,v in arms.items()},
                             keys=[key(p) for p in pool])
    return result


def evaluate(rows, gold):
    results = {}
    for stage in ('lexical', 'sag2'):
        subset = {k: row[stage] for k, row in rows.items()}
        full = [k for k, r in subset.items() if gold[k] <= set(r.pop('keys'))]
        passed = {a: {k for k,r in subset.items() if gold[k] <= set(r['top4'][a])}
                  for a in ('original', 'edges', 'endpoint')}
        report = dict(n=len(rows), full_pool=len(full), top4={a: len(v) for a,v in passed.items()},
                      active=sum(r['reason'] != 'no_plan' for r in subset.values()))
        for x, y in [('original','edges'), ('edges','endpoint'), ('original','endpoint')]:
            report[x + '_to_' + y] = dict(gained=sorted(passed[y]-passed[x]), lost=sorted(passed[x]-passed[y]))
        results[stage] = report
    return results


def verify_inputs(name, rows):
    # External reference from the PR A wide K16 run. No expected answers.
    frozen = {
        'original': '27f0add4334373e4a24f8b5966233ae854fe46573fc77d379f53671f7e427597',
        'paraphrases': '1b69c45d38463bf227e3de5a35e9b524c48db5115e3a6417b1091ae32360be1e',
    }
    order = {key: [r['lexical']['pool_hash'], r['sag2']['pool_hash']] for key,r in rows.items()}
    if digest(order) != frozen[name]:
        raise ValueError('ordered candidates differ from PR A')


def main():
    cases = list(sag2_paired.cases())
    variants = json.loads(Path(__file__).with_name('sag2_paraphrases.json').read_text('utf8'))
    if digest(variants) != "803fbdadcaef86c2e1f1e3f84f7ac5d422c92df4c17a069235e463f831096a4a":
        raise ValueError("variant drift")
    original = {c['case']: c['question'] for c in cases}
    if len(original) != 63 or len(variants) != 12 or not variants.keys() <= original.keys():
        raise ValueError('suite changed')
    with TemporaryDirectory() as tmp, patch.dict(os.environ, ECG_DB=tmp+'/db',
            ECG_SEED_PROFILE='textbooks', ECG_ATTACHMENT_DIR=tmp+'/files', HEARTQA_SAG2_EARLY_STOP='0'), \
            patch.object(gateway, 'post', side_effect=RuntimeError('offline')) as gw:
        store.init()
        with store.database() as db:
            articles, _, evidence, _ = store.snapshot(db)
            snapshot = digest({a.source:a.model_dump(mode='json') for a in articles.values()})
        if snapshot != 'fce9cd746d1343a3ba1f9867ca6b5b3cfad74c28eb7a9c3852291eb1f109b26e':
            raise ValueError('snapshot drift')
        report = dict(snapshot=snapshot, scope='development candidate coverage only', variants=digest(variants))
        for name, questions in [('original', original), ('paraphrases', variants)]:
            rows = {k: predict(q, evidence) for k,q in questions.items()}
            verify_inputs(name, rows)
            summary = evaluate(rows, {c['case']:set(c['expected']) for c in cases})
            report[name] = dict(summary=summary, rows=rows)
        gw.assert_not_called()
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    def offline(event, args):
        if event == 'socket.connect':
            raise PermissionError('offline benchmark')
    sys.addaudithook(offline)
    main()
