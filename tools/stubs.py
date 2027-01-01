"""Tell an exercise that is still to be written from one that has been written.

Used by the guard in .claude/hooks/, which stops an assistant from filling one in, and by
tools/check.py, which makes sure that none is published solved.
"""

from __future__ import annotations

import ast


def functions(source: str) -> dict[str, ast.FunctionDef]:
    """Every function and method by its dotted name, wherever it is in the file."""
    found: dict[str, ast.FunctionDef] = {}

    def walk(node: ast.AST, prefix: str) -> None:
        for child in ast.iter_child_nodes(node):
            if isinstance(child, ast.FunctionDef | ast.AsyncFunctionDef):
                found[prefix + child.name] = child
                walk(child, f"{prefix}{child.name}.")
            elif isinstance(child, ast.ClassDef):
                walk(child, f"{prefix}{child.name}.")
            else:
                walk(child, prefix)

    walk(ast.parse(source), "")
    return found


def code_of(fn: ast.FunctionDef) -> list[ast.stmt]:
    """The body without its docstring."""
    first = fn.body[0]
    is_doc = isinstance(first, ast.Expr) and isinstance(first.value, ast.Constant) and isinstance(first.value.value, str)
    return fn.body[1:] if is_doc else fn.body


def is_stub(fn: ast.FunctionDef) -> bool:
    """Only `raise NotImplementedError(...)` under the docstring."""
    code = code_of(fn)
    if len(code) != 1 or not isinstance(code[0], ast.Raise) or code[0].exc is None:
        return False
    what = code[0].exc.func if isinstance(code[0].exc, ast.Call) else code[0].exc
    return isinstance(what, ast.Name) and what.id == "NotImplementedError"


def same_code(a: ast.FunctionDef, b: ast.FunctionDef) -> bool:
    return [ast.dump(s) for s in code_of(a)] == [ast.dump(s) for s in code_of(b)]


def is_exercise(name: str) -> bool:
    """Helpers that ship complete: `_demo`, `benchmark`, and the self-check in a stretch file."""
    return not name.startswith("_") and "." not in name and name not in ("benchmark", "main")
