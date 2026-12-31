"""Offline, development only. Rank whole predicate paths before looking at gold."""
import hashlib
import json
import os
from tempfile import TemporaryDirectory
from unittest.mock import patch

from app import chain, decision, gateway, safety, store, terms
from benchmarks import jev_path_probe as probe


def paths(graph, start, seen=(), labels=()):
    """Bounded search. Only unique, forward, cycle-free paths in the public schema."""
    if labels:
        yield labels
    if len(labels) == 3:
        return
    options = sorted(probe.PUBLIC.intersection(graph.predicates.get(start, ())))
    if len(options) > 16:
        return
    for label in options:
        targets = graph.targets(start, chain.Step(label))
        if len(targets) == 1:
            node = next(iter(targets))
            if node != start and node not in seen:
                yield from paths(graph, node, seen + (start,), labels + (label,))


def grams(text):
    return {text[i:i+n] for n in (1, 2) for i in range(len(text)+1-n)}


def shortlist(text, vocab, graph):
    if safety.triage(text).terminal:
        return None, []
    mentions = terms.spans(text, vocab)
    if not mentions or len(mentions[0][2]) != 1:
        return None, []
    a, b, (anchor,) = mentions[0]
    query = grams(text[:a]+text[b:])

    def relevance(labels):
        # Lexical baseline, never interpreted as model confidence.
        tokens = set().union(*(grams(label) for label in labels))
        return len(tokens & query) / (len(tokens) * max(1, len(query))) ** .5

    ranked = sorted(paths(graph, anchor), key=lambda item: (-relevance(item), item))
    return anchor, ranked[:16]


def rank_inputs():
    with store.request_scope():
        _, _, graph, vocab = store.request_snapshot()
        return {key: shortlist(text, vocab, graph) for key, text in probe.inputs().items()}


def build_request(text, vocab, graph, chosen=None):
    """Selection, then independent verification. Do not expose evidence or answers."""
    anchor, menu = shortlist(text, vocab, graph)
    if not menu:
        return None
    a, b, _ = terms.spans(text, vocab)[0]
    # A graph revision can change a destination without changing predicate names.
    # Bind the local projection by digest, never expose destination names or passages.
    binding = []
    for path in menu:
        current = anchor
        for label in path:
            targets = graph.targets(current, chain.Step(label))
            node = next(iter(targets))
            binding.append([current, label, node, sorted(targets[node])])
            current = node
    state = dict(question=text, start=text[a:b], projection=digest(binding))
    if chosen is None:
        options = {f'p{i}': ' → '.join(path) for i, path in enumerate(menu)}
        questions = dict(path=dict(type='choice', criteria=dict(options, reject='No unique match'),
            instructions='Choose the exact complete forward path. Reject if ambiguous or constrained.'))
    else:
        if chosen not in menu:
            return None
        state['path'] = ' → '.join(chosen)
        checks = {'scope': 'Only one affirmative forward query, no source restriction, count, '
                           'negation, extra attribute or unresolved reference.',
                  'end': 'The final node exactly answers the question without omitted steps.'}
        for i, label in enumerate(chosen, 1):
            checks[f'hop{i}'] = f'Step {i} ({label}) is entailed in the stated forward direction.'
        questions = {key: dict(type='choice', criteria=dict(yes=rule, reject='False or unclear'),
                               instructions='Reject if uncertain.') for key, rule in checks.items()}
    return dict(model=decision.DEFAULT_JEV_MODEL, state=state, questions=questions)


def digest(request):
    return hashlib.sha256(json.dumps(request, sort_keys=True).encode()).hexdigest()


def checked(request, receipt):
    if not request or not isinstance(receipt, dict) or receipt.get('id') != digest(request):
        raise ValueError('request mismatch')
    body = receipt['response']
    if body['model'] != request['model'] or set(body['answers']) != set(request['questions']):
        raise ValueError('response mismatch')
    answers = {}
    for key, question in request['questions'].items():
        choice, value = decision._choice(body, key, question['criteria'])
        if value < .80 or choice == 'reject':
            raise ValueError('abstain')
        answers[key] = choice
    return answers


def validate(text, vocab, graph, selection, confirmation):
    """Fail closed. A partial chain is never returned, even for a late low score."""
    try:
        req = build_request(text, vocab, graph)
        key = checked(req, selection)['path']
        anchor, menu = shortlist(text, vocab, graph)
        path = menu[int(key[1:])]
        checked(build_request(text, vocab, graph, path), confirmation)
        return anchor, path
    except (KeyError, IndexError, TypeError, AttributeError, ValueError):
        return None


def controlled(text, target):
    """Gold-conditioned ceiling only. Script the existing probe, never a model score."""
    def scripted(request):
        labels = request['questions']['step']['criteria']
        i = len(request['state']['path'].split(' -> ')) if request['state']['path'] != 'empty' else 0
        if i == len(target):
            return 'done', 1.0
        return next(k for k, v in labels.items() if v == target[i]), 1.0

    result = probe.diagnostic(text, scripted)
    return result.get('proof', [])


def run():
    choices = rank_inputs()
    expected = {r['case']: r for r in probe.sag2_paired.cases()}
    rows = {}
    for key, (anchor, menu) in choices.items():
        row = rows[key] = dict(size=len(menu), top=menu[:1])
        if key not in expected:
            continue
        case = expected[key]
        target = tuple(link[1] for link in case['links'])
        row['anchor_ok'] = anchor == case['nodes'][0]
        row['rank'] = menu.index(target)+1 if row['anchor_ok'] and target in menu else None
        if row['rank']:
            proof = controlled(probe.inputs()[key], target)
            row['oracle_proof'] = proof
            row['oracle_exact'] = proof == sorted(set(case['expected']))
    group = [r for r in rows.values() if 'rank' in r]
    return dict(scope='development only; oracle uses gold labels; no semantic model scores',
                recall={k: sum(bool(r['rank'] and r['rank'] <= k) for r in group) for k in (1,4,16)},
                n=len(group), oracle_exact=sum(r.get('oracle_exact', False) for r in group),
                negatives_with_candidates=sum(bool(r['size']) for k,r in rows.items() if k.startswith('N')),
                rows=rows)


if __name__ == '__main__':
    with TemporaryDirectory() as d, patch.dict(os.environ, ECG_DB=d+'/db',
            ECG_SEED_PROFILE='textbooks', ECG_ATTACHMENT_DIR=d+'/files'), patch.object(
            gateway, 'post', side_effect=RuntimeError('offline')) as net:
        store.init()
        print(json.dumps(run(), ensure_ascii=False, indent=2))
        if net.called:
            raise RuntimeError('unexpected network request')
