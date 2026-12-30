from app import chain, sag2, store


def test_initial_proof_checks_published_alternatives():
    plan = chain.Plan((chain.Step("edge"),), None)

    def card(pid, *targets):
        return dict(id=pid, kind="definition", summary=pid, entities=[pid],
                    relations=[dict(subject="a", predicate="edge", object=t)
                               for t in targets])

    index = store.Evidence({"a": card("a", "b"), "b": card("b")})
    assert sag2.initial_proof_complete(plan, "a", ["a", "b"], index)
    assert not sag2.initial_proof_complete(plan, "a", ["a"], index)
    assert not sag2.initial_proof_complete(plan, "a", ["a", "b"], dict(index))
    ambiguous = store.Evidence({**index, "c": card("c", "c")})
    assert not sag2.initial_proof_complete(plan, "a", ["a", "b"], ambiguous)


def test_switch_and_candidate_limit(monkeypatch):
    plan = chain.Plan((chain.Step("edge"),), None)
    edge = dict(subject="a", predicate="edge", object="b")
    index = store.Evidence({
        key: dict(id=key, kind="definition", summary=key, excerpt=key, entities=[key],
                  relations=[edge] if key == "a" else [])
        for key in ("a", "b", "c")
    })
    monkeypatch.setattr(sag2, "activation", lambda *args, **kwargs: [])
    monkeypatch.setattr(sag2, "expand", lambda *args, **kwargs: ([], []))

    def run(order):
        trace = {}
        ranked = sag2.search(None, "a", order, ["a"], "definition",
                             index, {"b": {"aliases": []}}, 2, plan, trace)
        assert len(ranked) <= 2
        return trace["expansion"]

    monkeypatch.delenv("HEARTQA_SAG2_EARLY_STOP", raising=False)
    assert "early_stop" not in run(["a", "b", "c"])
    monkeypatch.setenv("HEARTQA_SAG2_EARLY_STOP", "1")
    assert "early_stop" not in run(["a", "c", "b"])
    record = run(["a", "b", "c"])
    assert record["early_stop"] == "unique_initial_proof"
    assert not record["rounds"]
