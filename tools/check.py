"""Check what a machine can check about the lessons.

    python tools/check.py             every lesson
    python tools/check.py 1.3         one lesson
    python tools/check.py 1.4 --answers path/to/answers.py
                                      a lesson whose worked answers are not written yet
    python tools/check.py --written   on a branch where the exercises are solved

Each check compares two things that are already in the repository, so there is no list of
expected results to keep. A pass means that these things agree. It does not mean that a lesson
is clear, or that it is true in every word: people read it for that.
"""

from __future__ import annotations

import argparse
import ast
import html
import io
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import textwrap
import tokenize
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(ROOT / "tools"), str(ROOT / "src")]

from stubs import code_of, functions, given_twice, is_exercise, is_stub  # noqa: E402
from sums import find_sums  # noqa: E402


def lessons() -> list[dict]:
    data = json.loads((ROOT / "lessons" / "curriculum.json").read_text(encoding="utf-8"))
    return [les for phase in data["phases"] for les in phase["lessons"] if les["status"] == "available"]


def pages(les: dict) -> list[Path]:
    """Everything someone reads in a lesson."""
    return sorted((ROOT / les["dir"]).glob("*.md")) + sorted((ROOT / "site/src/lessons" / les["id"]).glob("*.html"))


def answers(les: dict, given: Path | None) -> dict[str, str]:
    """Function name -> a right answer, from solutions.json or from a file outside the repository."""
    if given:
        source = given.read_text(encoding="utf-8")
        return {name: ast.get_source_segment(source, fn) for name, fn in functions(source).items() if is_exercise(name)}
    path = ROOT / "site/src/lessons" / les["id"] / "solutions.json"
    if not path.exists():
        return {}
    data = json.loads(path.read_text(encoding="utf-8"))
    return {s["name"]: s["code"] for s in data.get("solutions", data)}


def solved(source: str, code: dict[str, str]) -> str:
    """The exercise file with each stub's `raise` replaced, and every docstring left in place.

    The docstrings matter: a test that reads the source once failed on a word in one of them.
    """
    lines = source.split("\n")
    for name, fn in sorted(functions(source).items(), key=lambda kv: -kv[1].lineno):
        if name not in code:
            continue
        answer = functions(code[name])[name]
        # The first line of a segment arrives without its indent, and the rest with theirs.
        body = [" " * s.col_offset + ast.get_source_segment(code[name], s) for s in code_of(answer)]
        new = textwrap.indent(textwrap.dedent("\n".join(body)), "    ").split("\n")
        old = code_of(fn)
        lines[old[0].lineno - 1:old[-1].end_lineno] = new
    imports = {ast.unparse(s) for c in code.values() for s in ast.parse(c).body if isinstance(s, ast.Import | ast.ImportFrom)}
    after = ast.parse(source).body[0].end_lineno        # the module's docstring has to stay first
    return "\n".join(lines[:after] + sorted(imports) + lines[after:])


# ------------------------------------------------------------------ the checks: each yields problems

def unsolved(les: dict, _code: dict) -> list[str]:
    """No exercise is published with an answer in it."""
    out = []
    for name in ("exercises.py", "stretch.py"):
        path = ROOT / les["dir"] / name
        if path.exists():
            source = path.read_text(encoding="utf-8")
            out += [f"{name}: {fn} is not a stub" for fn, node in functions(source).items()
                    if is_exercise(fn) and not is_stub(node)]
            out += [f"{name}: {fn} has a second meaning in the file" for fn in given_twice(source)]
    return out


def sums(les: dict, _code: dict) -> list[str]:
    """Every sum written in a lesson is right."""
    return [f"{p.relative_to(ROOT).as_posix()}:{s.line}: {s.text}" for p in pages(les)
            for s in find_sums(p.read_text(encoding="utf-8")) if not s.ok]


def run_in_copy(les: dict, code: dict[str, str], script: str) -> str:
    """Run a script beside a copy of the lesson, with `code` in place of its stubs."""
    with tempfile.TemporaryDirectory() as tmp:
        here = Path(tmp) / "lesson"
        shutil.copytree(ROOT / les["dir"], here, ignore=shutil.ignore_patterns("__pycache__"))
        file = here / "exercises.py"
        file.write_text(solved(file.read_text(encoding="utf-8"), code), encoding="utf-8")
        done = subprocess.run([sys.executable, "-c", script], cwd=here, capture_output=True, text=True,
                              encoding="utf-8", timeout=300,
                              env={**os.environ, "PYTHONPATH": str(ROOT / "src"), "PYTHONUTF8": "1"})
    if done.returncode:
        raise RuntimeError(done.stderr.strip().splitlines()[-1])
    return done.stdout


RUN_TESTS = """
import json, pathlib
from mlfs.harness import run_lesson
print(json.dumps([[r.exercise, r.status, r.message] for r in run_lesson(pathlib.Path.cwd())]))
"""


def tests(les: dict, code: dict) -> list[str]:
    """A right answer passes, and an empty exercise does not."""
    source = (ROOT / les["dir"] / "exercises.py").read_text(encoding="utf-8")
    names = [n for n in functions(source) if is_exercise(n)]
    out = [f"{n}: no worked answer" for n in names if n not in code]
    got = json.loads(run_in_copy(les, code, RUN_TESTS))
    if got and not got[0][0]:
        return [f"{got[0][1]}: {got[0][2]}"]
    out += [f"{ex}: the worked answer does not pass: {msg}" for ex, status, msg in got if status != "pass" and ex in code]
    out += [f"{n}: no test" for n in names if n not in {ex for ex, _, _ in got}]
    if all(is_stub(functions(source)[n]) for n in names):
        empty = json.loads(run_in_copy(les, {}, RUN_TESTS))
        out += [f"{ex}: its test says {status!r} before anything is written" for ex, status, _ in empty if status != "todo"]
    return out


def examples(les: dict, code: dict) -> list[str]:
    """Each `call(...)  ->  value` in a docstring is what the function really gives."""
    found = docstring_examples((ROOT / les["dir"] / "exercises.py").read_text(encoding="utf-8"))
    wanted = [(name, call, says, sorted(names_needed(call))) for name, call, says in found if name in code]
    if not wanted:
        return []
    script = f"""
import json, numpy as np
from exercises import *
def same(a, b):
    if isinstance(a, (str, bool, np.bool_)) or isinstance(b, (str, bool)) or a is None:
        return a == b
    if isinstance(b, (list, tuple)) and b and isinstance(b[0], str):
        return list(a) == list(b)
    a, b = np.asarray(a, float), np.asarray(b, float)
    return a.shape == b.shape and np.allclose(a, b, atol=6e-3, rtol=0)
out = []
for name, call, says, needed in {wanted!r}:
    if set(needed) - set(globals()) - set(dir(__builtins__)):
        continue        # it uses something the docstring describes in words
    try:
        got = eval(call)
    except Exception as e:
        out.append(f"{{name}}: {{call}} raises {{type(e).__name__}}: {{e}}")
        continue
    if not same(got, eval(says)):
        out.append(f"{{name}}: {{call}} gives {{got}}, and the docstring says {{says}}")
print(json.dumps(out))
"""
    return json.loads(run_in_copy(les, code, script))


def names_needed(code: str) -> set[str]:
    """The names an expression takes from outside, also from inside a lambda or a comprehension."""
    tree = list(ast.walk(ast.parse(code, mode="eval")))
    used = {n.id for n in tree if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Load)}
    made = {n.id for n in tree if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store)}
    return used - made - {n.arg for n in tree if isinstance(n, ast.arg)}


def docstring_examples(source: str) -> list[tuple[str, str, str]]:
    out = []
    for name, fn in functions(source).items():
        for line in (ast.get_docstring(fn) or "").splitlines():
            if "->" not in line:
                continue
            call, says = (x.strip() for x in line.split("->", 1))
            says = re.split(r"\s{2,}|\s+#", says)[0]
            try:
                tree = ast.parse(call, mode="eval").body
                ast.literal_eval(says)
            except (SyntaxError, ValueError):
                continue
            if isinstance(tree, ast.Call) and isinstance(tree.func, ast.Name) and tree.func.id == name:
                out.append((name, call, says))
    return out


def shape_of_code(node: ast.AST) -> str:
    """An expression with its variable names taken out, so that renaming does not hide a copy."""
    names: dict[str, str] = {}
    tree = ast.parse(ast.unparse(node), mode="eval")
    called = {id(n.func) for n in ast.walk(tree) if isinstance(n, ast.Call)} | \
             {id(n.value) for n in ast.walk(tree) if isinstance(n, ast.Attribute)}
    for n in ast.walk(tree):
        if isinstance(n, ast.Name) and id(n) not in called:
            n.id = names.setdefault(n.id, f"v{len(names)}")
        elif isinstance(n, ast.Name) and n.id not in ("np", "math"):
            n.id = "f" if isinstance(n, ast.Name) and not hasattr(__builtins__, n.id) else n.id
    return ast.dump(tree)


def expressions(source: str) -> list[ast.expr]:
    """Every expression in some Python, taken whole or a line at a time, with or without prompts."""
    source = re.sub(r"^[ \t]*(?:>[ \t]?)+|^[ \t]*\.\.\. ", "", source, flags=re.M)
    trees = []
    try:
        trees.append(ast.parse(textwrap.dedent(source)))
    except (SyntaxError, ValueError):
        for line in source.splitlines():
            try:
                trees.append(ast.parse(line.strip()))
            except (SyntaxError, ValueError):
                continue
    return [n for t in trees for n in ast.walk(t) if isinstance(n, ast.expr)]


def fenced(text: str) -> list[str]:
    """The code blocks of some Markdown, also inside a quotation."""
    return [m[2] for m in re.finditer(r"^[> \t]*(```|~~~)[^\n]*\n(.*?)^[> \t]*\1", text, re.S | re.M)]


def quoted(text: str) -> list[str]:
    return re.findall(r"(?<!`)`([^`\n]+)`(?!`)", text)


def leaks(les: dict, code: dict) -> list[str]:
    """No page, docstring or helper contains the working line of an answer.

    Compare is left out: it is behind the gate.
    """
    answer: dict[str, str] = {}
    for name, source in code.items():
        for s in ast.walk(functions(source)[name]):
            e = s.value if isinstance(s, ast.Return | ast.Assign | ast.AugAssign) else None
            # A short line such as `return total` is in every program.
            if e is not None and sum(isinstance(n, ast.Call | ast.BinOp | ast.Subscript) for n in ast.walk(e)) >= 2:
                answer[shape_of_code(e)] = f"{name}: {ast.unparse(s)}"
    places: list[tuple[str, str]] = []
    for path in pages(les):
        if path.name == "walkthrough.html":
            continue
        text = path.read_text(encoding="utf-8")
        where = path.relative_to(ROOT).as_posix()
        if path.suffix == ".md":
            blocks = fenced(text) + quoted(text)
        else:
            blocks = [html.unescape(re.sub(r"<[^>]+>", "", b)) for b in
                      re.findall(r"<(?:pre|code)\b[^>]*>(.*?)</(?:pre|code)>", text, re.S)]
        places += [(where, b) for b in blocks]
    for name in ("exercises.py", "stretch.py"):
        path = ROOT / les["dir"] / name
        if path.exists():
            source = path.read_text(encoding="utf-8")
            about = [("the top of the file", ast.get_docstring(ast.parse(source)) or "")]
            for fn_name, fn in functions(source).items():
                about.append((f"docstring of {fn_name}", ast.get_docstring(fn) or ""))
                about += [(f"the message of {fn_name}", n.value) for s in code_of(fn) if isinstance(s, ast.Raise)
                          for n in ast.walk(s) if isinstance(n, ast.Constant) and isinstance(n.value, str)]
                if not is_exercise(fn_name):
                    places.append((f"{name}, {fn_name}", ast.unparse(fn)))
            comments = [t.string.lstrip("# ") for t in tokenize.generate_tokens(io.StringIO(source).readline)
                        if t.type == tokenize.COMMENT]
            about.append(("a comment", "\n".join(comments)))
            places += [(f"{name}, {where}", text) for where, said in about for text in (said, *quoted(said))]
    out = []
    for where, text in places:
        for e in expressions(text):
            if isinstance(e, ast.Call | ast.BinOp | ast.Subscript | ast.ListComp) and shape_of_code(e) in answer:
                out.append(f"{where}: `{ast.unparse(e)}` is the working line of {answer[shape_of_code(e)]}")
    return list(dict.fromkeys(out))


def outputs(les: dict, _code: dict) -> list[str]:
    """Python in the README runs, and gives what the comment beside it says."""
    path = ROOT / les["dir"] / "README.md"
    blocks = re.findall(r"^```python\n(.*?)^```", path.read_text(encoding="utf-8"), re.S | re.M)
    script = f"""
import ast, json, re
import numpy as np
from numpy import array, int64, float64, uint8, nan
world, out = {{"np": np}}, []
def squash(x): return re.sub(r"\\s+", "", re.sub(r"np\\.(True|False)_", r"\\1", re.sub(r"np\\.\\w+\\(([^()]*)\\)", r"\\1", str(x))))
for block in {blocks!r}:
    lines = block.split("\\n")
    try:
        tree = ast.parse(block)
    except SyntaxError:
        continue
    for s in tree.body:
        note = lines[s.end_lineno - 1][s.end_col_offset:].strip().lstrip("#").strip() if s.end_lineno == s.lineno else ""
        printed = []
        world["print"] = lambda *a: printed.append(" ".join(map(str, a)))
        try:
            if isinstance(s, ast.Expr):
                got = eval(compile(ast.Expression(s.value), "x", "eval"), world)
            else:
                exec(compile(ast.Module([s], []), "x", "exec"), world)
                continue
        except Exception as e:
            following = lines[s.end_lineno] if s.end_lineno < len(lines) else ""
            if type(e).__name__ + ": " in following and str(e).strip() not in following:
                out.append(f"{{ast.unparse(s)}} says {{str(e)!r}}, and the lesson says {{following.strip('# ')!r}}")
            elif type(e).__name__ not in following and not isinstance(e, NameError):
                out.append(f"{{ast.unparse(s)}} raises {{type(e).__name__}}: {{e}}")
            continue
        shown = printed[0] if printed else repr(got)
        said = re.split(r"\\s{{2,}}(?=[a-zA-Z0-9(])", note)[0]
        # What follows the value is an explanation, unless it goes on with the same number.
        agrees = squash(said) == squash(shown) or re.match(re.escape(squash(shown)) + r"(?!\\d|\\.\\d|e[+-]?\\d)", squash(note))
        if re.match(r"(array\\(|[-\\[(\\d'\\"]|True|False)", said) and not agrees:
            out.append(f"{{ast.unparse(s)}} gives {{shown}}, and the lesson says {{note}}")
print(json.dumps(out))
"""
    return json.loads(run_in_copy(les, {}, script)) if blocks else []


def words(les: dict, _code: dict) -> list[str]:
    """The house style, where it is a plain yes or no."""
    out = []
    for path in pages(les):
        text = re.sub(r"```.*?```|<(pre|code|script|style|svg)\b.*?</\1>|<!--.*?-->|`[^`\n]*`",
                      lambda m: "\n" * m[0].count("\n"), path.read_text(encoding="utf-8"), flags=re.S)
        text = html.unescape(re.sub(r"<[^>]*>", lambda m: "\n" * m[0].count("\n"), text))
        for n, line in enumerate(text.split("\n"), 1):
            for m in re.finditer(r"\bsimply\b|(?<=[a-z]{2})!(?=[\s\x22'”’)\]]|$)", line, re.I):
                out.append(f"{path.relative_to(ROOT).as_posix()}:{n}: {m[0]!r} in: {line.strip()[:90]}")
    return out


CHECKS = {"unsolved": unsolved, "sums": sums, "tests": tests, "examples": examples, "leaks": leaks,
          "outputs": outputs, "words": words}
NEED_ANSWERS = {"tests", "examples", "leaks"}


def report(les: dict, given: Path | None, written: bool) -> tuple[str, bool]:
    code = answers(les, given)
    lines, failed = [f"{les['id']} {les['title']}"], False
    for name, check in CHECKS.items():
        if name == "unsolved" and written:
            continue
        if name in NEED_ANSWERS and not code:
            lines.append(f"  --    {name}: not checked, because there are no worked answers yet")
            continue
        try:
            problems = check(les, code)
        except Exception as e:
            problems = [f"the check itself stopped: {type(e).__name__}: {e}"]
        lines.append(f"  {'FAIL' if problems else 'ok  '}  {name}: {(check.__doc__ or '').splitlines()[0]}")
        lines += [f"          {p}" for p in problems]
        failed |= bool(problems)
    return "\n".join(lines), failed


def main() -> int:
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8")
    ask = argparse.ArgumentParser(description="Check what a machine can check about the lessons.")
    ask.add_argument("lesson", nargs="?")
    ask.add_argument("--answers", type=Path, help="a file with a right answer to each exercise")
    ask.add_argument("--written", action="store_true", help="the exercises on this branch are solved")
    opt = ask.parse_args()
    todo = [les for les in lessons() if opt.lesson in (None, les["id"])]
    if not todo:
        sys.exit(f"no written lesson called {opt.lesson}")
    if opt.answers and len(todo) != 1:
        sys.exit("--answers needs one lesson")

    # Nearly all of the time goes on waiting for Python to start, so the lessons go side by side.
    with ThreadPoolExecutor(max_workers=4) as pool:
        reports = list(pool.map(lambda les: report(les, opt.answers, opt.written), todo))
    for text, _ in reports:
        print(text)
    return int(any(bad for _, bad in reports))


if __name__ == "__main__":
    raise SystemExit(main())
