# 1.3 — Matrices as data

**Phase 1 · Foundations** · after [1.2](../02-geometry/README.md) · [exercises](exercises.py) · [what to watch](watch.md) · [your notes](notes.md)

This is the same lesson as the
[page on the site](https://nikhilpatel2019.github.io/ml-from-scratch/#1.3), without the pictures you can
move. On the site, the practice questions also tell you whether your answer is right.

---

## Part 1: tables and shapes

### Who gets the ten?

Until now you worked with one vector at a time. Real data comes as a table, with one vector in each
row, and a program works on the whole table at once. That is short to write and fast to run. It also
means that the computer has to guess what you meant, and it guesses by a fixed rule.

Here is a case to guess yourself:

**Practice**

1. A table has three rows and three columns. You tell NumPy to add the list [10, 20, 30] to it. You
   do not say whether the list is meant for the rows or for the columns. What happens? *The first
   column gets the 10 / The first row gets the 10 / It stops with an error*

   <details><summary>Working</summary>

   Every row gets [10, 20, 30] added to it, place by place. So the 10 goes to everything in the first
   column. If you wanted one number for each row, the answer is wrong, and there is no message. [Part
   3](#part-3-arrays-of-different-shapes) has the rule, and the way to say what you mean.

   </details>

### What is a matrix?

> **Definition**
>
> A **matrix** is a table of numbers in which every row has the same number of places. Each number is
> an **entry**. A matrix with *n* rows and *d* columns is written like this:
>
> ```math
> X \in \R^{n \times d}
> ```
>
> Read it as “*X* is a table of real numbers, *n* by *d*”. The rows come first. The entry in row *i*
> and column *j* is $`X_{ij}`$.

> **Example**
>
> A small bakery, made up for this lesson, writes down what it sells. Each row is a day, and each
> column is a product.
>
> |  | loaves | rolls | cakes |
> |---|---|---|---|
> | Monday | 30 | 12 | 5 |
> | Tuesday | 28 | 15 | 0 |
> | Wednesday | 35 | 9 | 7 |
> | Thursday | 31 | 12 | 4 |
>
> This is a 4 by 3 matrix. $`X_{21}`$ is 28: second row, first column.

You already know everything in it. A row is a vector with three places, one whole day. A column is a
vector with four places, one product over time.

**One thing for each row.** In machine learning a row is nearly always one example, such as a house,
a text or a customer. A column is one feature, measured for all of them. So *n* is how many examples
there are, and *d* is the dimension of each. The exercises keep to this.

### Rows, columns and single numbers in NumPy

```python
import numpy as np

X = np.array([[30, 12, 5], [28, 15, 0], [35, 9, 7], [31, 12, 4]])
```

Square brackets pick things out of it. Rows come first and columns second, with a comma between
them. Maths counts from 1, and NumPy counts from 0:

| Code | Gives | Shape |
|---|---|---|
| `X[2]` | [35, 9, 7] | (3,) |
| `X[:, 1]` | [12, 15, 9, 12] | (4,) |
| `X[2, 0]` | 35 | () |
| `X[0:2]` | [[30, 12, 5], [28, 15, 0]] | (2, 3) |
| `X[2:3]` | [[35, 9, 7]] | (1, 3) |
| `X[:, 1:]` | the last two columns | (4, 2) |

- One number picks a row or a column, and its axis is gone.
- The colon means "all of them". So `X[:, 1]` is every row, column 1.
- A range such as `0:2` goes from row 0 up to row 2, and row 2 is not in it. It keeps its axis, so the
  result is still a table.

> **Common mistake: `X[:][0]` for the first column**
>
> `X[:]` is the whole table again, and then `[0]` takes its first *row*: [30, 12, 5]. Say which rows
> and which columns in one pair of brackets, with a comma: `X[:, 0]` is [30, 28, 35, 31].

### Shape and axis

> **Definition**
>
> The **shape** of an array says how many places there are in each direction. `X.shape` is `(4, 3)`.
>
> Each of those directions is an **axis**, and they are counted from 0. In a table, axis 0 goes down
> the rows, and axis 1 goes across the columns.

The round brackets make a **tuple**, which is a list that cannot be changed. NumPy also says
“dimension” for an axis. A table has two dimensions in that sense, and each of its rows is a vector
of dimension 3. The same word has more than one meaning, so this lesson says axis.

Shapes matter because the same three numbers can have three of them:

| Shape | What it is | How it is written | How you get it |
|---|---|---|---|
| (3,) | a run of three numbers, with no rows or columns | [35, 9, 7] | `X[2]` |
| (1, 3) | a table with one row | [[35, 9, 7]] | `X[2:3]` |
| (3, 1) | a table with one column | [[35], [9], [7]] | Part 4 makes one |

The comma in `(3,)` is how Python writes a tuple with one thing in it. Print an array and count the
brackets at the very start, before the first number. That is how many axes it has.

> **A habit that saves hours**
>
> When a result looks odd, print its `.shape` before its numbers. You cannot see at a glance whether
> four thousand numbers are right. You can see whether `(64, 10)` should have been `(10, 64)`.

**Practice**

1. A table holds 50 flowers, with 4 measurements for each. It has one row for each flower. What is
   its shape?

   <details><summary>Working</summary>

   Rows first: 50 of them. Each has 4 places. So the shape is (50, 4).

   </details>

2. In the bakery’s table, what is `X[1, 1]`?

   <details><summary>Working</summary>

   Row 1 is Tuesday, and column 1 is the rolls: 15.

   </details>

3. What is the shape of `X[:, 0]`, the first column? *(1, 4) / (4,) / (4, 1)*

   <details><summary>Working</summary>

   It starts as (4, 3). The `0` picks one column and removes that axis. What is left is (4,).

   </details>

4. What is [[1, 2, 3], [4, 5]]? *A table with 2 rows / A table with 3 rows / It is not a matrix*

   <details><summary>Working</summary>

   The rows have 3 places and 2 places. A matrix needs the same number in each row. NumPy refuses it
   too.

   </details>

## Part 2: collapsing an axis

### One total for each day, or one for each product

`X.sum()` adds up all twelve numbers and gives 188. More often you want several totals. There are
two sets to choose from, and `axis` says which:

| Code | Gives | Which is | Shape |
|---|---|---|---|
| `X.sum(axis=0)` | [124, 48, 16] | one total for each product | (3,) |
| `X.sum(axis=1)` | [47, 43, 51, 47] | one total for each day | (4,) |

> **Rule**
>
> **The axis you name is the one that disappears.** Write the shape down, strike out that number, and
> what is left is the shape of the result. Name no axis, and all of them disappear: one number is
> left.

> **Example**
>
> - `axis=0`: strike out the 4 in (4, 3). What is left is (3,). The days are gone, so each number is
>   about one product: 30 + 28 + 35 + 31 = 124 loaves.
> - `axis=1`: strike out the 3. What is left is (4,). The products are gone, so each number is about
>   one day: 30 + 12 + 5 = 47 things sold on Monday.

The same for a small table, `T`. It is [[1, 2, 3], [4, 5, 6]], with the shape (2, 3).
Leave the last two lines for now. [Part 3](#part-3-arrays-of-different-shapes) needs them:

| Code | Gives | Shape |
|---|---|---|
| `T.sum(axis=0)` | [5, 7, 9] | (3,) |
| `T.sum(axis=1)` | [6, 15] | (2,) |
| `T.sum()` | 21 | () |
| `T.sum(axis=0, keepdims=True)` | [[5, 7, 9]] | (1, 3) |
| `T.sum(axis=1, keepdims=True)` | [[6], [15]] | (2, 1) |

> **Common mistake: “axis 0 is the rows, so I get one number for each row”**
>
> The first half is true, and the second half does not follow. You get one number for each *column*.
> Axis 0 is the direction you walk in while you add, and you walk down *through* the rows. At the end
> the rows have been used up. If you are not sure, do not try to remember it. Strike out the number.

### Other ways to collapse

> **Definition**
>
> An operation that turns the numbers along an axis into a single number is a **reduction**. `sum`,
> `mean`, `max` and `min` are reductions, and they all follow the same rule.

For the bakery, `X.max(axis=0)` is [35, 15, 7], the best day of each product. The average day is
[31, 12, 4]: 124 ÷ 4 = 31, 48 ÷ 4 = 12, and 16 ÷ 4 = 4. And `X.max(axis=1)` is [30, 28, 35, 31], the
best-selling product’s number on each day.

**With more axes, nothing changes.** Two weeks of such tables, one behind the other, have the shape
(2, 4, 3): week, day, product. Collapse axis 0, and (4, 3) is left, both weeks together. Collapse
axis 1, and (2, 3) is left, one total for each week and product. `axis=-1` is the last axis, however
many there are.

#### Yes or no, for a whole array

Compare an array with a number, and you get an answer for each place. An `if` needs one answer. So
NumPy stops: `The truth value of an array with more than one element is ambiguous. Use a.any() or
a.all()`. Those two reductions turn many answers into one:

```python
rain = np.array([3, 0, 12])    # millimetres, over three days

print(rain > 10)            # [False False  True]
print((rain > 10).any())    # True     at least one day was over 10
print((rain > 10).all())    # False    not every day was
```

Like every reduction, they take an `axis`. On a table, `.any(axis=1)` gives one answer for each row.

**Practice**

1. A table has the rows [1, 5], [2, 4] and [6, 3]. What is its sum along axis 0?

   <details><summary>Working</summary>

   The shape is (3, 2). Strike out the 3, and two numbers are left: 1 + 2 + 6 = 9, and 5 + 4 + 3 = 12.

   </details>

2. `photos` holds 1000 pictures with 784 numbers each, so its shape is (1000, 784). How many numbers
   are in `photos.mean(axis=1)`?

   <details><summary>Working</summary>

   Strike out 784, and 1000 is left: the average brightness of each picture.

   </details>

3. A table has one row for each student and one column for each exam. You want the average mark of
   each exam. Which axis do you name? *axis=0 / axis=1*

   <details><summary>Working</summary>

   One number for each exam means that the exams stay and the students disappear. The students are the
   rows, axis 0.

   </details>

4. An array has the shape (5, 2, 3). What is the shape of its sum along axis 1?

   <details><summary>Working</summary>

   Axis 0 has 5 places, axis 1 has 2, and axis 2 has 3. Strike out the 2: (5, 3).

   </details>

5. Three students took two exams. Each row is a student: `marks` is [[4, 9], [8, 7], [6, 3]]. What
   does `(marks > 5).all(axis=1)` give? *[True, True, True] / [False, True, False] / [False, False]
   / False*

   <details><summary>Working</summary>

   Compare first: [[False, True], [True, True], [True, False]]. Then ask each row whether all of it is
   true. Only the second student has two marks above 5.

   </details>

## Part 3: arrays of different shapes

### Broadcasting

How far was each day from the average day? Take [31, 12, 4] away from every row. The shapes are
(4, 3) and (3,), and they are not equal. NumPy does it anyway:

```
the table          average day        what is left

[[30, 12, 5],      [31, 12, 4]        [[-1,  0,  1],
 [28, 15, 0],                          [-3,  3, -4],
 [35,  9, 7],                          [ 4, -3,  3],
 [31, 12, 4]]                          [ 0,  0,  0]]
```

It used the same three numbers for each of the four rows. Thursday was exactly average. And every
column of the result adds up to 0: −1 − 3 + 4 + 0 = 0. Moving the data so that its average sits at
zero is called **centring**. Lesson 1.1 used it to repair a cosine similarity.

> **Definition**
>
> **Broadcasting** is what NumPy does with two arrays of different shapes: it works as if one of them,
> or both, were repeated until they fit, if the rule allows it.
>
> 1. Write the two shapes under each other, **lined up from the right**.
> 2. If one shape is shorter, fill it up with 1s on the left.
> 3. In every place of the two shapes, the numbers must be **equal**, or **one of them must be 1**. A
>    1 is stretched to the other number. Anything else is an error.

> **Example**
>
> |  | Works | Fails |
> |---|---|---|
> | The table | (4, 3) | (4, 3) |
> | The other one | (3,), so (1, 3) | (4,), so (1, 4) |
> | Last place | 3 and 3: equal | 3 and 4: different, and neither is 1 |
> | First place | 4 and 1: the 1 is stretched |  |
>
> The second case is what happens if you divide each day by its own total, [47, 43, 51, 47]. There is
> one total for each row, and NumPy lines them up with the columns. Here it stops: `operands could not
> be broadcast together with shapes (4,3) (4,)`.

**Why from the right?** The last axis of a table holds the numbers of one example. Lining up from
the right means that a run of three numbers fits every row of three. It does not matter whether
there are 4 rows or 4 million, or whether many tables are stacked behind each other.

Cover the last column, and say what happens when each of these is added to [[1, 2, 3], [4, 5, 6]], with
the shape (2, 3):

| You add | Its shape | What happens |
|---|---|---|
| [10, 20, 30] | (3,) | every row gets it: [[11, 22, 33], [14, 25, 36]] |
| [10, 20] | (2,) | an error, because 3 and 2 are different and neither is 1 |
| [[10], [20]] | (2, 1) | one number for each row: [[11, 12, 13], [24, 25, 26]] |
| 10 | () | everything gets it: [[11, 12, 13], [14, 15, 16]] |

**Practice**

1. Can you add arrays with the shapes (6, 4) and (4,)? *Yes, the result is (6, 4) / No, it is an
   error*

   <details><summary>Working</summary>

   (4,) becomes (1, 4). The last places are equal, and the 1 is stretched to 6.

   </details>

2. And (6, 4) and (6,)? *Yes, the result is (6, 4) / No, it is an error*

   <details><summary>Working</summary>

   (6,) becomes (1, 6). The last places are 4 and 6. They are different, and neither is 1.

   </details>

3. What is the shape of the result when you add (5, 1) and (1, 3)?

   <details><summary>Working</summary>

   Both are stretched. In each place, take the bigger number: (5, 3).

   </details>

### `keepdims`, and the bug that says nothing

Now the dangerous case. Two products on two days, and you want to know what share of a day’s sales
each of them had. So you divide each row by its own total:

```
S      = [[1, 3],       shape (2, 2)
          [6, 4]]

totals = [4, 10]        shape (2,)        1 + 3 = 4     6 + 4 = 10
```

There are as many rows as columns, so the shapes fit, and `S / totals` runs. The 4 was meant for the
first row. By the rule, it goes to the first column:

|  | What you wanted | What `S / totals` gives |
|---|---|---|
| Day 1 | 1 ÷ 4 = 0.25 and 3 ÷ 4 = 0.75 | 1 ÷ 4 = 0.25 and 3 ÷ 10 = 0.3 |
| Day 2 | 6 ÷ 10 = 0.6 and 4 ÷ 10 = 0.4 | 6 ÷ 4 = 1.5 and 4 ÷ 10 = 0.4 |

No error and no warning. Here you might notice that a share of 1.5 cannot be right. With a hundred
columns, nobody would. The shape of the answer does not help either, because it is right. So print
the shape of what you divide by, and look for something that has to be true. The shares of a day add
up to 1, and here the rows add up to 0.55 and 1.9.

> **Definition**
>
> `keepdims=True` tells a reduction to keep the axis it collapses, with a 1 in its place. The numbers
> are the same, and the shape remembers where they came from.

```python
S = np.array([[1, 3], [6, 4]])

S.sum(axis=1)                   # array([4, 10])          shape (2,)
S.sum(axis=1, keepdims=True)    # array([[4], [10]])      shape (2, 1)
```

Line up (2, 2) and (2, 1). The last places are 2 and 1, so the 1 is stretched *across*. Now the 4
divides all of the first row, and the 10 all of the second.

**When do you need it?** When a reduction leaves one number for each row, and you then use those
numbers on the same table. Dividing each row by its own total is one case. Go back to the small
table in [Part 2](#part-2-collapsing-an-axis), and look at its last two lines.

> **The same bug, in the training of a model**
>
> A model gives its predictions as a table with one column, [[1], [2], [3]], shape (3, 1). The real
> values are a run of numbers, [1, 2, 3], shape (3,). Every prediction is right, so the loss should
> be 0. But subtracting them gives a (3, 3) table, every prediction minus every real value:
>
> [[0, −1, −2], [1, 0, −1], [2, 1, 0]]
>
> The average of its squares is 12 ÷ 9 ≈ 1.33. The program runs, and the number looks like a loss. It
> gets worse. Take a model that says 2 every time, the average of the real values. Its (3, 3) table
> has the row [1, 0, −1] three times, the squares add up to 6, and the loss is 6 ÷ 9 ≈ 0.67. That is
> lower, so training would choose the model that always says the average over the one that is right.
> PyTorch, a library for building networks, has a loss of its own, which prints a warning and goes on.
> A loss you write yourself says nothing. Checking that both shapes are equal before you subtract
> takes one line.

**Practice**

1. `T` has the shape (7, 5). What is the shape of `T.max(axis=1, keepdims=True)`?

   <details><summary>Working</summary>

   Axis 1 is collapsed, and its 5 becomes a 1: (7, 1).

   </details>

2. A table has the rows [2, 4] and [5, 10]. Somebody divides it by [4, 10], the largest number of
   each row, and forgets `keepdims`. The second row should become [0.5, 1]. What does it become?

   <details><summary>Working</summary>

   5 ÷ 4 = 1.25, and 10 ÷ 10 = 1. The second number is right, and that is not luck. In the first row
   the first number always comes out right, in the second row the second, and so on, because there this
   bug divides by the right number. So finding some right numbers in a table proves nothing.

   </details>

3. A table has at least two rows and two columns. You forget `keepdims`, and divide it by one number
   for each row. When is there **no** error? *When the table has more rows than columns / Always /
   When the table is square*

   <details><summary>Working</summary>

   Only when the number of rows equals the number of columns. So test your code on a table that is not
   square, and that has at least two rows and two columns. (With a single column it always runs,
   because a 1 is stretched, and the result is wrong.)

   </details>

## Part 4: every row with every row

### Transpose

> **Definition**
>
> The **transpose** of a matrix is the same table with its rows written as columns. What was in row
> *i* and column *j* is now in row *j* and column *i*. It is written with a raised T, and in NumPy as
> `.T`.
>
> ```math
> (X^T)_{ij} = X_{ji}
> ```

```
A = [[1, 2, 3],      A.T = [[1, 4],
     [4, 5, 6]]             [2, 5],
                            [3, 6]]

shape (2, 3)         shape (3, 2)
```

Nothing is worked out. The same numbers are read in another order.

> **Common mistakes with the transpose**
>
> - **A run of numbers does not stand up.** An array with the shape (3,) has one axis, so there is
>   nothing to swap. Its `.T` is (3,) again.
> - **Reshaping is something else.** `A.reshape(3, 2)` also has the shape (3, 2). But it deals the
>   numbers out in order, and gives [[1, 2], [3, 4], [5, 6]]. The shape is right, and the columns are
>   mixed up.

### Matrix multiplication

The bakery sells a loaf for 4 euros, a roll for 1 and a cake for 3. What did it earn on Monday? That
is a dot product: 30 × 4 + 12 × 1 + 5 × 3 = 147. And it has a second price list, for the evening: 2,
1 and 1. Put the two lists side by side, as the two columns of a table *P* with the shape (3, 2).
Four days with two price lists make eight dot products, and one sign asks for all of them.

> **Definition**
>
> The **matrix product** $`A B`$ has a dot product in every place: row *i* of *A* with column *j* of
> *B*.
>
> ```math
> (A B)_{ij} = \sum_{k} A_{ik} B_{kj}
> ```
>
> NumPy writes it `A @ B`, and people call it **matmul**. In the sum, *k* walks along the row of *A*
> and down the column of *B* at the same time.

Here are all eight, one dot product for each entry. Cover the table, and do two of them yourself first:

| | The day's prices: 4, 1, 3 | The evening's prices: 2, 1, 1 |
|---|---|---|
| Monday: 30, 12, 5 | 30 × 4 + 12 × 1 + 5 × 3 = 147 | 30 × 2 + 12 × 1 + 5 × 1 = 77 |
| Tuesday: 28, 15, 0 | 28 × 4 + 15 × 1 + 0 × 3 = 127 | 28 × 2 + 15 × 1 + 0 × 1 = 71 |
| Wednesday: 35, 9, 7 | 35 × 4 + 9 × 1 + 7 × 3 = 170 | 35 × 2 + 9 × 1 + 7 × 1 = 86 |
| Thursday: 31, 12, 4 | 31 × 4 + 12 × 1 + 4 × 3 = 148 | 31 × 2 + 12 × 1 + 4 × 1 = 78 |

**The shapes tell you what comes out.** A row of *A* has to be as long as a column of *B*, or there
is no dot product. So the two inner numbers must be equal. They disappear, and the outer two are
left:

```
(4, 3) @ (3, 2)   gives   (4, 2)
```

Write that line before you write the code. If the inner numbers differ, NumPy stops, and its message
ends with both of them, such as `size 2 is different from 3`. It does not show you the two shapes,
so print them.

**With a single vector on the right,** every row is dotted with it, and you get one number for each
row. With `prices = np.array([4, 1, 3])`:

```
(4, 3) @ (3,)     gives   (4,)
```

`X @ prices` is [147, 127, 170, 148], what each day earned. This one line is how a whole table is
scored at once, and exercise 7 needs it.

**In books, a dot product often looks like this:** $`a^T b`$. Maths treats a single vector as a
table with one column. Its transpose is a table with one row, and a row times a column is one dot
product. In NumPy a vector is a run of numbers, and `a @ b` needs no transpose.

> **Common mistake: `*` instead of `@`**
>
> `*` multiplies place by place. For [[2, 1], [3, 4]] and [[5, 4], [1, 6]] it gives
> [[10, 4], [3, 24]], and `@` gives [[11, 14], [19, 36]]. Both have the same shape, so nothing warns
> you.

**What it costs.** Shapes (*n*, *k*) and (*k*, *d*) give *n* × *d* dot products with *k*
multiplications each. For the bakery that is 4 × 2 × 3 = 24.

**Practice**

1. `A` has the shape (5, 3), and `B` has (3, 8). What is the shape of `A @ B`?

   <details><summary>Working</summary>

   The inner numbers are 3 and 3: equal, and gone. The outer ones are left: (5, 8).

   </details>

2. [[2, 0], [1, 3]] @ [[1, 5], [1, 1]] = ? Give only the entry in row 1 and column 0, counting from
   0.

   <details><summary>Working</summary>

   Row 1 of the left one is [1, 3], and column 0 of the right one is [1, 1]. So 1 × 1 + 3 × 1 = 4.

   </details>

3. Which of these is possible? *(3, 2) @ (3, 2) / (2, 3) @ (3, 2) / (2, 3) @ (2, 3)*

   <details><summary>Working</summary>

   The inner numbers have to be equal. Only in the second they are, 3 and 3, and the result is (2, 2).

   </details>

4. A table has the rows [1, 0, 1] and [0, 5, 1]. What is its product with the vector [2, 1, 4]?

   <details><summary>Working</summary>

   Row 0: 1 × 2 + 0 × 1 + 1 × 4 = 6. Row 1: 0 × 2 + 5 × 1 + 1 × 4 = 9.

   </details>

#### Now put the two together

Suppose you want every row of a table dotted with every row of the *same* table. For four texts,
that would be a (4, 4) table of how well each one matches each other one. It is called the **Gram
matrix**. `@` takes rows on the left and *columns* on the right, and your texts are rows on both
sides. You know an operation that deals with that. Working out where it goes is exercise 5, and the
shapes will tell you if you are right.

### A new axis out of nothing

`@` gives the *dot product* of every pair. What about the difference of every pair, or the sum?
Broadcasting can do it, when each of the two arrays has a 1 where the other one has its numbers.

A train leaves at 9 and at 12, and there are trips of 1, 2 and 3 hours. When does each of them
arrive? Put `None` in the brackets, and a new axis with one place appears there:

```python
start = np.array([9, 12])       # shape (2,)
hours = np.array([1, 2, 3])     # shape (3,)

start[:, None]            # array([[9], [12]])                      shape (2, 1)
start[:, None] + hours    # array([[10, 11, 12], [13, 14, 15]])     shape (2, 3)
```

Read `[:, None]` as “all of them, and then a new, empty axis”. Line the shapes up: (2, 1) and (1,
3). Both 1s are stretched, so every start meets every trip. In [Part
3](#part-3-arrays-of-different-shapes), every prediction met every real value, and nobody had asked
for it. Here you do it on purpose.

#### The same with rows

Let *X* hold three points, one in each row: [1, 5], [5, 2] and [6, 6]. Its shape is (3, 2). You want
every row minus every row, and each of those nine differences is a vector with two places. So the
result needs three axes: which row, minus which row, and the two places.

| The shape of | Which row | Minus which row | Place |
|---|---|---|---|
| the rows you start from, with a new axis in the middle | 3 | 1 | 2 |
| the rows you take away. This is plain `X`: a missing place on the left counts as 1 | 1 | 3 | 2 |
| the result, after stretching | 3 | 3 | 2 |

Here, `None` goes between the rows and the columns. Call the bakery’s table `sales`, with the shape
(4, 3). Then `sales[:, None, :]` reads “all the rows, then a new axis, then all the columns”, and
its shape is (4, 1, 3). The new axis does not use up one of the two that are there. And no number
moves, so `sales.reshape(4, 1, 3)` gives the same. That is different from [reshaping where you need
a transpose](#part-4-every-row-with-every-row), which mixes the columns up.

All nine differences. In each one, the row on the left comes first, and the row at the top is taken away:

| | minus row 0 | minus row 1 | minus row 2 |
|---|---|---|---|
| Row 0, [1, 5] | [0, 0] | [−4, 3] | [−5, −1] |
| Row 1, [5, 2] | [4, −3] | [0, 0] | [−1, −4] |
| Row 2, [6, 6] | [5, 1] | [1, 4] | [0, 0] |

A row minus itself leaves nothing. So there are zeros from the top left to the bottom right, and
that line is called the **diagonal**.

You may want the distances, and then each little vector becomes one number: [−4, 3] becomes 5. That
collapses the last axis, and `axis=-1` is the name for it. How to get a length out of the numbers
along an axis is exercise 2, and exercise 6 puts the two together.

**What it costs.** The table in the middle is much bigger than the one you want. For 2,000 rows with
128 places it holds 2,000 × 2,000 × 128 = 512,000,000 numbers, and at 8 bytes each that is about 4.1
gigabytes. Squaring them needs as much again. The distances themselves take 32 megabytes. For bigger
tables people work in blocks, a few hundred rows at a time, or use a formula that gets by with the
dot products. `stretch.py` looks at both sides of this.

**Practice**

1. `v` has the shape (6,). What is the shape of `v[:, None]`?

   <details><summary>Working</summary>

   All six first, and then a new axis with one place: (6, 1).

   </details>

2. The rows are [1, 4], [0, 0] and [4, 2]. What is entry [0, 2] of “every row minus every row”?

   <details><summary>Working</summary>

   Row 0 minus row 2: [1 − 4, 4 − 2] = [−3, 2].

   </details>

3. A table has 10 rows with 5 places each. What is the shape of every row minus every row?

   <details><summary>Working</summary>

   10 × 10 pairs, and each difference is a vector with 5 places: (10, 10, 5).

   </details>

## Part 5: in machine learning

### A batch

A model hardly ever gets one example at a time. It gets a **batch**, such as 64 of them, as a table
with the shape (64, *d*). Every operation in this lesson then works on the whole batch: one `@`
gives 64 predictions, and a mean along axis 0 gives the average of each feature.

Pictures need more axes. A batch of 64 colour pictures, 224 pixels wide and high, is an array with
four: how many, colours, height and width. PyTorch puts the colours second: (64, 3, 224, 224).
TensorFlow puts them last, unless you tell it otherwise: (64, 224, 224, 3). Both hold the same
9,633,792 numbers. Mixing them up is a shape bug, and you know how to look for one.

### A search in one line

The search from lesson 1.1 went through a dictionary, one page at a time. Here are three pages and a
question as a table and a vector, all of them already 1 long:

```python
pages = np.array([[0.6, 0.8], [1.0, 0.0], [0.8, 0.6]])
question = np.array([0.6, 0.8])

pages @ question      # array([1.  , 0.6 , 0.96])
```

Three scores from one `@`, and it would be the same line for a million pages. For unit vectors the
dot product is the cosine, so the first page fits best. When the rows are not 1 long yet, that has
to happen first, and it is exercise 4.

### Why not use a loop?

A loop over the rows gives the same numbers. It asks Python to do a little work for each row: find
it, check what it is, call a function, and keep the result. The array version asks once, and the
rest runs in code that was compiled beforehand. It does not do less arithmetic. For ten thousand
rows with a hundred numbers each, times one vector, a small laptop needed about 17 thousandths of a
second with a loop over the rows, and about 0.6 thousandths with one `@`.

The other reason is that it reads like the maths. `X @ w` is how the formula is written, too.

## Part 6: in Python

### A slice is a window, not a copy

When you take a row out of a table, NumPy does not copy it. You get a **view**, which is a window
onto the same numbers. Write through the window, and the table changes:

```python
table = np.array([[30, 12], [28, 15]])

monday = table[0]
monday[0] = 99
table[0, 0]                  # 99     the table changed too

safe = table[0].copy()       # its own numbers
```

That saves time and memory, and it surprises everybody once. Work such as `table - 1` or `table / 2`
makes a new array and leaves the old one alone. So does picking rows with a list, as in
`table[[0, 1]]`. In the exercises, give back a new array, and do not write into the one you were
given.

### Putting things in order

`np.sort` gives the sorted numbers. Often you need to know *where* they were, so that you can look
up a name. `np.argsort` gives the places:

```python
minutes = np.array([40, 10, 30])

np.sort(minutes)       # array([10, 30, 40])
np.argsort(minutes)    # array([1, 2, 0])
```

Read the second line as: the smallest is at place 1, the next at place 2, and the biggest at
place 0. These are places to pick from, and not the rank of each number. The answer starts with a 1,
and that says nothing about the 40, which stands first in `minutes`. The 40 is the biggest of the
three. The order goes from small to large. A search wants the best score first, so think about what
to do with that.

### One loop that is allowed

A **comprehension** builds a new list from an old one, in one line:

```python
prices = [3, 5, 8]
doubled = [p * 2 for p in prices]
print(doubled)    # [6, 10, 16]
```

Read it from the middle: for each `p` in `prices`, put `p * 2` in the new list. It is a loop, so
exercises 2 to 6 do not allow it. Exercise 7 does, for its last step, where the numbers are done and
you are making a list of names.

## Part 7: summary

### The five tools

| Tool | What it does | What happens to the shape | For a (4, 3) table |
|---|---|---|---|
| **A reduction** | turns an axis into one number | the axis you name disappears | axis=0: (3,) |
| **`keepdims`** | keeps the place of that axis | it becomes a 1 | axis=1: (4, 1) |
| **Broadcasting** | stretches arrays until they fit | from the right: equal, or one is 1 | with (3,): (4, 3) |
| **`@`** | rows of the left with columns of the right | the inner numbers disappear | with (3, 2): (4, 2) |
| **`None`** | adds an empty axis | a 1 appears where you put it | [:, None, :]: (4, 1, 3) |

### The notation

| Sign | Read it as |
|---|---|
| $`X \in \R^{n \times d}`$ | *X* is a table of real numbers with *n* rows and *d* columns |
| $`X_{ij}`$ | the entry in row *i* and column *j*, counting from 1 |
| $`X^T`$ | “*X* transpose”, rows and columns swapped |
| $`A B`$ | the matrix product, `A @ B` in NumPy |
| $`a^T b`$ | the dot product of *a* and *b*, written as a row times a column |

### Mixed practice

These come in no particular order, so you have to choose the tool yourself.

**Practice**

1. A model has *w*, 20 numbers that weigh the 20 features. A table `X` has the shape (100, 20). How
   many numbers are in `X @ w`?

   <details><summary>Working</summary>

   (100, 20) with (20,) leaves (100,). One prediction for each example.

   </details>

2. A table has the rows [1, 7] and [5, 3]. Take the average of each column away from it. What is the
   **first** row of the result?

   <details><summary>Working</summary>

   The averages of the columns are 3 and 5. So the first row becomes [1 − 3, 7 − 5] = [−2, 2].

   </details>

3. What is the shape when you subtract an array with the shape (3,) from one with the shape (3, 1)?
   *(3, 1) / (3, 3) / It is an error*

   <details><summary>Working</summary>

   (3, 1) and (1, 3). Both 1s are stretched, and the result is (3, 3). That is the bug with the
   predictions.

   </details>

4. A file has one *column* for each customer, and your program wants one *row* for each. Which tool?
   *Transpose / Reshape / keepdims*

   <details><summary>Working</summary>

   Rows should become columns, and columns should become rows. That is the transpose.

   </details>

5. `table` is [[5, 6], [7, 8]]. You write `row = table[1]`, and then `row[0] = 0`. Which two numbers
   are in `table[1]` now?

   <details><summary>Working</summary>

   `row` is the second row, [7, 8], and not a copy of it. So writing 0 in its first place changes the
   table too: [0, 8]. With `row = table[1].copy()` the table would stay as it was.

   </details>

6. `np.argsort` gives [2, 0, 3, 1] for four scores. At which place is the second-highest score?

   <details><summary>Working</summary>

   From small to large: place 2, place 0, place 3, place 1. The highest is at place 1, and the one
   before it is at place 3. The scores could be [30, 90, 10, 60].

   </details>

### Now write it

Seven functions in [exercises.py](exercises.py). Each one says what goes in and what has to come out.

| # | Function | What it is |
|---|---|---|
| 1 | `shape_of` | the shape, in plain Python |
| 2 | `row_lengths` | collapsing an axis |
| 3 | `centre` | broadcasting one row over a table |
| 4 | `unit_rows` | `keepdims`, and the bug that says nothing |
| 5 | `gram` | the transpose and `@` |
| 6 | `pairwise_distances` | a new axis out of nothing |
| 7 | `rank_all` | the search from 1.1, for a whole table |

Run `progress 1.3` until all seven pass. Then run the file itself, and watch the
shapes change:

```bash
python lessons/01-foundations/03-matrices/exercises.py
```

[stretch.py](stretch.py) is optional, and it is not scored.

### Check yourself

You have finished this lesson when you can answer these without looking anything up. Write the answers
in [notes.md](notes.md), in your own words.

- `X.shape` is `(50, 4)`. What is the shape of `X.sum(axis=0)`? Of `X.sum(axis=1)`? Say the rule you
  used, not the answer you remember.
- What is the difference between shape `(3,)`, `(1, 3)` and `(3, 1)`? All three hold three numbers —
  so what actually differs?
- Line up `(6, 4)` and `(4,)` and say whether they broadcast. Now `(6, 4)` and `(6,)`. Why does one
  work and the other not, in terms of the rule rather than the outcome?
- What does `keepdims=True` do, and when do you need it? State it as a situation you would
  recognise, not a fact about one exercise.
- Why is the `keepdims` bug more dangerous on a square matrix than a rectangular one? What did you
  actually see when you hit it?
- `A` is `(5, 3)` and `B` is `(3, 8)`. What shape is `A @ B`? Which number disappeared, and what was
  it?
- You have ten million documents. Which of these seven functions would you not run on all of them at
  once, and what breaks first — time or memory?

### A question for next time

In this lesson, a matrix held your data. But the two price lists did something else with a
day: three numbers went in, and two came out, what the day earned at each price. What else can a table
of numbers do to a vector? Lesson 1.4 reads a matrix as a machine that moves space.
