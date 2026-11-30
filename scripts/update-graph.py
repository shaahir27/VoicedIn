"""Rebuild VoicedIn's Graphify AST knowledge graph in graphify-out/."""

from pathlib import Path
import sys


def main() -> int:
    try:
        from graphify.watch import _rebuild_code
    except ImportError:
        print(
            "graphifyy is not installed. Run with:\n"
            "  uv tool run --from graphifyy python scripts/update-graph.py",
            file=sys.stderr,
        )
        return 1

    repo_root = Path(__file__).resolve().parent.parent
    ok = _rebuild_code(repo_root, force=True, block_on_lock=True)
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
