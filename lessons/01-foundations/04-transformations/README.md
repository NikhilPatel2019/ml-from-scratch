# 1.4 — Matrices as transformations

**Phase 1 · Foundations** · after [1.3](../03-matrices/README.md) · [exercises](exercises.py) · [what to watch](watch.md) · [your notes](notes.md)

This is the same lesson as the
[page on the site](https://nikhilpatel2019.github.io/ml-from-scratch/#1.4), without the pictures you can
move. On the site, the practice questions also tell you whether your answer is right.

---

## Part 1: mixing columns

### A shopping list

Start with a question that needs no maths from this course:

**Practice**

1. One cake needs 2 cups of flour and 1 cup of sugar. One loaf needs 4 cups of flour and no sugar.
   You bake 3 cakes and 2 loaves. How much flour and how much sugar do you need, in this order?

   <details><summary>Working</summary>

   Flour: 3 × 2 + 2 × 4 = 14. Sugar: 3 × 1 + 2 × 0 = 3.

   </details>

You have multiplied a matrix by a vector. Two numbers went in, how many cakes and how many loaves.
Two numbers came out, how much flour and how much sugar. In lesson 1.3 a matrix was a table that
*holds* numbers. Here it *does* something: it takes one vector and gives back another.

### A matrix times a vector, read as columns

Write the recipes as columns, and add the eggs: 3 for a cake and 1 for a loaf. (They are made up for
easy sums. Do not bake from them.)

|  | one cake | one loaf |
|---|---|---|
| flour, in cups | 2 | 4 |
| sugar, in cups | 1 | 0 |
| eggs | 3 | 1 |

> **Definition**
>
> A matrix *M* times a vector *v* is a mixture of the **columns** of *M*. The first number of *v* says
> how much to take of the first column, the second number says how much of the second, and so on. With
> two columns $`c_1`$ and $`c_2`$:
>
> ```math
> M v = v_1 c_1 + v_2 c_2
> ```

> **Example**
>
> 3 cakes and 2 loaves, so *v* = [3, 2]:
>
> 3 × [2, 1, 3] + 2 × [4, 0, 1] = [6, 3, 9] + [8, 0, 2] = **[14, 3, 11]**
>
> 14 cups of flour, 3 cups of sugar and 11 eggs.

**Draw it on squared paper,** for the columns [3, 1] and [1, 2]. The first number of *v* says how
much of the first column to draw. The second says how much of the second, and you start that one where the
first ends:

| *v* | How much of each | Where it ends |
|---|---|---|
| [1, 0] | 1 × [3, 1] + 0 × [1, 2] | [3, 1] |
| [0, 1] | 0 × [3, 1] + 1 × [1, 2] | [1, 2] |
| [1, 2] | 1 × [3, 1] + 2 × [1, 2] | [5, 5] |
| [2, −1] | 2 × [3, 1] − 1 × [1, 2] | [5, 0] |

**It is the same product as in lesson 1.3.** There, every row had a dot product with the vector. Do
that here: flour is 2 × 3 + 4 × 2 = 14, sugar is 1 × 3 + 0 × 2 = 3, and eggs are 3 × 3 + 1 × 2 = 11.
The same multiplications, added in another order. So both ways always agree:

|  | What you do | What it answers |
|---|---|---|
| **By rows** | each row has a dot product with *v* | How much of this one ingredient do I need? |
| **By columns** | mix the columns, with the numbers of *v* | What is the result made of? |

This lesson needs the second one, because it explains what a matrix does.

#### What the shape says now

The table of recipes has the shape (3, 2). Two columns, so two numbers go **in**. Three rows, so
three numbers come **out**. The exercises call that `(d_out, d_in)`, and the one that comes out is
written first. That is for a vector on the right of the matrix, as in `M @ v`. In lesson 1.3 the
price lists had the shape (3, 2) as well, and there three numbers went in and two came out. The day
stood on the left, and then the shape reads the other way round.

> **Common mistake: mixing the rows**
>
> For [[1, 2], [3, 0]] the columns are [1, 3] and [2, 0]. You read them downwards. The rows are [1, 2]
> and [3, 0], and they are easier to see, because Python writes a matrix row by row.

**Practice**

1. What is [[1, 2], [3, 0]] times [2, 5]?

   <details><summary>Working</summary>

   2 × [1, 3] + 5 × [2, 0] = [2, 6] + [10, 0] = [12, 6].

   </details>

2. A matrix has the shape (4, 3). How many numbers go in, and how many come out?

   <details><summary>Working</summary>

   Three columns, so *v* needs 3 numbers. Each column has 4 numbers, so the mixture has 4 too.

   </details>

3. The columns of a matrix are [5, 1] and [0, 2]. The result is [10, 8]. What was *v*?

   <details><summary>Working</summary>

   Only the first column has anything at the top: 10 ÷ 5 = 2 of it. That gives [10, 2], and 6 are
   missing at the bottom: 6 ÷ 2 = 3 of the second.

   </details>

## Part 2: where the basis lands

### One cake and no loaf

Bake one cake and no loaf: *v* = [1, 0]. You need [2, 1, 3], and that is the first column,
unchanged. Bake one loaf and no cake, and you get the second column. Those two vectors have a name.

> **Definition**
>
> The **basis vectors** have a single 1, and 0 everywhere else. With two numbers they are
> $`e_1 = [1, 0]`$ and $`e_2 = [0, 1]`$. With three numbers there are three of them:
> [1, 0, 0], [0, 1, 0] and [0, 0, 1].

> **The most useful sentence in this lesson**
>
> **The columns of a matrix are the places where the basis vectors land.**

So from now on, draw it. A vector is an arrow, and a matrix takes every arrow somewhere. You know
where two of them go by reading the two columns downwards.

### Two arrows settle everything

Why are two enough? Because every other vector is made of them:

```math
[4, 5] = 4 \times [1, 0] + 5 \times [0, 1]
```

Afterwards it is still 4 of the first and 5 of the second, wherever those two went. Suppose [1, 0]
lands at [1, 2], and [0, 1] lands at [−1, 1]. Then [4, 5] lands at
4 × [1, 2] + 5 × [−1, 1] = [4, 8] + [−5, 5] = [−1, 13].

Everything else moves with the two arrows, and so does a grid drawn behind them.

Take the small square with the corners [0, 0], [1, 0], [1, 1] and [0, 1], and follow its far corner:

| [1, 0] lands at | [0, 1] lands at | So [1, 1] lands at | What happened |
|---|---|---|---|
| [2, 0] | [0, 3] | [2, 3] | a stretch |
| [1, 0] | [1, 1] | [2, 1] | it leans |
| [0, 1] | [−1, 0] | [−1, 1] | a quarter turn |
| [2, 1] | [−1, −0.5] | [1, 0.5] | it is flat: both arrows lie on one line |

Wherever you send the two arrows, the lines stay straight, they stay parallel, and the gaps between
them stay equal. The one exception is when both arrows lie on one line through [0, 0]. Then the
whole grid falls onto that line. And the point [0, 0], which is called the **origin**, does not
move. [Part 3](#part-3-what-linear-means) says why.

#### Two ways to write the landing places down

In *M*, each landing place is a column. Data has one thing in each row, so exercise 3 asks for a
table with one landing place in each row. For the recipes, *M* has the shape (3, 2), and that table
has the shape (2, 3). Build it, lay it beside *M*, and compare the two. NumPy has the basis vectors
ready: `np.eye(2)` is [[1, 0], [0, 1]], one of them in each row. That matrix is called the
**identity**, because it leaves every vector where it is.

**Practice**

1. Where does [0, 1] land under [[5, 2], [1, 7]]?

   <details><summary>Working</summary>

   None of the first column and one of the second: [2, 7].

   </details>

2. A matrix sends [1, 0] to [2, 2], and [0, 1] to [−1, 3]. Where does it send [3, 2]?

   <details><summary>Working</summary>

   3 × [2, 2] + 2 × [−1, 3] = [6, 6] + [−2, 6] = [4, 12].

   </details>

3. Which matrix sends [1, 0] to [4, 0], and [0, 1] to [1, 5]? *[[4, 1], [0, 5]] / [[4, 0], [1, 5]]*

   <details><summary>Working</summary>

   [4, 0] has to be the first column, and [1, 5] the second. Written row by row, that is
   [[4, 1], [0, 5]].

   </details>

4. A matrix has the shape (5, 3). How many basis vectors go in, and how many numbers does each
   landing place have?

   <details><summary>Working</summary>

   Three columns, so three basis vectors. Each column has five numbers.

   </details>

## Part 3: what linear means

### Two rules

A baker sells loaves for 4 euros. Buy 2 today and 3 tomorrow, and you pay 8 + 12 = 20. Buy all 5
today, and you pay 20 as well. It makes no difference when you add.

Now have them delivered, for 5 euros each time. Two orders cost (8 + 5) + (12 + 5) = 30. One order
costs 20 + 5 = 25. Now it makes a difference, because the 5 is paid once for each order.

> **Definition**
>
> A function *f* is **linear** if it keeps these two rules, for all vectors *a* and *b* and every
> number *s*:
>
> ```math
> f(a + b) = f(a) + f(b)
> ```
>
> ```math
> f(s a) = s f(a)
> ```
>
> In words: adding first is the same as adding after, and scaling first is the same as scaling after.

The price of the loaves is linear. The price with delivery is not. You can also see it from the
second rule, with *s* = 0. It says $`f(0) = 0`$: **a linear function leaves the origin where it
is**. Order nothing with delivery, and you would still pay 5.

> **Definition**
>
> A linear function with a fixed shift added is **affine**: $`g(v) = M v + c`$.

> **Common mistake: “its graph is a straight line, so it is linear”**
>
> At school, *y* = 4*x* + 5 is called a linear function. In this part of maths it is affine, because
> of the 5. Lesson 1.0 fitted such lines. Many books and libraries say “linear” for both, so look for
> the shift.

Four functions, tried with *a* = [2, 1] and *b* = [−1, 2], so *a* + *b* = [1, 3]:

| The function | Add first: *f*(*a* + *b*) | Add after: *f*(*a*) + *f*(*b*) | |
|---|---|---|---|
| swap the two numbers | [3, 1] | [1, 2] + [2, −1] = [3, 1] | the same, and it always is |
| double the first number | [2, 3] | [4, 1] + [−2, 2] = [2, 3] | the same, and it always is |
| add [1, 2] | [2, 5] | [3, 3] + [0, 4] = [3, 7] | different: the shift came in twice |
| drop the minus | [1, 3] | [2, 1] + [1, 2] = [3, 3] | different |

**One failure proves that a function is not linear. One success does not prove that it is.** “Drop
the minus” breaks the first rule when a place has one number above zero and one below, such as the 2
and the −1. On every other pair it keeps that rule. So a program that tries some vectors can show
that a function is *not* linear. It can never show for certain that it is. Exercise 4 is such a
program.

**And it takes both rules.** The **median** of three numbers is the one in the middle when you sort
them. Double all three, and the median doubles. That works for every *s*, so the second rule holds.
But [1, 2, 9] has the median 2, [9, 2, 1] has the median 2, and their sum [10, 4, 10] has the
median 10. The median is not linear, and only the first rule shows it.

### Linear functions and matrices are the same thing

Every matrix keeps the two rules. In a mixture of columns, twice as much of everything gives twice
the result, and two mixtures add up column by column.

The other direction is the surprising one. Take any linear function at all, even one that was never
written as a matrix:

<details><summary>The proof: every linear function is a matrix</summary>

Take *v* = [4, 5]. It is 4 × $`e_1`$ + 5 × $`e_2`$. By the first rule, you may take *f* of each of
the two parts and then add. By the second rule, the 4 and the 5 can come out to the front:

```math
f(v) = 4 f(e_1) + 5 f(e_2)
```

That is 4 of one fixed vector and 5 of another: a mixture of two columns. So put $`f(e_1)`$ and
$`f(e_2)`$ side by side as the columns of a matrix, and that matrix does everything that *f* does.
Nothing depended on the 4, the 5, or on there being two of them.

</details>

**And that is why the grid stays a grid.** Walk along one of its lines: [0, 1], [1, 1], [2, 1]. Each
step adds [1, 0]. Afterwards, each step adds whatever [1, 0] became, and always the same. Equal
steps in one direction make a straight line with equal gaps.

#### Functions as values, in Python

Exercise 4 is given a function, and has to try it out. In Python a function can be handed over like
a number. Leave out the round brackets, because those would call it. And `lambda` writes a small
function without giving it a name first:

```python
def price(loaves):
    return 4 * loaves

def for_two(f):           # f is a function
    return f(2)

for_two(price)                        # 8
for_two(lambda loaves: 4 * loaves + 5)   # 13
```

Read `lambda loaves: 4 * loaves + 5` as “the function that takes `loaves` and gives back `4 *
loaves + 5`”.

#### Vectors to try it with

Random numbers are good for trying things out, because nobody chose them to be easy. NumPy has a
generator for them. The 0 is the **seed**: with the same seed you get the same numbers on every run.
And `np.allclose` compares two arrays with a little room for rounding, and gives one answer for all
the places:

```python
rng = np.random.default_rng(0)

rng.normal(size=3)      # array([ 0.12573022, -0.13210486,  0.64042265])
rng.normal()            # 0.10490011715303971

np.allclose([0.1 + 0.2, 7], [0.3, 7])      # True
```

How much room? If you say nothing, about one part in a hundred thousand of the number. You can also
set it yourself: `atol` is a fixed amount, and `rtol` is a share of the number. Here 7.001 is meant
to be 7, and a thousandth is close enough:

```python
np.allclose([7.001], [7])                       # False
np.allclose([7.001], [7], rtol=0, atol=0.01)    # True
```

Choose the number *s* with care. *s* = 0 finds a shift, as you saw with the delivery. But it finds
little else: the function that squares every number passes it, and passes *s* = 1 as well. Try
*s* = 2 with the number 3. Scaling first gives 6 × 6 = 36, and scaling after gives 2 × 9 = 18.

**Practice**

1. Which of these is linear, in the sense of this lesson? *f(x) = 3x / f(x) = 3x + 1 / f(x) = x × x*

   <details><summary>Working</summary>

   3 × (*a* + *b*) = 3*a* + 3*b*, and 3 × *sa* = *s* × 3*a*. Both rules hold.

   </details>

2. *f* is linear. *f*(*a*) = [1, 4], and *f*(*b*) = [2, −1]. What is *f*(2*a* + *b*)?

   <details><summary>Working</summary>

   2 × [1, 4] + [2, −1] = [2, 8] + [2, −1] = [4, 7]. You do not need to know *a*, *b* or the matrix.

   </details>

3. $`g(v) = M v + [3, 1]`$, and you do not know *M*. Where does *g* send [0, 0]?

   <details><summary>Working</summary>

   Any matrix sends [0, 0] to [0, 0]. Then [3, 1] is added. So sending in zero shows you the shift on
   its own.

   </details>

## Part 4: building a matrix

### Decide where two arrows go

Read the sentence from Part 2 backwards, and it builds matrices for you. Decide where [1, 0] and
[0, 1] should go, and write those places down as the columns.

| You want | [1, 0] goes to | [0, 1] goes to | So the matrix is |
|---|---|---|---|
| **Stretch**: twice as wide, three times as high | [2, 0] | [0, 3] | [[2, 0], [0, 3]] |
| **Mirror**: swap left and right | [−1, 0] | [0, 1] | [[−1, 0], [0, 1]] |
| **Lean**, also called a **shear**: the floor stays, and the top slides to the right | [1, 0] | [1, 1] | [[1, 1], [0, 1]] |
| **Flatten**: drop everything onto the floor | [1, 0] | [0, 0] | [[1, 0], [0, 0]] |

Check one with a point you can see. Lean [0, 2], which stands straight up:
0 × [1, 0] + 2 × [1, 1] = [2, 2]. It slid to the right by as much as it is high.

**In three dimensions** there are three arrows, and so three columns. A matrix with the shape (3,
2), like the recipes, takes a flat sheet in, and it comes out standing in space.

Take the matrix with the columns [1, 0, 1] and [0, 1, 2]. It sends [2, 3] to 2 × [1, 0, 1] + 3 × [0, 1, 2] =
[2, 3, 8]. Every point of the flat sheet gets a height, and the sheet stands at a slant.

### Turning by an angle

A turn, or **rotation**, is built in the same way, so you need to know where the two arrows land.
Take [1, 0] first. It is 1 long, and it stays 1 long. So it walks along a circle with radius 1
around the origin. By convention it goes up first, against the hands of a clock. That direction is
called **counter-clockwise**.

> **Definition**
>
> Turn [1, 0] counter-clockwise by an angle *θ*. The place where it lands is
>
> ```math
> [\cos(θ), \sin(θ)]
> ```
>
> The **cosine** is how far across it is, and the **sine** is how far up. This is not a formula to
> remember. They are names for the two numbers of that point.

| Angle | Across: cos *θ* | Up: sin *θ* | [1, 0] is now at |
|---|---|---|---|
| 0° | 1 | 0 | [1, 0] |
| 45° | 0.71 | 0.71 | [0.71, 0.71] |
| 90° | 0 | 1 | [0, 1] |
| 180° | −1 | 0 | [−1, 0] |
| 270° | 0 | −1 | [0, −1] |

**This is the cosine from lesson 1.1.** There it compared the directions of two vectors. The dot
product of [1, 0] with [cos θ, sin θ] is cos θ, and both are 1 long.

That gives you the first column of every rotation. For the second one, think about [0, 1]. It starts
a quarter of a turn further along the same circle. Everything turns by the same angle, so it is
still a quarter of a turn ahead when it stops. Where is that? Draw it for 90° first, where every
number is 0, 1 or −1, and then for any angle. That is exercise 5.

In NumPy, `np.cos` and `np.sin` want radians, as in lesson 1.2. `np.radians` turns degrees into
radians, so `np.radians(180)` gives 3.141592653589793. Forget to convert, and `np.cos(60)` gives
−0.95 where you expected 0.5. And do not expect a clean 0. A right angle is π ÷ 2 radians, and π is
rounded:

```python
np.cos(np.pi / 2)      # 6.123233995736766e-17
```

That is 0.00000000000000006. So a quarter turn with such a number in it is right, even if it does
not look right on the screen.

**Practice**

1. Build a matrix that makes everything four times as wide and half as high. Write its four numbers
   row by row.

   <details><summary>Working</summary>

   [1, 0] goes to [4, 0], and [0, 1] goes to [0, 0.5]. As columns, that is [[4, 0], [0, 0.5]].

   </details>

2. Turn [1, 0] counter-clockwise by 60°. Where does it land? Use a calculator that is set to
   degrees. Two decimals are enough.

   <details><summary>Working</summary>

   [cos 60°, sin 60°] = [0.5, 0.866].

   </details>

3. Turn [0, 1] counter-clockwise by 90°. Where does it land? Draw it.

   <details><summary>Working</summary>

   It points straight up. A quarter of a turn to the left, and it points straight to the left: [−1, 0].

   </details>

4. The vector [3, 4] is turned by 25°. How long is it afterwards?

   <details><summary>Working</summary>

   It was √(9 + 16) = 5 long, and a turn changes no length. The angle does not matter.

   </details>

## Part 5: many vectors, and many moves

### A whole table at once

So far a matrix moved one vector, written as `M @ v`. Your data is a table with one vector in each
row. You want all of them moved, with one operation. And here two habits meet:

- In maths, a vector stands up as a column, and the matrix is on its left.
- In data, a vector lies down as a row, because a row is one example.

Neither is wrong, and neither will change. So write down the shapes, and let them tell you what to
do:

|  | Shape | With the recipes, and ten orders |
|---|---|---|
| You have: the data *X* | (n, d_in) | (10, 2) |
| You have: the matrix *M* | (d_out, d_in) | (3, 2) |
| You want: one moved row for each row | (n, d_out) | (10, 3) |

`@` needs the two inner numbers to be equal, and here they are not: 2 and 3, or 2 and 10. But you
know an operation from lesson 1.3 that changes a shape without changing what belongs together. Write
down the products it allows: each of the two as it is or transposed, in both orders. With these
numbers, exactly one of them has the shape (10, 3). That is exercise 2.

> **Common mistake: trying until it runs**
>
> With other numbers, more than one of them runs, and even the shape is right. It happens when *M* is
> square. It also happens when the number of rows of data equals one of the two numbers in the shape
> of *M*, such as two or three orders with this matrix. The numbers are right in only one. It is the
> `keepdims` bug again: a wrong answer and no message. So test with three different sizes, such as
> four orders, and with one row that you have worked out by hand.

### One move after another

Turn a picture by a quarter, and then mirror it. Each step is linear. Is the whole thing linear,
too? Yes: if adding first makes no difference to the first step, and none to the second, it makes
none to both together. And every linear function is a matrix. So there is **one matrix that does
both**. Doing one function after another is called **composition**, and that matrix is the
composition of the two moves.

> **Example**
>
> Follow the two arrows through both steps, first the lean from Part 4, and then the stretch:
>
> | Start | After the lean | After the stretch |
> |---|---|---|
> | [1, 0] | [1, 0] | [2, 0] |
> | [0, 1] | [1, 1] | [2, 3] |
>
> The landing places are the columns, so the single matrix is [[2, 2], [0, 3]].

**The order usually matters.** Take the point [2, 1]. A quarter turn sends it to [−1, 2], and a
mirror then sends that to [1, 2]. In the other order, the mirror sends it to [−2, 1], and the turn
then sends that to [−1, −2].

Here are the two arrows, in both orders:

| | [1, 0] ends at | [0, 1] ends at |
|---|---|---|
| quarter turn, then mirror | [0, 1] | [1, 0] |
| mirror, then quarter turn | [0, −1] | [−1, 0] |
| stretch across by 2, then mirror | [−2, 0] | [0, 1] |
| mirror, then stretch across by 2 | [−2, 0] | [0, 1] |

For the last two moves the order makes no difference. So a single example where it works proves nothing.

You do not have to follow arrows each time. The landing places after the first move are vectors, and
the second move takes each of them further. So you need every column of one matrix moved by the
other. A matrix product does that, all the columns at once. The single matrix is the product of the
two, and a product can be written in two orders. Which one is right? Use the shapes again. Say the
first move takes `d_in` numbers to `k` numbers, and the second takes those `k` to `d_out`. Then
their shapes are `(k, d_in)` and `(d_out, k)`. Only one order puts the two `k`s beside each other.
That is exercise 6, and you can check your answer against the example above.

Adding and multiplying numbers never cared about the order: 3 × 5 is 5 × 3. For most matrices it
makes a difference.

**Practice**

1. A table has the shape (200, 4), and a matrix has the shape (6, 4). You move every row. What is
   the shape of the result?

   <details><summary>Working</summary>

   The matrix takes 4 numbers and gives back 6. There are 200 rows before and after: (200, 6).

   </details>

2. First make everything twice as wide, and then make a quarter turn counter-clockwise. Where does
   [1, 0] end?

   <details><summary>Working</summary>

   [1, 0] becomes [2, 0]. A quarter turn sends that straight up: [0, 2].

   </details>

3. First mirror left and right, and then lean, with the matrices from Part 4. Which single matrix
   does both? Write it row by row.

   <details><summary>Working</summary>

   [1, 0] goes to [−1, 0] and stays there. [0, 1] stays, and then goes to [1, 1]. Those are the columns
   of [[−1, 1], [0, 1]].

   </details>

## Part 6: in a neural network

### A layer

> **Definition**
>
> A **layer** of a neural network takes a vector *x*, multiplies it by a matrix *W*, and adds a vector
> *b*:
>
> ```math
> W x + b
> ```
>
> The numbers in *W* are the **weights**, and *b* is the **bias**. Training chooses all of them.
> Together they are the **parameters** of the layer.

> **Example**
>
> With *W* = [[1, 2], [0, −1], [3, 1]], *b* = [1, 0, −2] and *x* = [2, 1]:
>
> 2 × [1, 0, 3] + 1 × [2, −1, 1] = [4, −1, 7], and then [4, −1, 7] + [1, 0, −2] = **[5, −1, 5]**.

Here the rows are useful, too. Each row of *W* has a dot product with *x*, and then one number is
added. That is the artificial neuron from lesson 1.1, without the small rule at its end. So this
layer is three of them, and all three see the same *x*. Because of the bias, a layer is affine and
not linear.

### A stack of layers

The next layer takes what the last one gave. So a network is a chain of shapes. Here 64 examples
with 10 numbers each go through two layers:

|  | W | b | Parameters | The table afterwards |
|---|---|---|---|---|
| The data |  |  |  | (64, 10) |
| Layer 1 | (32, 10) | (32,) | 320 + 32 = 352 | (64, 32) |
| Layer 2 | (3, 32) | (3,) | 96 + 3 = 99 | (64, 3) |

The 64 is in none of the parameters. The same layers work for one example or for a million. And *b*
is a run of numbers, one for each place, so broadcasting adds it to every row. Sending the data
through all the layers, from the first to the last, is called the **forward pass**, and exercise 7
is that.

### Why something has to stand between the layers

Take two layers of the smallest kind, with one number in and one number out. The first is 2*x* + 1,
and the second takes that, multiplies it by 3 and subtracts 4:

```math
3 \times (2x + 1) - 4 = 6x - 1
```

Two layers, and the result is one layer. The same happens with matrices of any size. Each step is a
matrix and a shift, so all of them together are one matrix and one shift. A hundred layers in a row
can do no more than one.

Now put a small step between the two: if the number is below zero, make it zero. That is the rule at
the end of the neuron in lesson 1.1.

| *x* | −2 | −1 | 0 | 1 | 2 |
|---|---|---|---|---|---|
| After layer 1 | −3 | −1 | 1 | 3 | 5 |
| After layer 2 | −13 | −7 | −1 | 5 | 11 |
| After layer 1, and with everything below zero cut off | 0 | 0 | 1 | 3 | 5 |
| **After layer 2, with the cut between** | **−4** | **−4** | **−1** | **5** | **11** |

No single straight line can do that. With the cut, the line stays level at −4, and then it bends and
climbs. With many such bends, a network can follow a curve. A step like this between the layers is
called an **activation function**. This one is **ReLU**, and it is a common one. `stretch.py` tries
another, `tanh`, on a real stack. It squeezes every number into the range from −1 to 1, and it bends
things, too.

**Practice**

1. A layer takes 5 numbers and gives back 8. How many parameters does it have, with the bias?

   <details><summary>Working</summary>

   *W* has the shape (8, 5), so 40 weights. And there are 8 biases: 40 + 8 = 48.

   </details>

2. *W* = [[1, 0], [2, 1]], *b* = [0, 3], and *x* = [4, 1]. What does the layer give?

   <details><summary>Working</summary>

   4 × [1, 2] + 1 × [0, 1] = [4, 9]. Add [0, 3], and it is [4, 12].

   </details>

3. One layer gives 5*x*. The next one takes that, doubles it and adds 3. Together they are one
   layer. What is its weight, and what is its bias?

   <details><summary>Working</summary>

   2 × 5*x* + 3 = 10*x* + 3.

   </details>

4. Three layers take 6 numbers to 20, then 20 to 20, and then 20 to 1. Nothing stands between them.
   What is the shape of the single *W* that could replace them?

   <details><summary>Working</summary>

   6 numbers go in, and 1 comes out: (1, 6).

   </details>

## Part 7: summary

### What to keep

| Idea | In one line | With numbers |
|---|---|---|
| ***M* times *v*** | a mixture of the columns | [[1, 2], [3, 0]] with [2, 5] gives [12, 6] |
| **The columns** | where the basis vectors land | [1, 0] lands at [1, 3] |
| **The shape** | how many come out, how many go in | (3, 2): 2 in, 3 out |
| **Linear** | adding and scaling can come before or after, and zero stays | 4x is, 4x + 5 is not |
| **Two moves** | are one matrix, and the order usually matters | lean, then stretch: [[2, 2], [0, 3]] |
| **A layer** | a matrix and a shift | 5 in, 8 out: 48 parameters |

### The notation

| Sign | Read it as |
|---|---|
| $`M v`$ | the matrix *M* applied to *v*, `M @ v` in NumPy |
| $`e_1, e_2`$ | the basis vectors [1, 0] and [0, 1] |
| $`f(v)`$ | “*f* of *v*”, what the function *f* gives back for *v* |
| $`\cos(θ), \sin(θ)`$ | how far across and how far up [1, 0] is after turning by *θ* |
| $`W x + b`$ | one layer: weights, input and bias |

### Mixed practice

These come in no particular order.

**Practice**

1. A matrix sends [1, 0] to [0, 1, 0], and [0, 1] to [2, 0, 0]. Where does it send [3, 5]?

   <details><summary>Working</summary>

   3 × [0, 1, 0] + 5 × [2, 0, 0] = [0, 3, 0] + [10, 0, 0] = [10, 3, 0].

   </details>

2. A function sends [0, 0] to [0, 2]. Can it be a matrix? *Yes, if the other points fit / No*

   <details><summary>Working</summary>

   A matrix sends [0, 0] to [0, 0]. This function has a shift in it, so it is affine at best.

   </details>

3. You make a picture twice as wide, and then three times as wide. A single matrix does both. How
   many times as wide is the picture at the end?

   <details><summary>Working</summary>

   2 × 3 = 6.

   </details>

4. A matrix sends [1, 0] to [2, 4], and [0, 1] to [1, 2]. What happens to all the other points?
   *They all land on one line / They are all turned / They all move further out, and nothing else*

   <details><summary>Working</summary>

   [2, 4] is twice [1, 2]. Both arrows lie on one line, so every mixture of them does, too. Different
   points land on the same place.

   </details>

### Now write it

Seven functions in [exercises.py](exercises.py). Each one says what goes in and what has to come out.

| # | Function | What it is |
|---|---|---|
| 1 | `combine_columns` | a matrix times a vector, as a mixture of columns |
| 2 | `transform` | one move for every row of a table |
| 3 | `basis_images` | where the basis vectors land |
| 4 | `is_linear` | the two rules, tried out |
| 5 | `rotation` | a turn, built from two arrows |
| 6 | `compose` | one matrix for two moves |
| 7 | `forward` | a stack of layers |

Run `progress 1.4` until all seven pass. Then run the file itself, and watch a
square being moved around:

```bash
python lessons/01-foundations/04-transformations/exercises.py
```

[stretch.py](stretch.py) is optional, and it is not scored.

### Check yourself

You have finished this lesson when you can answer these without looking anything up. Write the answers
in [notes.md](notes.md), in your own words.

- `M` is `(3, 2)`. How many components does its input have, and its output? Which of those two
  numbers is the row count?
- Where in a matrix do you look to find where `[0, 1]` lands? State it as a rule, not as an answer
  about one matrix.
- Your data `X` is `(100, 3)` and `M` is `(5, 3)`. Write the expression that moves every row, and
  say what shape comes out. What goes wrong in the other order?
- State the two rules that make a function linear. Which of them does `f(v) = M @ v + c` break, and
  what happens to the origin under it?
- Why is a neural network layer affine rather than linear?
- Without computing anything: does a rotation change the length of a vector? Answer from the picture
  rather than the arithmetic.
- Give two transformations you can picture where the other order gives a different answer, and say
  where one specific point ends up in each case.
- Ten layers with nothing between them are equivalent to how many layers? Say why in one sentence,
  using the word "composition".
- What does `tanh` between the layers change about that answer?

### A question for next time

If you know where a point landed, can you find out where it started? For a turn, yes: turn it back. For
a matrix that puts the whole plane on one line, no. What makes the difference is the subject of the next
lesson.
