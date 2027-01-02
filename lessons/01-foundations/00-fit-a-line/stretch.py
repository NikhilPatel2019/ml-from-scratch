"""
Lesson 1.0 — stretch. Optional, not scored, no tests.

In the exercises the height of the line was given to you, and the search stopped
as close as its step allowed. With real measurements nobody hands you the height,
and half a step can be a lot.

Here you take both away. The first function searches again with half the step
every time the search stops, so it ends as close as you like. The second needs
nothing but the points, and works on real years, where a search that turns the
line around year 0 is stuck at once.

Run:

    python lessons/01-foundations/00-fit-a-line/stretch.py

It uses the functions you wrote in exercises.py, so finish those first. The
program at the bottom checks your answers and tells you what it found.
"""

from exercises import fit_slope, loss


def closer_slope(slope: float, height: float, xs: list[float], ys: list[float],
                 step: float, smallest: float) -> float:
    """STRETCH 1 — search, and search again with a smaller step.

    Search from `slope` with steps of size `step`. When the search stops, cut
    the step in half and go on from where it stopped. Do this for as long as
    the step is at least `smallest`, and return the slope you end with.

        closer_slope(0, -2, [0, 1, 3], [-1, 0, 8], 1, 1)     ->  3
        closer_slope(0, -2, [0, 1, 3], [-1, 0, 8], 1, 0.25)  ->  3.25

    Before you run it, work out on paper how close the second one must be.
    """
    raise NotImplementedError("stretch 1")


def fit_line(xs: list[float], ys: list[float]) -> tuple[float, float]:
    """STRETCH 2 — the best line, from nothing but the points.

    Return two numbers, the slope and the height at zero. A function gives two
    numbers back with a comma between them, as in `return a, b`.

        fit_line([0, 2, 3, 5, 6, 8], [4, 6, 10, 12, 13, 21])  ->  about (2, 3)

    The slope has to be right to within 0.01, and here the height to within
    0.05. On the real years the height at zero is two thousand years away, so
    there the loss is checked in its place.

    Part 4 of the lesson has everything you need: where to turn the line, and
    what its height is there. Two questions are left for you.

      - The functions in exercises.py want the height at x = 0, and here the
        height is known somewhere else. What can you do to the values of x, so
        that this place becomes 0?
      - At the end you have a line for the changed points. What is its height
        at the real x = 0?
    """
    raise NotImplementedError("stretch 2")


# ---------------------------------------------------------------------------
# The program. Nothing to write below this line.
# ---------------------------------------------------------------------------

YEARS = [2015, 2017, 2019, 2021, 2023, 2025]
CO2 = [401.01, 406.76, 411.65, 416.41, 421.08, 427.35]      # NOAA, parts per million at Mauna Loa
VERDICT = {True: "good", False: "not there yet"}


def main() -> None:
    try:
        loss(0, 0, [0], [0])
        fit_slope(0, 0, [0, 1], [0, 1], 1)
    except NotImplementedError:
        print("\n  This needs your exercises 1 to 6. See where you are with:  progress 1.0\n")
        return

    print()
    for smallest, want in ((1, 3), (0.25, 3.25), (0.001, 3.2)):
        try:
            got = closer_slope(0, -2, [0, 1, 3], [-1, 0, 8], 1, smallest)
        except NotImplementedError:
            print("  closer_slope is still to write.\n")
            return
        good = got is not None and abs(got - want) < 0.001
        print(f"  closer_slope, down to steps of {smallest}: {got}. It should be {'close to ' * (want == 3.2)}{want}: {VERDICT[good]}")
        if not good:
            return

    try:
        plant = fit_line([0, 2, 3, 5, 6, 8], [4, 6, 10, 12, 13, 21])
        air = fit_line(YEARS, CO2)
    except NotImplementedError:
        print("  fit_line is still to write.\n")
        return
    good = plant is not None and abs(plant[0] - 2) < 0.01 and abs(plant[1] - 3) < 0.05
    print(f"  fit_line, the plant: {plant}. The best line has slope 2 and height 3: {VERDICT[good]}")
    if not good:
        return

    slope, height = air
    left = loss(slope, height, YEARS, CO2)
    good = abs(slope - 2.563) < 0.01 and left < 0.17
    print(f"\n  fit_line, the air on the real years: slope {slope:.2f}, height at zero {height:.0f}, loss {left:.2f}")
    print(f"  The best line has slope 2.56 and a loss of 0.16: {VERDICT[good]}")
    if not good:
        print("  A slope near 0 means that the search was stuck at once: where does it turn the line?\n"
              if abs(slope) < 1 else "")
        return
    print("\n  Two things to explain in notes.md:")
    print("    1. The height at zero is the prediction for the year 0. Why is it nonsense,")
    print("       and why does that not hurt the line between 2015 and 2025?")
    print("    2. Give fit_slope the real years and a height of 400. How good is the line you get?\n")


if __name__ == "__main__":
    main()
