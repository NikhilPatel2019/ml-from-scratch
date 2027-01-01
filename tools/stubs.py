"""Tell an exercise that is still to be written from one that has been written.

Used by the guard in .claude/hooks/, which stops an assistant from filling one in, and by
tools/check.py, which makes sure that none is published solved.
"""

from __future__ import annotations

import ast
from collections import Counter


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
    """Only `raise NotImplementedError("...")` under the docstring, and nothing wrapped around it."""
    code = code_of(fn)
    if fn.decorator_list or len(code) != 1 or not isinstance(code[0], ast.Raise) or code[0].exc is None:
        return False
    what = code[0].exc
    if isinstance(what, ast.Call):
        if what.keywords or not all(isinstance(a, ast.Constant) for a in what.args):
            return False
        what = what.func
    return isinstance(what, ast.Name) and what.id == "NotImplementedError"


def without_docstrings(source: str) -> str:
    """Everything a file does. Two files that differ only in comments and docstrings are equal here."""
    tree = ast.parse(source)
    for node in ast.walk(tree):
        if isinstance(node, ast.Module | ast.ClassDef | ast.FunctionDef | ast.AsyncFunctionDef) and \
                node.body and ast.get_docstring(node, clean=False) is not None:
            node.body = node.body[1:]
    return ast.dump(tree)


def meanings(source: str) -> Counter[str]:
    """How many times a file gives each name a meaning, outside of any function.

    Python keeps the last one, so a second meaning for an exercise can hold its answer while the
    stub still looks untouched.
    """
    found: Counter[str] = Counter()

    def walk(node: ast.AST) -> None:
        for child in ast.iter_child_nodes(node):
            if isinstance(child, ast.FunctionDef | ast.AsyncFunctionDef | ast.ClassDef):
                found[child.name] += 1
                continue
            if isinstance(child, ast.Lambda):
                continue
            if isinstance(child, ast.Import | ast.ImportFrom):
                found.update((a.asname or a.name).split(".")[0] for a in child.names)
            elif isinstance(child, ast.Name) and isinstance(child.ctx, ast.Store):
                found[child.id] += 1
            walk(child)

    walk(ast.parse(source))
    return found


def given_twice(source: str) -> list[str]:
    """Exercises that have a second meaning somewhere in the file."""
    count = meanings(source)
    return sorted(n for n in functions(source) if is_exercise(n) and count[n] > 1)


def is_exercise(name: str) -> bool:
    """Helpers that ship complete: `_demo`, `benchmark`, and the self-check in a stretch file."""
    return not name.startswith("_") and "." not in name and name not in ("benchmark", "main")
