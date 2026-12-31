from types import SimpleNamespace
import pytest

from benchmarks import path_shortlist as p


class Graph:
    def __init__(self):
        self.predicates = {'A': {'记录器官'}, 'B': {'主要体循环泵'}, 'C': {'记录器官'}}
        self.destinations = {'A': {'B'}, 'B': {'C'}, 'C': {'A'}}

    def targets(self, start, step):
        assert not step.reverse
        return {node: ['v1.1'] for node in self.destinations[start]}


def fixture_receipt(req, choice):
    answers = {name: dict(type='choice', choice=choice, confidence=.8) for name in req['questions']}
    return dict(id=p.digest(req), response=dict(model=req['model'], answers=answers))


@pytest.fixture()
def pair(monkeypatch):
    monkeypatch.setattr(p.terms, 'spans', lambda *args: [(0, 1, ('A',))])
    monkeypatch.setattr(p.safety, 'triage', lambda text: SimpleNamespace(terminal=False))
    data = ('甲记录器官主要体循环泵', {}, Graph())
    target = ('记录器官', '主要体循环泵')
    index = p.shortlist(*data)[1].index(target)
    return (*data, fixture_receipt(p.build_request(*data), 'p'+str(index)),
            fixture_receipt(p.build_request(*data, target), 'yes'))


def test_roundtrip_and_cycle(pair):
    assert len(list(p.paths(pair[2], 'A'))) == 2
    assert p.validate(*pair) == ('A', ('记录器官', '主要体循环泵'))


@pytest.mark.parametrize('field', ['scope','end','hop1','hop2'])
@pytest.mark.parametrize('bad', [.799, True, float('nan'), 2, '1'])
def test_component_fallback(pair, field, bad):
    pair[4]['response']['answers'][field]['confidence'] = bad
    assert p.validate(*pair) is None


@pytest.mark.parametrize('issue', ['missing','direction','endpoint','ambiguous','drift','model','extra',
                                   'reject','safety','anchor','first','unknown'])
def test_fallback(pair, issue, monkeypatch):
    _, _, graph, sel, conf = pair
    if issue == 'missing':
        del conf['response']['answers']['hop2']
    if issue == 'direction':
        graph.predicates.pop('B')
    if issue == 'endpoint':
        graph.destinations['B'] = {'D'}
    if issue == 'ambiguous':
        graph.destinations['B'].add('D')
    if issue == 'drift':
        conf['id'] = sel['id']
    if issue == 'model':
        sel['response']['model'] = 'other'
    if issue == 'extra':
        conf['response']['answers']['hop4'] = {}
    if issue == 'reject':
        conf['response']['answers']['scope']['choice'] = 'reject'
    if issue == 'safety':
        monkeypatch.setattr(p.safety, 'triage', lambda text: SimpleNamespace(terminal=True))
    if issue == 'anchor':
        monkeypatch.setattr(p.terms, 'spans', lambda *args: [])
    if issue == 'first':
        sel['response']['answers']['path']['confidence'] = .79
    if issue == 'unknown':
        sel['response']['answers']['path']['choice'] = 'p99'
    assert p.validate(*pair) is None
