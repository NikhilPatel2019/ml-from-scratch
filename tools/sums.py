"""Work out every sum that is written in a lesson, and find the ones that are wrong.

A lesson is full of lines such as

    4 × 5 + 3 × 12 = 56
    2 × [4, 3] + [1, −2] = [9, 4]
    √34 ≈ 5.83

Each of them says what its own answer should be, so nobody has to keep a list of claims beside
the prose. This finds them, works out both sides, and reports the pairs that disagree.

What it leaves alone: anything with a letter in it (`2x + 3 = 7`), and a bare `a = 5`, which
states a value and is not a sum. So a clean result means that the sums it could read are right.
It says nothing about the words around them.
"""

from __future__ import annotations

import html
import math
import re
from dataclasses import dataclass

NUMBER = r"\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?(?:e[+-]?\d+)?"
TOKEN = re.compile(rf"\s*(?:(?P<num>{NUMBER})|(?P<op>\*\*|[-+*/()\[\],√²³^·]))")
RAISED = str.maketrans("⁻⁰¹²³⁴⁵⁶⁷⁸⁹", "-0123456789")
FUNCTIONS = {"cos", "sin", "tan", "log", "ln", "exp", "arccos", "sqrt", "len", "max", "min", "mod"}


@dataclass
class Sum:
    line: int
    text: str
    left: object
    right: object
    ok: bool


class Unreadable(Exception):
    """Not a sum this can work out."""


# ---------------------------------------------------------------- arithmetic on numbers and lists

def each(f, a, b):
    if isinstance(a, list) and isinstance(b, list):
        if len(a) != len(b):
            raise Unreadable("different sizes")
        return [each(f, x, y) for x, y in zip(a, b, strict=True)]
    if isinstance(a, list) or isinstance(b, list):
        raise Unreadable("a number and a list")
    return f(a, b)


def times(a, b):
    if isinstance(a, list) and isinstance(b, list):
        raise Unreadable("two lists with ×")
    if isinstance(a, list):
        return [times(x, b) for x in a]
    if isinstance(b, list):
        return [times(a, x) for x in b]
    return a * b


def dot(a, b):
    if isinstance(a, list) and isinstance(b, list):
        if len(a) != len(b) or any(isinstance(x, list) for x in a + b):
            raise Unreadable("not two vectors")
        return sum(x * y for x, y in zip(a, b, strict=True))
    return times(a, b)


def divide(a, b):
    if isinstance(b, list) or b == 0:
        raise Unreadable("cannot divide by that")
    return [divide(x, b) for x in a] if isinstance(a, list) else a / b


def power(a, b):
    if isinstance(a, list) or isinstance(b, list) or abs(b) > 64 or (a < 0 and b != int(b)) or (a == 0 and b < 0):
        raise Unreadable("cannot raise that")
    return a ** b


class Parser:
    """The usual order of operations: brackets, powers and roots, × ÷ ·, then + −."""

    def __init__(self, text: str):
        self.tokens, at = [], 0
        while at < len(text.rstrip()):
            m = TOKEN.match(text, at)
            if not m:
                raise Unreadable(text[at:])
            self.tokens.append(("num", float(m["num"].replace(",", ""))) if m["num"] else ("op", m["op"]))
            at = m.end()
        self.i = 0

    def peek(self):
        return self.tokens[self.i] if self.i < len(self.tokens) else ("end", None)

    def take(self, op: str) -> bool:
        if self.peek() == ("op", op):
            self.i += 1
            return True
        return False

    def need(self, op: str) -> None:
        if not self.take(op):
            raise Unreadable(f"no {op}")

    def whole(self):
        value = self.add()
        if self.peek()[0] != "end":
            raise Unreadable("more after it")
        return value

    def add(self):
        value = self.mul()
        while True:
            if self.take("+"):
                value = each(lambda x, y: x + y, value, self.mul())
            elif self.take("-"):
                value = each(lambda x, y: x - y, value, self.mul())
            else:
                return value

    def mul(self):
        value = self.signed()
        while True:
            if self.take("*"):
                value = times(value, self.signed())
            elif self.take("·"):
                value = dot(value, self.signed())
            elif self.take("/"):
                value = divide(value, self.signed())
            else:
                return value

    def signed(self):
        if self.take("-"):
            return times(-1, self.signed())
        return self.raised()

    def raised(self):
        value = self.atom()
        while True:
            if self.take("²"):
                value = power(value, 2)
            elif self.take("³"):
                value = power(value, 3)
            elif self.take("^") or self.take("**"):
                value = power(value, self.signed())
            else:
                return value

    def atom(self):
        kind, what = self.peek()
        if kind == "num":
            self.i += 1
            return what
        if self.take("√"):
            value = self.atom()
            if isinstance(value, list) or value < 0:
                raise Unreadable("no root")
            return math.sqrt(value)
        if self.take("("):
            value = self.add()
            self.need(")")
            return value
        if self.take("["):
            items = [self.add()]
            while self.take(","):
                items.append(self.add())
            self.need("]")
            return items
        raise Unreadable(str(what))


def value_of(text: str):
    return Parser(text).whole()


# ---------------------------------------------------------------- from a page to plain sums

def plain(text: str) -> str:
    """Markdown, HTML or LaTeX, with one way of writing each sign. Line numbers stay as they are."""
    def keep_lines(m):
        return "\n" * m.group(0).count("\n")

    text = re.sub(r"<!--.*?-->|<(script|style|svg)\b.*?</\1>", keep_lines, text, flags=re.S)
    # In a table the bar is the edge of a cell. Anywhere else it is a length.
    text = re.sub(r"^(?:>[ \t]*)*\|.*$", lambda m: re.sub(r"(?<!\\)\|", " ; ", m[0]), text, flags=re.M)
    # A bullet is not a minus, and "1." is not a number.
    text = re.sub(r"^((?:[ \t]*>)*[ \t]*)(?:[-*+]|\d+\.)[ \t]+", r"\1", text, flags=re.M)
    text = re.sub(r"</(?:td|th|li|p|h\d|summary|figcaption)>", " ; ", text)
    text = re.sub(r"<sup>\s*(.*?)\s*</sup>", r"^(\1)", text)
    text = re.sub(r"</?[a-zA-Z][^>]*>", "", text)
    text = html.unescape(text)
    for _ in range(3):      # a root inside a fraction inside a root
        text = re.sub(r"\\d?frac\{([^{}]*)\}\{([^{}]*)\}", r"((\1)/(\2))", text)
        text = re.sub(r"\\sqrt\{([^{}]*)\}", r"√(\1)", text)
        text = re.sub(r"√\{([^{}]*)\}", r"√(\1)", text)
    text = re.sub(r"[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+", lambda m: m[0] if m[0] in "²³" else f"^({m[0].translate(RAISED)})", text)
    for a, b in ((r"\times", "*"), (r"\cdot", "·"), (r"\div", "/"), (r"\approx", "≈"), (r"\,", ""), (r"\;", " "),
                 (r"\left", ""), (r"\right", ""), ("×", "*"), ("÷", "/"), ("−", "-"), ("–", "-"), ("\u00a0", " "),
                 ("^2", "²"), ("^3", "³"), ("**=", "=")):
        text = text.replace(a, b)
    return re.sub(r"(?<!\*)\*\*(?=[\d\[\]. ;,]|$)|[`$]|(?<=\s)_|_(?=\s)", "", text) if "**" in text else re.sub(r"[`$]", "", text)


def longest(text: str, from_end: bool) -> tuple[str, str] | None:
    """The longest sum at one end of the text, and whatever is next to it."""
    spots = range(len(text)) if from_end else range(len(text), 0, -1)
    for i in spots:
        piece, rest = (text[i:], text[:i]) if from_end else (text[:i], text[i:])
        if not piece.strip() or (from_end and piece[0].isspace()) or (not from_end and piece[-1].isspace()):
            continue
        if from_end and rest and (rest[-1].isdigit() or rest[-1] == ".") and (piece[0].isdigit() or piece[0] in ",."):
            continue        # the middle of a number
        if not from_end and rest and piece[-1].isdigit() and re.match(r"\d|[.,]\d", rest):
            continue
        try:
            value_of(piece)
        except (Unreadable, OverflowError, RecursionError):
            continue
        return piece.strip(), rest
    return None


def stands_alone_left(before: str, piece: str) -> bool:
    """Is the sum the whole of the left-hand side, and not the tail of something with letters in it?"""
    if piece[0] in "([" and re.search(r"\w$", before):
        return False        # the bracket belongs to a function: norm([3, 4])
    if re.search(r"(?:^|\s)\($", before):
        before = before[:-1]        # the whole sum is in brackets: (3 × 4 = 12)
    before = before.rstrip()
    if not before:
        return True
    if before[-1] in "+-*/·√^(|[])²³θ'’_%°":
        return False
    word = re.search(r"([A-Za-zâθπΣ]+)$", before)
    return not word or (len(word[1]) > 1 and word[1].lower() not in FUNCTIONS)


def stands_alone_right(after: str) -> bool:
    if re.match(r"[A-Za-z_(\[%°²³^]", after):
        return False
    return not re.match(r"\s*(?:[-+*/·√^|]|%|million|billion|thousand|[a-z](?![a-z'’]))", after)


def decimals(text: str) -> int | None:
    """How many decimals were printed, if this side is a plain number or a list of them."""
    if not re.fullmatch(r"[-\d.,\s\[\]]+", text):
        return None
    return max((len(m) for m in re.findall(r"\.(\d+)", text)), default=0)


def agree(left, right, tolerance: float) -> bool:
    if isinstance(left, list) and isinstance(right, list):
        return len(left) == len(right) and all(agree(a, b, tolerance) for a, b in zip(left, right, strict=True))
    if isinstance(left, list) or isinstance(right, list):
        return False
    return abs(left - right) <= tolerance + 1e-9 * max(1.0, abs(left), abs(right))


def allowance(left: str, sign: str, right: str) -> float:
    """A printed 0.86 stands for anything that rounds to it. A whole number after = means itself."""
    places = [d for d in (decimals(left), decimals(right)) if d is not None]
    if not places:
        return 1e-3 if sign == "≈" else 0.0
    d = min(places) if sign == "≈" else max(places)
    return 0.0 if d == 0 and sign == "=" else 0.5 * 10 ** -d * 1.001


def find_sums(text: str) -> list[Sum]:
    out = []
    for number, line in enumerate(plain(text).split("\n"), 1):
        if "=" not in line and "≈" not in line:
            continue
        pieces = re.split(r"(==|<=|>=|!=|=|≈)", line)
        for k in range(1, len(pieces) - 1, 2):
            sign = pieces[k]
            if sign not in "=≈":
                continue
            left, right = longest(pieces[k - 1], True), longest(pieces[k + 1], False)
            if not left or not right or not stands_alone_left(left[1], left[0]) or not stands_alone_right(right[1]):
                continue
            if not re.search(r"[*/·+√²³^]|\d\s*-|\]\s*-", left[0] + " " + right[0]):
                continue        # "cos 0 = 1" and "a = 5" are not sums
            a, b = value_of(left[0]), value_of(right[0])
            out.append(Sum(number, f"{left[0]} {sign} {right[0]}", a, b,
                           agree(a, b, allowance(left[0], sign, right[0]))))
    return out
