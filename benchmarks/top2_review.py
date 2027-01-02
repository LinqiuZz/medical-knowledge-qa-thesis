"""Offline Top2 review. No transport, answer endpoint or production feature flag."""

from dataclasses import dataclass
import re

from app import chain, terms
from benchmarks import path_dictionary_review as ranking
from benchmarks import path_shortlist as base


_WH_TYPE = re.compile(r"哪(?:一)?(?:个|侧的?|条|种|类|处|座|项|块|扇)?$")


@dataclass(frozen=True)
class Proposal:
    anchor: str
    paths: tuple
    nodes: tuple
    selection: dict
    confirmations: tuple


def prepare(text, vocab, graph):
    """Bind both stages to ordered paths, destinations and supporting revisions."""
    anchor, menus = ranking.rank(text, vocab, graph)
    paths = tuple(menus[-1][:2])
    if not anchor or not paths:
        return None
    nodes, binding = [], []
    for path in paths:
        walk = [anchor]
        edges = []
        for label in path:
            targets = graph.targets(walk[-1], chain.Step(label))
            if len(targets) != 1:
                return None
            (dest,) = targets
            if not targets[dest] or dest in walk:
                return None
            support = []
            for pid in sorted(targets[dest]):
                card = graph[pid]
                support.append([pid, card["revision"], card["source"], card["summary"]])
            edges.append([walk[-1], label, dest, support])
            walk.append(dest)
        nodes.append(tuple(walk))
        binding.append(edges)
    a, b, _ = terms.spans(text, vocab)[0]
    state = dict(question=text, start=text[a:b], projection=base.digest(binding))
    choices = {f"p{i}": " → ".join(p) for i, p in enumerate(paths)}
    choices["reject"] = "Neither path is uniquely justified."
    instruction = (
        "Select the complete forward path only if all constraints are satisfied. "
        "Reject negation, source restrictions, counts, extra attributes, "
        "unresolved references and ambiguous alternatives."
    )
    selection = dict(
        model=base.decision.DEFAULT_JEV_MODEL,
        state=state,
        questions={"path": dict(type="choice", criteria=choices, instructions=instruction)},
    )
    confirmations = []
    for i, path in enumerate(paths):
        # Keep the original verifier's scope, end and per-hop checks.
        check = base.build_request(text, vocab, graph, path)
        if check is None:
            return None
        check["state"].update(
            projection=state["projection"], selection=base.digest(selection), option=f"p{i}"
        )
        confirmations.append(check)
    return Proposal(anchor, paths, tuple(nodes), selection, tuple(confirmations))


def repeats_requested_type(text, vocab, terminal):
    """Veto a category echoed as its own instance. Not proof of membership."""
    for start, _, ids in terms.spans(text, vocab):
        if terminal in ids and _WH_TYPE.search(terms.norm(text[:start])):
            return True
    return False


def review(text, vocab, graph, selection, confirmation):
    """Validate receipts locally. A failure never causes a retry with option two."""
    proposal = prepare(text, vocab, graph)
    if proposal is None:
        return None
    try:
        choice = base.checked(proposal.selection, selection)["path"]
        i = int(choice[1:])
        base.checked(proposal.confirmations[i], confirmation)
    except (KeyError, TypeError, IndexError, ValueError, AttributeError):
        return None
    if repeats_requested_type(text, vocab, proposal.nodes[i][-1]):
        return None
    return proposal.anchor, proposal.paths[i]


def eligible(text, proposal, choice, vocabulary):
    """Conservative shadow filter. Known characters do not prove semantic equivalence."""
    return guard_reason(text, proposal, choice, vocabulary) == "accepted"


def guard_reason(text, proposal, choice, vocabulary):
    """First failed check after receipt verification; never use scoring labels."""
    if not proposal:
        return "no_proposal"
    if not choice:
        return "no_choice"
    if proposal.anchor != choice[0] or choice[1] not in proposal.paths:
        return "unbound_path"
    if len(set(proposal.nodes)) != len(proposal.paths):
        return "same_nodes"
    known = set(vocabulary)
    for label in choice[1]:
        known.update(label)
        for form in ranking.REFINED.get(label, ()):
            known.update(form)
    if any(ch not in known and ch not in "，,。？? " for ch in text):
        return "uncovered_character"
    return "accepted"
