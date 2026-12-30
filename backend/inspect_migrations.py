import ast
from pathlib import Path

folder = Path("alembic/versions")

for file in sorted(folder.glob("*.py")):
    print("\n" + "=" * 90)
    print("FILE:", file.name)

    try:
        source = file.read_text(encoding="utf-8-sig")
        tree = ast.parse(source)

        for node in tree.body:
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                if node.name in ("upgrade", "downgrade"):
                    print(f"\n--- {node.name.upper()} ---")
                    print(ast.get_source_segment(source, node))

    except Exception as exc:
        print("ERROR:", exc)
