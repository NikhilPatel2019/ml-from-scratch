"""Turn the formulas in a lesson into MathML, which browsers draw by themselves.

A lesson writes its maths the way books and GitHub do, in LaTeX:

    <tex>|a| = \\sqrt{a_1^2 + a_2^2}</tex>           inside a sentence
    <tex block>a \\cdot b = \\sum_{i=1}^{n} a_i b_i</tex>     on a line of its own

Only the signs the lessons use are known here. Anything else stops the build, so
a typing mistake cannot reach the page as a strange symbol.
"""

from __future__ import annotations

import html
import re

SIGNS = {
    "cdot": "·", "times": "×", "le": "≤", "ge": "≥", "ne": "≠", "approx": "≈", "in": "∈",
    "dots": "…", "pm": "±", "perp": "⟂", "quad": None,
}
LETTERS = {"theta": "θ", "alpha": "α", "beta": "β", "pi": "π"}
NAMES = {"cos", "sin", "arccos", "max", "min"}
# A short vector in a sentence, and the places where one must stay as it was typed.
VECTOR = re.compile(r"(<(pre|code|svg)\b.*?</\2>|<[^>]*>)|\[[−\d.]+(?:, [−\d.]+){1,4}\]", re.S)
TOKEN = re.compile(r"\s*(\\[a-zA-Z]+|\\[,{}]|\d+(?:[.,]\d+)*|.)", re.S)


def _tokens(text: str) -> list[str]:
    return [t for t in TOKEN.findall(text.strip()) if t.strip()]


class _Reader:
    def __init__(self, text: str) -> None:
        self.text, self.tokens, self.at = text, _tokens(text), 0

    def fail(self, why: str) -> None:
        raise ValueError(f"formula {self.text!r}: {why}")

    def peek(self) -> str | None:
        return self.tokens[self.at] if self.at < len(self.tokens) else None

    def take(self) -> str:
        token = self.peek()
        if token is None:
            self.fail("it ends too early")
        self.at += 1
        return token

    def group(self) -> str:
        """What follows ^, _, \\sqrt or \\frac: one sign, or everything between { and }."""
        if self.peek() != "{":
            return self.atom()
        self.take()
        inside = self.row("}")
        self.take()
        return inside

    def row(self, stop: str | None = None) -> str:
        parts = []
        while self.peek() != stop:
            if self.peek() is None:
                self.fail("a { is never closed")
            parts.append(self.scripted())
        return parts[0] if len(parts) == 1 else f"<mrow>{''.join(parts)}</mrow>"

    def scripted(self) -> str:
        wide = self.peek() == "\\sum"
        base, low, high = self.atom(), None, None
        while self.peek() in ("_", "^"):
            if self.take() == "_":
                low = self.group()
            else:
                high = self.group()
        under, over = ("munder", "mover") if wide else ("msub", "msup")
        if low and high:
            both = "munderover" if wide else "msubsup"
            return f"<{both}>{base}{low}{high}</{both}>"
        if low:
            return f"<{under}>{base}{low}</{under}>"
        return f"<{over}>{base}{high}</{over}>" if high else base

    def words(self) -> str:
        """The plain words in \\text{...}. The tokens have lost their spaces, so read the source."""
        self.take()
        said = []
        while self.peek() != "}":
            said.append(self.take())
        self.take()
        joined = "".join(said)
        for raw in re.findall(r"\\text\{([^}]*)\}", self.text):
            if "".join(raw.split()) == "".join(joined.split()):
                return f"<mtext>{html.escape(raw)}</mtext>"
        self.fail("cannot read its \\text")

    def atom(self) -> str:
        token = self.take()
        if token == "{":
            inside = self.row("}")
            self.take()
            return inside
        if token[0].isdigit():
            return f"<mn>{token}</mn>"
        if token.isalpha():
            return f"<mi>{token}</mi>"
        if token == "|":
            return '<mo stretchy="false" lspace="0.05em" rspace="0.05em">|</mo>'
        if token in "()[]":
            return f'<mo stretchy="false">{token}</mo>'
        if token in "+-=,<>/":
            return f"<mo>{html.escape({'-': '−'}.get(token, token))}</mo>"
        if token == "\\,":
            return '<mspace width="0.3em"></mspace>'
        name = token[1:]
        if token[0] != "\\" or not name:
            self.fail(f"{token!r} is not known")
        if name == "quad":
            return '<mspace width="1.4em"></mspace>'
        if name == "sum":
            return "<mo>∑</mo>"
        if name == "sqrt":
            return f"<msqrt>{self.group()}</msqrt>"
        if name == "frac":
            return f"<mfrac>{self.group()}{self.group()}</mfrac>"
        if name == "hat":
            return f'<mover accent="true">{self.group()}<mo stretchy="false">^</mo></mover>'
        if name == "R":
            return '<mi mathvariant="normal">ℝ</mi>'
        if name == "text":
            return self.words()
        if name in NAMES:
            return f"<mi>{name}</mi><mspace width='0.15em'></mspace>"
        if name in LETTERS:
            return f"<mi>{LETTERS[name]}</mi>"
        if name in SIGNS:
            return f"<mo>{SIGNS[name]}</mo>"
        self.fail(f"\\{name} is not known")


def mathml(tex: str, block: bool = False) -> str:
    reader = _Reader(html.unescape(tex))
    inside = reader.row()
    return f'<math display="{"block" if block else "inline"}">{inside}</math>'


def set_formulas(page: str) -> str:
    """Replace every <tex> in a lesson's section with the MathML for it, and stop short
    vectors such as [4, 3] from being split over two lines."""
    page = VECTOR.sub(lambda m: m[0] if m[1] else m[0].replace(" ", "\u00a0"), page)
    page = re.sub(
        r"<tex block>(.*?)</tex>",
        lambda m: f'<div class="formula">{mathml(m[1], block=True)}</div>',
        page,
        flags=re.S,
    )
    return re.sub(r"<tex>(.*?)</tex>", lambda m: mathml(m[1]), page, flags=re.S)
