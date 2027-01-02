# 1.3 — Matrices as data

**Before you start:** you should be able to write `dot`, `magnitude`,
`normalise`, `cosine_similarity` and `distance` without looking them up. This
lesson does all five of them to a whole table at once.

---

## What changes here

For two lessons you have worked with one vector at a time. Real data does not
arrive one at a time. It arrives as a **table**: a thousand documents, ten
thousand customers, sixty thousand images — each one a row, each row a vector.

```
X = [[8, 7, 0],      ← "cooking"      one row = one thing
     [7, 9, 0],      ← "baking"
     [0, 0, 8],      ← "rust"
     [1, 0, 9]]      ← "python"
```

That is a **matrix**. It is not a new kind of object with new rules; it is a
stack of the vectors you already understand. What is new is doing something to
all of them at once, without a loop. Five tools let you, and each has its own
section below: `axis`, broadcasting, `keepdims`, transpose with matrix
multiplication, and a new axis.

By the end you will write the search from 1.1 the way a real system writes
it: **one operation for the whole library**, not one per item.

## Shape is the thing you check

To follow along, make the table a numpy array. After this, tables are
printed without `np.array`, because they are easier to read that way:

```python
import numpy as np

X = np.array([[8, 7, 0], [7, 9, 0], [0, 0, 8], [1, 0, 9]])
```

Every numpy array has a `.shape`: a tuple with one number for each direction you
can move in. A **tuple** is like a list that cannot be changed, and it is written
with round brackets: `(4, 3)`. Such a direction is called an **axis**, and axes are counted from 0.
In a table, axis 0 goes down the rows and axis 1 goes across the columns. Numpy
also calls an axis a *dimension*, which is not the dimension of a vector from 1.1.

For a table the shape is `(rows, columns)`, and this curriculum will write it
`(n, d)`: **n** things, each with **d** numbers.

```
X.shape       (4, 3)     four rows, three columns
X[0]          the first row      shape (3,)
X[:, 0]       the first COLUMN   shape (4,)
X[0, 2]       one number         shape ()
```

Read `X[:, 0]` as "every row, column zero". The colon means *all of them*.

**Print `.shape` when something is wrong, before you print the values.** Many
numpy bugs are shape bugs, and shapes are small enough to read at a glance
while a 4096-element array is not. Getting into this habit now will save you
more time than anything else in this lesson.

One shape distinction matters more than it looks:

```
shape (3,)      a plain run of three numbers, no rows or columns
shape (1, 3)    one row of three
shape (3, 1)    three rows of one
```

All three hold three numbers, and they are not interchangeable. Divide a
three by three table by the first or the second, and each *column* gets its own
number. Divide it by the third, and each *row* does. The section on broadcasting
shows why. Telling them apart is most of the lesson.

## `axis`: which direction do you collapse?

Take a small table:

```
X = [[1, 2, 3],
     [4, 5, 6]]        shape (2, 3)
```

`X.sum()` adds everything and gives you `21`, shape `()`. Useful sometimes, but
usually you want one number *per row* or one *per column*, and `axis` says
which.

The rule that makes this stick: **`axis=k` is the axis that disappears.**

```
X.sum(axis=0)     ->  [5, 7, 9]      shape (3,)
                      axis 0 was the rows, so the rows are gone.
                      Three column totals remain.

X.sum(axis=1)     ->  [6, 15]        shape (2,)
                      axis 1 was the columns, so the columns are gone.
                      Two row totals remain.
```

Check it against the numbers: `1+4=5`, `2+5=7`, `3+6=9` down the columns; `1+2+3=6`
and `4+5+6=15` across the rows.

People memorise "axis=0 means columns" and then get it backwards forever,
because it sounds like it should mean rows. Do not memorise the conclusion.
Memorise **the axis you name is the one that vanishes**, and derive the rest.

You start at `(2, 3)`. Naming `axis=0` removes the `2`, leaving `(3,)`. Naming
`axis=1` removes the `3`, leaving `(2,)`. The shape arithmetic tells you the
answer every time.

An operation like this, which turns many numbers into fewer by collapsing an
axis, is called a **reduction**. `np.mean`, `np.max` and `np.min` are reductions
too. They take the same argument and follow the same rule.

Two more reductions answer a yes-or-no question about a whole array. Comparing an
array gives one answer for each number, and `if` needs a single one, so numpy
stops: `The truth value of an array with more than one element is ambiguous`.
`any` and `all` turn the many answers into one:

```python
rain = np.array([3, 0, 12])    # millimetres, over three days

print(rain > 10)            # [False False  True]
print((rain > 10).any())    # True     at least one day was over 10
print((rain > 10).all())    # False    not every day was
```

## Broadcasting: the rule, and why it helps

You want to subtract the column averages from a table. The averages are three
numbers, the table is `(2, 3)`. Different shapes — and numpy does it anyway:

```
X    = [[1, 2, 3],        shape (2, 3)
        [4, 5, 6]]

mean = [2.5, 3.5, 4.5]    shape (3,)

X - mean  =  [[-1.5, -1.5, -1.5],
              [ 1.5,  1.5,  1.5]]
```

That is **broadcasting**: numpy stretched the row of three across both rows of
the table without copying it, and did six subtractions.

The rule, in full, and it is shorter than its reputation:

1. **Line the shapes up from the right.**
2. Two dimensions are compatible if they are **equal**, or if **one of them is
   1**.
3. A shape that runs out on the left is treated as 1s.

Worked on the case above:

```
X       (2, 3)
mean       (3)        ← line up from the RIGHT
mean    (1, 3)        ← the missing left dimension is treated as 1
                      ← 3 vs 3: equal, fine
                      ← 2 vs 1: one of them is 1, so stretch it
result  (2, 3)
```

**Why from the right?** In a table, the last axis holds the numbers of one row.
Lining up from the right means that a run of three numbers fits every row of
three, however many rows there are. The same `mean` would work on a table of
shape `(1000, 3)`, and on a stack of four tables, shape `(4, 2, 3)`.

Now a case that fails, and this is the one you will hit. You want to divide each
row by its own total. The row totals are `1+2+3 = 6` and `4+5+6 = 15`:

```
totals = [6, 15]      one number per row

X         (2, 3)
totals       (2)
totals    (1, 2)      ← lined up from the right
                      ← 3 vs 2: not equal, neither is 1
ValueError: operands could not be broadcast together with shapes (2,3) (2,)
```

You wanted the 6 to divide row 0 and the 15 to divide row 1, so the two numbers
had to go **down** the rows. Numpy lined them up against the three columns, because lining up from the right is the only rule it has.

## `keepdims`, and the bug that says nothing

This is the sharpest edge in the lesson, so here it is in full.

You want every row of `X` scaled to length 1, and you have the length of each row.
Exercise 2 is where you work those out for any table. Here they are by hand:

```
X       = [[3, 4],        shape (2, 2)
           [5, 12]]

lengths = [5, 13]         shape (2,)
           5  = √(3² + 4²)  = √(9 + 16)   = √25
           13 = √(5² + 12²) = √(25 + 144) = √169
```

Divide, and numpy lines `(2,)` up against the **columns**:

```
X / lengths  =  [[3/5,  4/13],      ← the 5 went to column 0,
                 [5/5, 12/13]]         the 13 went to column 1
```

**No error. No warning.** Every number is a plausible-looking float. The rows
of that result should have length 1, and they do not:

```
row 0  is [0.6, 0.3077]    0.36 + 0.0947 = 0.4547    √0.4547 = 0.674
row 1  is [1, 0.9231]      1 + 0.8521 = 1.8521       √1.8521 = 1.361
```

You have to go and check to find that out.

The fix is to keep the axis you collapsed, as a dimension of size 1. That is what
`keepdims=True` does, and it goes in the brackets beside `axis`. On the table of
1 to 6 from before:

```
X.sum(axis=1)                   [6, 15]        shape (2,)
X.sum(axis=1, keepdims=True)    [[6],
                                 [15]]         shape (2, 1)
```

The same numbers, in a different shape. For the two lengths it is:

```
lengths without keepdims    shape (2,)      [5, 13]
lengths with    keepdims    shape (2, 1)    [[5],
                                             [13]]
```

Now the shapes line up the way you meant:

```
X          (2, 2)
lengths    (2, 1)     ← 2 vs 1: stretch the columns
                      ← 2 vs 2: equal
result     (2, 2)     the 5 divides all of row 0, the 13 all of row 1
```

Almost every reduction in numpy takes `keepdims=True` and it does this same
job. Reach for it whenever the result of a reduction is going back into an
arithmetic operation with the thing you reduced.

**Why this bug is worth a whole section:** on a square table it is completely
silent. Your matrix is `(2, 2)`, your divisor is `(2,)`, the shapes are
compatible, the answer is wrong. A table with one column hides the bug as well:
`(3, 1)` divided by `(3,)` raises nothing and gives a `(3, 3)` table, because the
1 stretches. The tests for exercise 4 start with a table of four rows and three
columns, where numpy does raise. A real dataset may not do you that favour.

## Transpose, and every dot product at once

`X.T` swaps rows and columns. In maths it is written with a small raised T, Xᵀ. `(4, 3)` becomes `(3, 4)`, and the entry that was
at `[i, j]` is now at `[j, i]`.

Here it is on a table, worked:

```
A = [[1, 2],          A.T = [[1, 3, 5],
     [3, 4],                 [2, 4, 6]]
     [5, 6]]

shape (3, 2)                 shape (2, 3)
```

Row `[1, 2]` became column `[1, 2]`. Nothing was computed; the same six numbers
are being read the other way round.

Now the other half: **matrix multiplication**, which numpy writes as `@`. You will
also see it called *matmul*. `@` between two matrices pairs **every row of the left with
every column of the right**, and each such pairing is a dot product:

```
A = [[1, 2],       B = [[1, 0, 1],        A @ B = [[1, 4, 7],
     [3, 4],            [0, 2, 3]]                 [3, 8, 15],
     [5, 6]]                                       [5, 12, 23]]

    (3, 2)      @      (2, 3)         ->           (3, 3)
```

Check one entry by hand: `[0, 1]` is row 0 of `A` dotted with column 1 of `B`,
which is `1×0 + 2×2 = 4`.

Read the shapes: the inner numbers `2` and `2` must match — they are the length
of the vectors being dotted — and they vanish, leaving the outer numbers. That
is how you predict the shape of the result without thinking about the arithmetic, and
it is worth doing every time before you write the line.

The right-hand side can also be one vector, a plain run of numbers. Then every row
of the table is dotted with that one vector, and you get one number per row:

```
A = [[1, 2],       v = [2, 1]        A @ v = [4, 10, 16]
     [3, 4],
     [5, 6]]

    (3, 2)     @      (2,)       ->           (3,)

    1×2 + 2×1 = 4        3×2 + 4×1 = 10        5×2 + 6×1 = 16
```

**Now put transpose and `@` together.** You want every row of `X` dotted with every row of
`X`. `@` pairs rows on the left with *columns* on the right. So what does the
right-hand side need to be? That question is exercise 5, and the answer is one
operation where a loop would have been `n²` of them.

Two sanity checks you can do in your head once you have it: the result must be
square, and it must equal its own transpose — because row `i` dotted with row
`j` is the same number as row `j` dotted with row `i`.

## A new axis out of nothing

The last tool. The section above ends with the *dot product* of every pair of
rows. Sometimes you need something else from every pair, such as the *difference*, so that you can
take the distance.

`X[:, None, :]` inserts a new axis of size 1 in the middle. Read it as "every
row, a new empty axis, every column":

```
X                shape (3, 2)
X[:, None, :]    shape (3, 1, 2)     a new axis in the middle
X[None, :, :]    shape (1, 3, 2)     a new axis at the front
```

Nothing has been computed. The same six numbers are being presented with an
extra empty dimension, so that broadcasting has somewhere to stretch.

Apply the rule from earlier to those two shapes, lining up from the right:

```
(3, 1, 2)
(1, 3, 2)
---------      2 vs 2: equal.  1 vs 3: stretch.  3 vs 1: stretch.
(3, 3, 2)      nine pairs, each of 2 components
```

So an operation between those two shapes produces every row paired with every
row — nine results, each a 2-component vector. Take subtraction, with these
three rows:

```
X = [[1, 2],       entry [0, 1]  =  row 0 - row 1
     [4, 6],                     =  [1 - 4, 2 - 6]
     [0, 5]]                     =  [-3, -4]
```

As in 1.2, a difference is an arrow that starts at the vector you take away. So
this one runs from row 1 to row 0, and its length is `√(9 + 16) = 5`.

That gets you the differences. **Exercise 6 wants distances**, which means
turning each of those 9 little vectors into a single length. Exercise 2
does that to the rows of a table. Here the components live on the last axis, and `axis=-1` means "the last one", however many axes there are.

This is the thing `stretch.py` in 1.2 asked you to reach for.

At `n = 2000` this builds a `2000 × 2000 × d` array, which is worth knowing
about before you point it at a million rows. With `d = 128` and 8 bytes a number
it is `2000 × 2000 × 128 × 8` bytes, about 4.1 gigabytes, on the way to an answer
of 32 megabytes. `stretch.py` asks you to work this out for other sizes.

When a table is too big for that, take it in blocks: compare a few rows with the
rest, keep the closest ones for each, throw the block away and go on. The blocks
have to be small. A single row against a million rows is already
`1,000,000 × 128 × 8` bytes, about 1 gigabyte. This saves memory and not work:
every pair is still compared.

## One piece of Python for exercise 7

A **comprehension** builds a new list from an old one, in one line:

```python
prices = [3, 5, 8]
doubled = [p * 2 for p in prices]
print(doubled)    # [6, 10, 16]
```

Read it from the middle: for each `p` in `prices`, put `p * 2` in the new list. It
is a loop, so exercises 2 to 6 do not allow it. Exercise 7 does, for its last step,
where the numbers are done and you are making a list of names.

## Your work

Seven functions in `exercises.py`. Every one that returns an array is checked for
its **shape** as well as its values, because a right answer in the wrong shape is this
lesson's characteristic bug.

| # | Function | What is new |
|---|---|---|
| 1 | `shape_of` | plain Python; what a shape check actually is |
| 2 | `row_lengths` | `axis=` |
| 3 | `centre` | broadcasting a row across a table |
| 4 | `unit_rows` | `keepdims`, and the silent bug |
| 5 | `gram` | transpose and `@` |
| 6 | `pairwise_distances` | a new axis out of nothing |
| 7 | `rank_all` | all of it, on the search from 1.1 |

```bash
progress 1.3
```

Once all seven pass, run the file directly to watch the shapes move:

```bash
python lessons/01-foundations/03-matrices/exercises.py
```

`stretch.py` is optional and not scored. In it you time your `rank_all` against
the one-at-a-time version from 1.1, and work out what the `(n, n, d)` array costs
in memory — the two numbers that decide whether this approach survives contact
with real data.

## Check yourself

You are done when you can answer these out loud, without looking:

1. `X.shape` is `(50, 4)`. What is the shape of `X.sum(axis=0)`? Of
   `X.sum(axis=1)`? Say the rule you used, not the answer you remember.
2. What is the difference between shape `(3,)`, `(1, 3)` and `(3, 1)`?
3. Line up `(6, 4)` and `(4,)` and say whether they broadcast. Now `(6, 4)` and
   `(6,)`. Why does one work and not the other?
4. What does `keepdims=True` do, and when do you need it?
5. Why is the `keepdims` bug more dangerous on a square matrix than a
   rectangular one?
6. `A` is `(5, 3)` and `B` is `(3, 8)`. What shape is `A @ B`, and which number
   vanished?
7. You give `X` a new axis in the middle, give it another at the front, and
   subtract the two. What shape comes out, and what is at entry `[i, j]`?
8. You have ten million documents. Which of these seven functions would you
   not run on all of them at once, and what would you do instead?

Write your answers in `notes.md`, in your own words.
