"""Static dependency-direction regression for issue #82.

Parses every ``app/**/*.py`` module with ``ast``, resolving relative imports and
including function-level (delayed) imports while ignoring ``if TYPE_CHECKING``
branches.  Duplicate same-direction edges collapse, and each simple cycle is
reported once in a canonical rotation.

The baseline (before moving ``apply_batch`` / ``index_availability`` to the
upper publication layer) had zero import-time cycles but two delayed-import
cycles::

    store -> source_contract -> store
    store -> source_contract -> vector_index -> store

The synthetic fixture below reproduces that exact shape so the analyzer is
proven non-vacuous.  The live ``app/`` graph must have no cycles at all.
"""

from __future__ import annotations

import ast
import os
import subprocess
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
APP_ROOT = ROOT / "app"

BASELINE_EDGES = {
    "store": {"source_contract"},
    "source_contract": {"store", "vector_index"},
    "vector_index": {"store"},
}
BASELINE_CYCLES = [
    ("source_contract", "store"),
    ("source_contract", "vector_index", "store"),
]

BASELINE_FILES = {
    "models.py": "class Article:\n    pass\n",
    "store.py": "from . import source_contract\n",
    "source_contract.py": (
        "from .models import Article\n"
        "\n"
        "def apply_batch(con, articles, actor):\n"
        "    from . import store\n"
        "    return store\n"
        "\n"
        "def index_availability(con, graph=None):\n"
        "    from . import store, vector_index\n"
        "    return store, vector_index\n"
    ),
    "vector_index.py": "from . import store\n",
}


def _module_name(path: Path, root: Path) -> str:
    parts = list(path.relative_to(root).with_suffix("").parts)
    if parts and parts[-1] == "__init__":
        parts = parts[:-1]
    return ".".join(parts)


def _resolve(current: str, level: int, module: str | None) -> str:
    """Resolve a relative ``from`` import against the current module name."""
    if level == 0:
        return module or ""
    parts = current.split(".")
    base = parts[:-level] if level <= len(parts) else []
    if module:
        base = [*base, *module.split(".")]
    return ".".join(base)


def _is_type_checking(test: ast.expr) -> bool:
    return (isinstance(test, ast.Name) and test.id == "TYPE_CHECKING") or (
        isinstance(test, ast.Attribute) and test.attr == "TYPE_CHECKING"
    )


def _edges_for(path: Path, current: str, known: set[str], include_functions: bool):
    tree = ast.parse(path.read_text(encoding="utf-8"))
    edges: set[str] = set()

    def add(target: str | None) -> None:
        if target and target in known:
            edges.add(target)

    def walk(node: ast.AST) -> None:
        if not include_functions and isinstance(
            node, (ast.FunctionDef, ast.AsyncFunctionDef)
        ):
            return
        if isinstance(node, ast.If) and _is_type_checking(node.test):
            for child in node.orelse:
                walk(child)
            return
        if isinstance(node, ast.Import):
            for alias in node.names:
                add(alias.name)
                # ``import a.b`` also imports package ``a`` when it is known.
                parts = alias.name.split(".")
                for index in range(1, len(parts)):
                    add(".".join(parts[:index]))
        elif isinstance(node, ast.ImportFrom):
            if node.module is None and node.level:
                base = _resolve(current, node.level, None)
                for alias in node.names:
                    add(f"{base}.{alias.name}" if base else alias.name)
            else:
                base = _resolve(current, node.level, node.module)
                add(base)
                for alias in node.names:
                    candidate = f"{base}.{alias.name}" if base else alias.name
                    if candidate in known:
                        add(candidate)
                    elif alias.name != "*":
                        # ``from pkg import symbol`` is an edge to pkg only;
                        # the candidate check above already handled submodules.
                        pass
        for child in ast.iter_child_nodes(node):
            walk(child)

    walk(tree)
    return edges


def import_graph(root: Path, *, include_functions: bool = True) -> dict[str, set[str]]:
    files = sorted(root.rglob("*.py"))
    modules = {_module_name(path, root): path for path in files}
    known = set(modules)
    # Implicit namespace packages also resolve relative imports internally.
    for name in list(modules):
        parts = name.split(".")
        for index in range(1, len(parts)):
            known.add(".".join(parts[:index]))
    return {
        name: _edges_for(path, name, known, include_functions)
        for name, path in modules.items()
    }


def _canonical(cycle: list[str]) -> tuple[str, ...]:
    index = cycle.index(min(cycle))
    return tuple(cycle[index:] + cycle[:index])


def simple_cycles(graph: dict[str, set[str]]) -> list[tuple[str, ...]]:
    """Enumerate directed simple cycles, rotated to a canonical starting node."""
    nodes = sorted(graph)
    found: set[tuple[str, ...]] = set()

    for start in nodes:
        def walk(node: str, path: list[str]) -> None:
            for nxt in sorted(graph.get(node, ())):
                if nxt not in graph:
                    continue
                if nxt == start and len(path) > 1:
                    found.add(_canonical(path))
                elif nxt > start and nxt not in path:
                    walk(nxt, [*path, nxt])

        walk(start, [start])
    return sorted(found)


def test_analyzer_detects_the_two_baseline_cycles(tmp_path):
    package = tmp_path / "app"
    package.mkdir()
    for name, content in BASELINE_FILES.items():
        (package / name).write_text(content, encoding="utf-8")

    all_edges = import_graph(package, include_functions=True)
    assert simple_cycles(all_edges) == BASELINE_CYCLES
    # Without delayed imports the baseline module-init graph is acyclic.
    top_edges = import_graph(package, include_functions=False)
    assert simple_cycles(top_edges) == []
    # The same result from the embedded baseline edge set (independent of AST).
    assert simple_cycles(BASELINE_EDGES) == BASELINE_CYCLES
    # TYPE_CHECKING-only imports and duplicate edges must not add edges/cycles.
    (package / "checking_only.py").write_text(
        "from typing import TYPE_CHECKING\n"
        "if TYPE_CHECKING:\n"
        "    from . import store\n"
        "from . import store\n"
        "from . import store\n",
        encoding="utf-8",
    )
    checked = import_graph(package, include_functions=True)
    assert checked["checking_only"] == {"store"}
    assert simple_cycles(checked) == BASELINE_CYCLES


def test_app_import_graph_is_acyclic_and_contract_is_pure():
    full = import_graph(APP_ROOT, include_functions=True)
    assert simple_cycles(full) == []
    top = import_graph(APP_ROOT, include_functions=False)
    assert simple_cycles(top) == []

    # Source contracts keep only rules: no edge back to storage, indexing or
    # the upper publication service, even through delayed imports.
    assert not (
        full["source_contract"]
        & {"store", "vector_index", "publication", "backup", "jobs"}
    )
    # The upper publication layer owns both directions.
    assert {"store", "source_contract", "vector_index"} <= full["publication"]
    # store -> source_contract and vector_index -> store remain allowed.
    assert "source_contract" in full["store"]
    assert "store" in full["vector_index"]


def test_no_dynamic_import_hiding():
    source = (APP_ROOT / "source_contract.py").read_text(encoding="utf-8")
    assert "__import__" not in source
    assert "importlib" not in source

    for path in sorted(APP_ROOT.rglob("*.py")):
        tree = ast.parse(path.read_text(encoding="utf-8"))
        for node in ast.walk(tree):
            if isinstance(node, ast.Call):
                assert not (
                    isinstance(node.func, ast.Name) and node.func.id == "__import__"
                ), path
                assert not (
                    isinstance(node.func, ast.Attribute)
                    and node.func.attr == "import_module"
                ), path
            if isinstance(node, ast.ImportFrom) and node.module:
                for alias in node.names:
                    assert alias.name != "import_module", path


IMPORT_ORDERS = [
    ("store",),
    ("source_contract",),
    ("vector_index",),
    ("sag2",),
    ("publication",),
    ("app.main", "source_contract", "store", "vector_index", "sag2", "publication"),
    ("publication", "vector_index", "store", "source_contract", "app.main"),
]


@pytest.mark.parametrize("order", IMPORT_ORDERS)
def test_import_orders_succeed_in_fresh_process(order, tmp_path):
    lines = ["import importlib"]
    for name in order:
        target = name if "." in name else f"app.{name}"
        lines.append(f"importlib.import_module({target!r})")
    lines.append("print('ok')")
    env = dict(os.environ)
    env["ECG_DB"] = str(tmp_path / "import-order.sqlite3")
    env["ECG_SEED_PROFILE"] = "core"
    env["PYTHONIOENCODING"] = "utf-8"
    for missing in (
        "NEO4J_URI",
        "JEV_API_KEY",
        "TYPESAFE_API_KEY",
        "WEMM_API_KEY",
        "LINGSHU_API_KEY",
        "QWEN_RERANK_API_KEY",
    ):
        env.pop(missing, None)
    completed = subprocess.run(
        [sys.executable, "-c", "; ".join(lines)],
        cwd=ROOT,
        env=env,
        capture_output=True,
        text=True,
        encoding="utf-8",
        timeout=120,
    )
    assert completed.returncode == 0, completed.stderr
    assert "ok" in completed.stdout