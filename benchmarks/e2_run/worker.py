"""Worker accepts PublicCase rows on stdin. It receives no P2 key or label."""

import json
import os
import sys
from pathlib import Path


def guard(root):
    # Prevent accidental access in Python. This is not a separate OS principal.
    prefix = os.path.normcase(os.path.abspath(root))

    def deny(event, args):
        if event in {"subprocess.Popen", "os.system"}:
            raise PermissionError("subprocess")
        if (
            event in {"open", "os.listdir", "os.scandir", "sqlite3.connect"}
            and args
            and isinstance(args[0], (str, bytes, os.PathLike))
        ):
            name = os.path.normcase(os.path.abspath(os.fsdecode(args[0])))
            if name == prefix or name.startswith(prefix + os.sep):
                raise PermissionError("sealed")

    sys.addaudithook(deny)
    try:
        open(root / "private" / "gold.key", "rb").close()
    except PermissionError as e:
        if str(e) == "sealed":
            return
    raise RuntimeError("isolation")


def main():
    guard(Path("runtime/e2-blind-1217"))
    from benchmarks.e2.contracts import PublicCase

    from .replay import (
        DESIGN,
        Question,
        Recall,
        baseline,
        decision,
        one,
        planner,
        require,
        workflow,
    )

    online = sys.argv[1] == "rescue"
    if online:
        settings = decision._jev_settings()
        require(
            settings
            and settings[2] == planner.MODEL
            and settings[0] == decision.DEFAULT_JEV_URL,
            "settings",
        )
    else:
        require(not decision._jev_settings(), "offline credentials")
    workflow.answer(
        Question(question="心房颤动是什么意思？", **DESIGN["query"]), Recall(None)
    )

    def emit(msg):
        print(json.dumps(msg), flush=True)

    emit({"ready": True})
    for line in sys.stdin:
        order, row = json.loads(line)
        case = PublicCase.model_validate(row)
        result = one(case.question, order, emit) if online else baseline(case.question)
        emit({"row": dict(id=case.id, **result)})


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:  # noqa: BLE001 - suppress sensitive diagnostics
        # Never emit validation errors with data values.
        import traceback

        print(
            "worker halted",
            type(exc).__name__,
            [
                (Path(x.filename).name, x.lineno)
                for x in traceback.extract_tb(exc.__traceback__)
            ][-6:],
            file=sys.stderr,
        )
        sys.exit(1)
