"""Registration invariants and fabricated, non-medical contract examples."""

import json
import re
from copy import deepcopy

import pytest
from pydantic import ValidationError

from benchmarks.e2.contracts import GoldCase, PlanningProposal, PublicCase
from benchmarks.e2.verify import HERE, check_design, check_files, sha


def examples(name):
    text = (HERE / name).read_text("utf8")
    return [json.loads(x) for x in re.findall(r"```json\n(.*?)\n```", text, re.DOTALL)]


def test_examples_and_information_boundary():
    public, gold = examples("labels.md")
    assert PublicCase.model_validate(public).id == GoldCase.model_validate(gold).id
    with pytest.raises(ValidationError):
        PublicCase.model_validate({**public, "group": gold["group"]})
    proposal = examples("shadow.md")[0]
    PlanningProposal.model_validate(proposal)
    with pytest.raises(ValidationError):
        PlanningProposal.model_validate({**proposal, "route": "rag"})


@pytest.mark.parametrize(
    "problem",
    ["offset", "order", "alternative", "empty", "excluded", "forward", "status"],
)
def test_bad_labels(problem):
    _, gold = examples("labels.md")
    unit = gold["units"][0]
    if problem == "offset":
        unit["mentions"][0]["start"] = 0
    elif problem == "order":
        unit["mentions"].reverse()
    elif problem == "alternative":
        unit["direct_options"].append(["notes.3", "notes.2"])
    elif problem == "empty":
        unit["direct_options"] = []
    elif problem == "excluded":
        unit["mentions"][1]["role"] = "excluded"
    elif problem == "forward":
        unit["antecedent"] = 1
    else:
        gold["status"] = "clinical"
    with pytest.raises(ValidationError):
        GoldCase.model_validate(gold)


@pytest.mark.parametrize(
    "problem",
    ["duplicate", "boolean", "nan", "out_of_range", "unknown", "cycle", "invented"],
)
def test_bad_proposals(problem):
    proposal = examples("shadow.md")[0]
    unit = proposal["units"][0]
    role = unit["roles"][1]
    if problem == "duplicate":
        role["index"] = 0
    elif problem == "boolean":
        role["confidence"] = True
    elif problem == "nan":
        role["confidence"] = float("nan")
    elif problem == "out_of_range":
        role["confidence"] = 1.01
    elif problem == "unknown":
        role["role"] = "unknown"
    elif problem == "cycle":
        unit.update(antecedent=0, antecedent_confidence=0.99)
    else:
        role["entity"] = "invented"
    with pytest.raises(ValidationError):
        PlanningProposal.model_validate(proposal)


def test_predeclared_estimand_and_arms():
    design = json.loads((HERE / "design.json").read_text("utf8"))
    check_design(design)
    assert design["n"] == 96 and design["primary"]["contrast"] == "B-A"
    bad = deepcopy(design)
    bad["arms"]["B"]["evidence"] = True
    with pytest.raises(ValueError, match="Confounded"):
        check_design(bad)
    design["primary"]["denominator"] = 80
    with pytest.raises(ValueError, match="denominator"):
        check_design(design)


def test_file_drift_and_unlisted_source_are_rejected(tmp_path):
    app = tmp_path / "app"
    app.mkdir()
    source = app / "baseline.py"
    source.write_bytes(b"original\r\n")
    lock = {
        "registration": {},
        "baseline": {"app/baseline.py": sha(source)},
        "history": {},
        "e1": {},
    }
    source.write_bytes(b"original\n")
    check_files(lock, tmp_path)
    (app / "new.py").write_text("extra")
    with pytest.raises(ValueError, match="module set"):
        check_files(lock, tmp_path)
    source.write_text("changed")
    with pytest.raises(ValueError, match="Changed baseline"):
        check_files(lock, tmp_path)
