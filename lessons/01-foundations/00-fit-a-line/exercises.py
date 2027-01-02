"""
Lesson 1.0 — Fit a line by hand

Read the lesson first. Then write every function below and run:

    progress 1.0

Rules the tests enforce:
  - Plain Python, with no numpy. That is a library for fast maths, and lesson
    1.1 brings it in.
  - The lists you are given stay as they are. Put your numbers in a new list.

Every function here is about a straight line and some points. The line is two
numbers:

    slope     how much the line goes up each time x goes up by 1
    height    what the line says when x is 0

The points are two lists of the same length. xs holds what is known, and ys
holds the real value that goes with each x. So xs[2] and ys[2] are one point.
"""


def predict(slope: float, height: float, x: float) -> float:
    """EXERCISE 1 — what the line says for one x.

    Return the prediction of the line at x.

        predict(3, -2, 0)  ->  -2
        predict(3, -2, 4)  ->  10
        predict(-1, 5, 2)  ->  3

    In the second example the line starts at -2, and by x = 4 it has gone up
    by 3 four times.
    """
    raise NotImplementedError("exercise 1")


def predict_all(slope: float, height: float, xs: list[float]) -> list[float]:
    """EXERCISE 2 — what the line says for every x.

    Return a list with one prediction for each x, in the same order.

        predict_all(3, -2, [0, 1, 3])  ->  [-2, 1, 7]
        predict_all(3, -2, [])         ->  []

    You have already written the prediction for one x. Use it here.
    """
    raise NotImplementedError("exercise 2")


def errors(slope: float, height: float, xs: list[float], ys: list[float]) -> list[float]:
    """EXERCISE 3 — how far off the line is at every point.

    An error is the prediction minus the real value. Return them as a list, in
    the same order as the points. Keep the sign: above zero means that the
    line is too high at that point, and below zero that it is too low.

        errors(3, -2, [0, 1, 3], [-1, 0, 8])  ->  [-1, 1, -1]

    At x = 3 the line says 7 and the real value is 8, so that error is -1.

    Raise ValueError if xs and ys have different lengths. An x without a real
    value has no error, and leaving it out would hide the mistake.
    """
    raise NotImplementedError("exercise 3")


def loss(slope: float, height: float, xs: list[float], ys: list[float]) -> float:
    """EXERCISE 4 — one number for how wrong the line is.

    The loss is the average of the squared errors.

        loss(0, 2, [0, 1], [5, 3])            ->  5.0
        loss(3, -2, [0, 1, 3], [-1, 0, 8])    ->  1.0

    In the first example the line is flat at 2, so the errors are -3 and -1.
    Their squares are 9 and 1, and the average of those is 5.

    Raise ValueError if there are no points. An empty list has no average.
    """
    raise NotImplementedError("exercise 4")


def better_slope(slope: float, height: float, xs: list[float], ys: list[float], step: float) -> float:
    """EXERCISE 5 — one move of the search.

    There are three slopes to compare: the one you were given, one that is
    `step` higher, and one that is `step` lower. The height is the same for
    all three. Return the slope whose line has the lowest loss.

    When neither side has a lower loss, return the slope you were given. An
    equal loss is not a lower one, so it is no reason to move.

        better_slope(0, -2, [0, 1, 3], [-1, 0, 8], 1)  ->  1
        better_slope(5, -2, [0, 1, 3], [-1, 0, 8], 1)  ->  4
        better_slope(3, -2, [0, 1, 3], [-1, 0, 8], 1)  ->  3

    What comes back is a slope. The losses are only there to choose it.
    """
    raise NotImplementedError("exercise 5")


def fit_slope(slope: float, height: float, xs: list[float], ys: list[float], step: float) -> float:
    """EXERCISE 6 — keep moving until nothing helps.

    Search from the slope you were given, with the move of exercise 5, for as
    long as moving helps. Return the slope where the search ends, which is one
    that exercise 5 would not move from. Nobody knows beforehand how many moves
    that takes.

        fit_slope(0, -2, [0, 1, 3], [-1, 0, 8], 1)     ->  3
        fit_slope(10, -2, [0, 1, 3], [-1, 0, 8], 1)    ->  3
        fit_slope(0, -2, [0, 1, 3], [-1, 0, 8], 0.25)  ->  3.25

    The best slope for this height is 3.2. Steps of 1 stop at 3, and steps of
    a quarter get closer.
    """
    raise NotImplementedError("exercise 6")


def better_than_average(slope: float, height: float, xs: list[float], ys: list[float]) -> bool:
    """EXERCISE 7 — is this line worth having?

    Somebody who never looks at x can still guess: they say the average of ys
    every time. Return True if the line has a lower loss than that guess on
    the same points, and False if it does not.

        better_than_average(2, 1, [0, 1, 2], [1, 3, 5])  ->  True
        better_than_average(5, 1, [0, 1, 2], [1, 3, 5])  ->  False
        better_than_average(0, 3, [0, 1, 2], [1, 3, 5])  ->  False

    The average of ys here is 3. The last line is that guess itself, and a
    line is not better than itself.
    """
    raise NotImplementedError("exercise 7")


def _demo() -> None:
    """Your functions on real measurements. Run this once all seven tests pass:

        python lessons/01-foundations/00-fit-a-line/exercises.py

    The data is the carbon dioxide in the air at Mauna Loa, Hawaii, in parts
    per million, as a yearly average. It comes from NOAA, the United States
    weather and ocean service: https://gml.noaa.gov/ccgg/trends/data.html
    """
    # Years counted from 2020, the middle one, so that the line turns around its middle.
    xs = [-5, -3, -1, 1, 3, 5]
    ys = [401.01, 406.76, 411.65, 416.41, 421.08, 427.35]
    middle = 414.04                       # the average of ys, to two decimals

    needed = [
        ("predict", lambda: predict(1, 0, 1)),
        ("predict_all", lambda: predict_all(1, 0, [1])),
        ("loss", lambda: loss(1, 0, [1], [1])),
        ("fit_slope", lambda: fit_slope(1, 0, [1], [1], 1)),
        ("better_than_average", lambda: better_than_average(1, 0, [1], [1])),
    ]
    missing = []
    for name, call in needed:
        try:
            call()
        except NotImplementedError:
            missing.append(name)
    if missing:
        print("\n  Still to write, or waiting for one that is: " + ", ".join(missing))
        print("  See which with:  progress 1.0\n")
        return

    slope = fit_slope(0, middle, xs, ys, 1 / 64)
    print("\n  carbon dioxide at Mauna Loa, every second year from 2015 to 2025\n")
    for x, real, said in zip(xs, ys, predict_all(slope, middle, xs), strict=True):
        print(f"    {2020 + x}   measured {real:.2f}   your line says {said:.2f}")
    print(f"\n  slope                 {slope:.2f} parts per million more each year")
    print(f"  loss of your line     {loss(slope, middle, xs, ys):.2f}")
    print(f"  better than average?  {better_than_average(slope, middle, xs, ys)}")
    print(f"\n  for 1960 it says      {predict(slope, middle, -60):.0f}")
    print("  measured in 1960      317")
    print("\n  A line is only as good as the years it has seen.\n")


if __name__ == "__main__":
    _demo()
