"""Static import-cycle regression for issue #82.

The graph walks every import statement in app/, including imports nested in
functions/methods, resolves relative imports and ignores TYPE_CHECKING-only
edges.  A runtime ``import`` smoke check alone would not catch the two lazy
cycles this test guards against, because each module imports successfully in
isolation.  The graph is traversal-order independent: cycle detection and
reachability are computed over the whole fleet of modules, not from a single
import order.
"""

from __future__ import annotations

import ast
import itertools
import os
import subprocess
import sys
from collections import deque
from functools import lru_cache
from pathlib import Path

import pytest

PROJECT_ROOT = Path(__file__).resolve().parents[1]
APP_ROOT = PROJECT_ROOT / "app"
CORE_MODULES = ("app.store", "app.source_contract", "app.vector_index", "app.publication")


def _module_name(path: Path) -> str:
    parts = list(path.relative_to(PROJECT_ROOT).with_suffix("").parts)
    if parts[-1] == "__init__":
        parts.pop()
    return ".".join(parts)


@lru_cache(maxsize=1)
def _module_index() -> dict[str, Path]:
    return {
        _module_name(path): path
        for path in sorted(APP_ROOT.rglob("*.py"))
        if "__pycache__" not in path.parts
    }


def _is_type_checking(test: ast.expr) -> bool:
    if isinstance(test, ast.Name):
        return test.id == "TYPE_CHECKING"
    if isinstance(test, ast.Attribute):
        return test.attr == "TYPE_CHECKING"
    return False


def _module_edges(path: Path, module: str, modules: dict[str, Path]) -> set[str]:
    """All statically visible import edges, including imports inside functions."""
    tree = ast.parse(path.read_text(encoding="utf-8"), filename=str(path))
    edges: set[str] = set()

    def add(name: str) -> None:
        if name in modules:
            edges.add(name)

    class Collector(ast.NodeVisitor):
        def visit_If(self, node: ast.If) -> None:
            if _is_type_checking(node.test):
                # Imports guarded by TYPE_CHECKING never execute at runtime.
                for child in node.orelse:
                    self.visit(child)
                return
            self.generic_visit(node)

        def visit_Import(self, node: ast.Import) -> None:
            for alias in node.names:
                add(alias.name)

        def visit_ImportFrom(self, node: ast.ImportFrom) -> None:
            if node.module == "__future__":
                return
            if node.level:
                # A package __init__ is its own package; a module's package is
                # its parent.
                source_path = modules[module]
                if source_path.name == "__init__.py":
                    package = module
                else:
                    package = module.rpartition(".")[0]
                parts = package.split(".") if package else []
                keep = len(parts) - (node.level - 1)
                base_parts = parts[:keep] if keep > 0 else []
                if node.module:
                    base_parts += node.module.split(".")
                base = ".".join(base_parts)
                if node.module:
                    add(base)
            else:
                base = node.module or ""
                add(base)
            for alias in node.names:
                if alias.name == "*":
                    continue
                add((base + "." if base else "") + alias.name)

    Collector().visit(tree)
    edges.discard(module)
    return edges


@lru_cache(maxsize=1)
def import_graph() -> dict[str, frozenset[str]]:
    modules = _module_index()
    return {
        module: frozenset(_module_edges(path, module, modules))
        for module, path in modules.items()
    }


def _find_cycle(graph: dict[str, frozenset[str]], start: str) -> list[str] | None:
    """Return one cycle reachable from ``start`` (DFS colors), if any."""
    color: dict[str, int] = {}
    path: list[str] = []

    def search(node: str) -> list[str] | None:
        color[node] = 1
        path.append(node)
        for nxt in sorted(graph.get(node, ())):
            if color.get(nxt, 0) == 1:
                return path[path.index(nxt):] + [nxt]
            if color.get(nxt, 0) == 0:
                found = search(nxt)
                if found:
                    return found
        path.pop()
        color[node] = 2
        return None

    return search(start)


def _reachable(graph: dict[str, frozenset[str]], start: str) -> set[str]:
    seen: set[str] = set()
    stack = [start]
    while stack:
        for nxt in graph.get(stack.pop(), ()):
            if nxt not in seen:
                seen.add(nxt)
                stack.append(nxt)
    return seen


def _shortest_path(graph: dict[str, frozenset[str]], start: str, goal: str):
    queue = deque([[start]])
    seen = {start}
    while queue:
        path = queue.popleft()
        if path[-1] == goal:
            return path
        for nxt in graph.get(path[-1], ()):
            if nxt not in seen:
                seen.add(nxt)
                queue.append(path + [nxt])
    return None


def _cyclic_components(graph: dict[str, frozenset[str]]) -> list[list[str]]:
    """Tarjan SCCs with more than one node: these are exactly the import cycles."""
    index = 0
    indices: dict[str, int] = {}
    low: dict[str, int] = {}
    stack: list[str] = []
    on_stack: set[str] = set()
    components: list[list[str]] = []

    def visit(node: str) -> None:
        nonlocal index
        indices[node] = low[node] = index
        index += 1
        stack.append(node)
        on_stack.add(node)
        for nxt in graph.get(node, ()):
            if nxt not in indices:
                visit(nxt)
                low[node] = min(low[node], low[nxt])
            elif nxt in on_stack:
                low[node] = min(low[node], indices[nxt])
        if low[node] == indices[node]:
            component = []
            while True:
                member = stack.pop()
                on_stack.remove(member)
                component.append(member)
                if member == node:
                    break
            if len(component) > 1:
                components.append(sorted(component))

    for node in sorted(graph):
        if node not in indices:
            visit(node)
    return components


def test_import_graph_is_acyclic_including_function_level_imports():
    cycles = _cyclic_components(import_graph())
    assert not cycles, "app import cycle(s) including function-level imports: " + "; ".join(
        " -> ".join(component) for component in cycles
    )


@pytest.mark.parametrize("first", CORE_MODULES)
def test_no_cycle_reachable_whichever_core_module_is_visited_first(first):
    """Rotating the traversal start must not change the acyclicity verdict."""
    graph = import_graph()
    assert _find_cycle(graph, first) is None


def test_source_contract_keeps_its_rule_boundary_below_the_services():
    graph = import_graph()
    closure = _reachable(graph, "app.source_contract")
    # Baseline cycle 1: store -> source_contract -> store.
    # Baseline cycle 2: store -> source_contract -> vector_index -> store.
    back_edges = [
        "app.source_contract -> " + target
        for target in ("app.store", "app.vector_index")
        if target in closure
    ]
    assert not back_edges, "source_contract reaches its callers again: " + "; ".join(
        back_edges
    )
    # The upper-layer service owns store/vector_index orchestration.
    assert "app.source_contract" in graph["app.store"]
    assert "app.source_contract" in graph["app.publication"]
    assert "app.store" in graph["app.vector_index"]
    assert "app.vector_index" in graph["app.publication"]


def test_core_modules_do_not_use_dynamic_imports_to_hide_edges():
    for module in CORE_MODULES:
        tree = ast.parse(
            _module_index()[module].read_text(encoding="utf-8"),
            filename=module,
        )
        offenders = []
        for node in ast.walk(tree):
            if not isinstance(node, ast.Call):
                continue
            func = node.func
            if (isinstance(func, ast.Name) and func.id == "__import__") or (
                isinstance(func, ast.Attribute) and func.attr == "import_module"
            ):
                offenders.append(node.lineno)
        assert not offenders, f"{module} hides imports at lines {offenders}"


@pytest.mark.parametrize("first", ["app.store", "app.source_contract", "app.vector_index", "app.sag2"])
def test_app_main_imports_cleanly_in_fresh_process_after_each_first_module(first, tmp_path):
    env = os.environ.copy()
    env["ECG_DB"] = str(tmp_path / "kb.sqlite3")
    env["PYTHONPATH"] = os.pathsep.join(filter(None, [str(PROJECT_ROOT), env.get("PYTHONPATH")]))
    proc = subprocess.run(
        [sys.executable, "-c", f"import {first}; import app.main"],
        cwd=PROJECT_ROOT,
        env=env,
        capture_output=True,
        text=True,
        timeout=180,
    )
    assert proc.returncode == 0, proc.stderr


def test_core_module_permutations_have_no_cycle():
    """Every import order of the former cycle participants is statically safe."""
    graph = import_graph()
    for order in itertools.permutations(CORE_MODULES[:3]):
        for first in order:
            assert _find_cycle(graph, first) is None, order
