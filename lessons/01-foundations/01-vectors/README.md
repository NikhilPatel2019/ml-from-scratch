# 1.1 — Vectors and the dot product

**Phase 1 · Foundations** · school maths and a little Python · [exercises](exercises.py) · [what to watch](watch.md) · [your notes](notes.md)

This is the same lesson as the
[page on the site](https://nikhilpatel2019.github.io/ml-from-scratch/#1.1), without the pictures you can
move. On the site, the practice questions also tell you whether your answer is right.

---

## Part 1: vectors

### What is a vector?

> **Definition**
>
> A **vector** is an ordered list of numbers. The numbers are its **components**, and how many there
> are is its **dimension**.
>
> ```math
> a = (a_1, a_2, \dots, a_n) \in \mathbb{R}^n
> ```
>
> Read it as “*a* is a list of *n* real numbers”. A real number is any number on the number line,
> such as 2, −1 or 0.45. $`\mathbb{R}^n`$, said “R n”, is the set of all lists of *n* of them. The
> component at place *i* is written $`a_i`$.

> **Example**
>
> Count two words in a news article. “Match” appears 4 times and “vote” appears 3 times, so the
> article becomes the vector *a* = [4, 3]. Here $`a_1`$ is 4, $`a_2`$ is 3, the dimension is 2, and
> *a* is in $`\mathbb{R}^2`$.
>
> Describing a text by counting its words is a real method, called a **bag of words**. In practice
> it counts thousands of different words instead of two.

Anything you can describe with the same number of numbers every time can be stored as a vector.
Each place is then called a **feature**.

| The thing | Its components | Dimension |
|---|---|---|
| A house | square metres, bedrooms, age in years | 3 |
| The small picture below | one number for each square, row after row | 6 × 6 = 36 |
| A colour photo, 224 pixels wide and high | red, green and blue for every pixel | 224 × 224 × 3 = 150,528 |
| A text, inside a language model | numbers with no names, which a computer worked out from examples. This is called an **embedding**. | often several hundred to a few thousand |

```
. # # # # .
. . . . # .        0 1 1 1 1 0
. . . # . .        0 0 0 0 1 0
. . # . . .   ->   0 0 0 1 0 0   ->   [0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 0, ...]
. # . . . .        0 0 1 0 0 0
. # . . . .        and so on
```

> **Common mistake: mixing up the order**
>
> [4, 3] and [3, 4] are different vectors. Nothing in the numbers says what each place means. If
> one program stores (match, vote) and another stores (vote, match), a computer will compare them
> anyway. The answer is wrong, and there is no error.

**Practice**

1. What is the dimension of [7, 0, −2, 7]?

   <details><summary>Working</summary>

   There are four places, so the dimension is 4.

   </details>

2. *x* = [5, −1, 8]. What is $`x_2`$?

   <details><summary>Working</summary>

   Place 1 holds 5, and place 2 holds −1.

   </details>

3. A grey picture is 28 pixels wide and 28 pixels high, with one number for each pixel. What is
   its dimension as a vector?

   <details><summary>Working</summary>

   28 × 28 = 784. The best-known practice data in machine learning, a set of handwritten digits
   called MNIST, has exactly this shape.

   </details>

### Vectors as arrows

With two components, read the first as “across” and the second as “up”. The vector is then an
arrow from the middle of the page to that point. [4, 3] goes 4 across and 3 up. [−1, 2] goes 1 to
the left and 2 up.

An arrow has a **length** and a **direction**, and most of this lesson is about measuring those
two. With three components the arrow points out into the room. With four nobody can draw it. The
arithmetic stays the same, so nearly everything you learn from pictures in two dimensions is still
true in 700. Part 4 has the one exception.

### Adding and scaling

> **Definition**
>
> Two vectors of the same dimension are **added** place by place. A vector is **scaled** by a number
> *k* by multiplying every place by *k*. That single number is called a **scalar**.
>
> ```math
> a + b = (a_1 + b_1, \dots, a_n + b_n)
> ```
>
> ```math
> k a = (k a_1, \dots, k a_n)
> ```

> **Example**
>
> - [4, 3] + [1, −2] = [4 + 1, 3 − 2] = [5, 1]. As arrows, the second starts at the tip of the
>   first.
> - 3 × [4, 3] = [12, 9]. The same direction, 3 times as long.
> - −1 × [4, 3] = [−4, −3]. The same length, turned to point the other way.

Doing both, as in 2*a* + *b*, gives a **linear combination** of *a* and *b*. You will meet that
phrase in almost every lesson from here on.

**Practice**

1. [2, 5] + [−3, 1] = ?

   <details><summary>Working</summary>

   2 − 3 = −1, and 5 + 1 = 6. The answer is [−1, 6].

   </details>

2. 2 × [1, −4] + [3, 3] = ?

   <details><summary>Working</summary>

   Scale first: [2, −8]. Then add: [2 + 3, −8 + 3] = [5, −5].

   </details>

3. Which number *k* turns [6, −2] into [−3, 1]?

   <details><summary>Working</summary>

   6 × *k* = −3, so *k* = −3 ÷ 6 = −0.5. Check it in the other place: −2 × −0.5 = 1.

   </details>

---

## Part 2: the dot product

### What is the dot product?

> **Definition**
>
> The **dot product** of two vectors of the same dimension is the sum of their products, place by
> place. Two vectors go in, and one number comes out.
>
> ```math
> a \cdot b = a_1 b_1 + a_2 b_2 + \dots + a_n b_n
> ```
>
> Two letters side by side are multiplied. The short way to write the same thing uses Σ, a Greek S,
> for “sum”:
>
> ```math
> a \cdot b = \sum_{i=1}^{n} a_i b_i
> ```
>
> Read it as: let *i* be 1, then 2, and so on up to *n*, and add up what follows.

> **Example**
>
> *a* = [4, 3] and *b* = [5, −2].
>
> 1. Place 1: 4 × 5 = 20.
> 2. Place 2: 3 × −2 = −6.
> 3. Add them up: 20 − 6 = 14. So *a* · *b* = 14.

```
a = [4, 3]
b = [5, -2]

a · b  =  (4 × 5) + (3 × -2)
       =    20    +    -6
       =  14
```

**When it does not exist.** If one vector has three places and the other has two, the third number
has nothing to be multiplied by. The dot product is then undefined. It is not zero, and a good
program raises an error.

**What it costs.** For *n* places there are *n* multiplications and *n* − 1 additions. Twice the
places is twice the work. Programmers write that as *O*(*n*), and say the cost is linear in *n*.

> **Common mistake: stopping before the sum**
>
> For the example above, [20, −6] is not the dot product. Multiplying place by place and stopping
> there gives another vector, called the **elementwise product**. It has its own uses. The dot
> product is always a single number.

**Practice**

1. [2, 3] · [4, 1] = ?

   <details><summary>Working</summary>

   2 × 4 = 8, and 3 × 1 = 3. Together, 11.

   </details>

2. Find the mistake. Somebody works out [1, −2, 4] · [3, 2, 0] like this: 3 + 4 + 0 = 7. One of
   the three products is wrong. What should the answer be?

   <details><summary>Working</summary>

   −2 × 2 is −4, not 4. So the total is 3 − 4 + 0 = −1.

   </details>

3. [3, −1, 2] · [2, 5, *x*] = 7. What is *x*?

   <details><summary>Working</summary>

   The first two places give 6 − 5 = 1. The third has to add 6, and it is 2 × *x*, so *x* = 3.

   </details>

4. How many **additions** does the dot product of two vectors with 768 places need?

   <details><summary>Working</summary>

   There are 768 products to add up, with a plus sign between each pair of neighbours: 767.

   </details>

### Three rules

These hold for every vector of every dimension. The numbers use *a* = [4, 3], *b* = [5, −2] and
*c* = [1, 1].

| Rule | Why it is true | Check it |
|---|---|---|
| $`a \cdot b = b \cdot a`$ | at every place, 4 × 5 is the same as 5 × 4 | 14 = 14 |
| $`(k a) \cdot b = k (a \cdot b)`$ | every product contains the same *k*, so it can be taken out of the sum | [8, 6] · [5, −2] = 28 = 2 × 14 |
| $`(a + c) \cdot b = a \cdot b + c \cdot b`$ | at every place, (4 + 1) × 5 is 4 × 5 + 1 × 5 | [5, 4] · [5, −2] = 17 = 14 + 3 |

The second and third together are called **linearity**: combining first and multiplying later
gives the same answer as multiplying first and combining later. Lesson 1.4 builds matrices on it.

There is no rule for *a* · *b* · *c*, because it has no meaning. *a* · *b* is a number, and a
number has no dot product with a vector.

### What the sign tells you

| Dot product | Angle between the arrows | What it means |
|---|---|---|
| above 0 | less than 90° | they point roughly the same way |
| exactly 0 | 90° | they are at a right angle, called **perpendicular** or **orthogonal** |
| below 0 | more than 90° | they point roughly opposite ways |

You can see part of the reason in the products. When two components have the same sign, their
product is above zero. When the signs differ, it is below zero. The dot product adds up those
agreements and disagreements, and bigger components count for more. The link with the angle is
exact, and Part 4 proves it.

Orthogonal does not mean opposite. Opposite arrows give the lowest dot product that their lengths
allow. Orthogonal arrows give zero: knowing one direction tells you nothing about the other.

**Practice**

1. Without drawing them: what is the angle between [5, 2] and [−1, 3]? *Less than 90° / Exactly
   90° / More than 90°*

   <details><summary>Working</summary>

   5 × −1 + 2 × 3 = −5 + 6 = 1. That is above zero, so the angle is less than 90°, although only
   by a little.

   </details>

2. For which *x* are [3, *x*] and [4, −6] orthogonal?

   <details><summary>Working</summary>

   The dot product is 12 − 6*x*, and it has to be 0. So 6*x* = 12, and *x* = 2.

   </details>

3. *a* · *b* = 0. What do you know about *a* and *b*? *They are opposite / They are at a right
   angle, or one is all zeros / They are the same vector*

   <details><summary>Working</summary>

   A right angle gives zero. So does a vector of zeros, which has no direction at all. The second
   case is easy to forget, and it causes trouble in the next part.

   </details>

---

## Part 3: length and direction

### The length of a vector

> **Definition**
>
> The **length** of a vector is the square root of the sum of its squared components. It is written
> with upright bars. Books also call it the **magnitude**, the **norm**, or the L2 norm.
>
> ```math
> \lvert a\rvert = \sqrt{a_1^2 + a_2^2 + \dots + a_n^2}
> ```

> **Example**
>
> *a* = [4, 3].
>
> 1. Square each component: 16 and 9.
> 2. Add them up: 25.
> 3. Take the square root, the number that times itself gives 25: |*a*| = 5.

**Why it works in two dimensions.** The arrow and its two components make a triangle with a right
angle, and the arrow is the long side. The theorem of **Pythagoras** says that the squares on the
two short sides fill the square on the long one:

Build a square on each of the two short sides. The side of 3 makes a square of 9 tiles, and the
side of 4 makes a square of 16. Lay all 25 tiles along the arrow, and they fill one square, 5 tiles
wide. So the arrow is 5 long.

**Why it works in more.** Take [1, 2, 2]: 1 across, 2 forward and 2 up. On the floor, the arrow
covers a diagonal of $`\sqrt{1^2 + 2^2} = \sqrt{5}`$. That diagonal and the height make a second
right angle, so use Pythagoras again:

```math
\sqrt{(\sqrt{5})^2 + 2^2} = \sqrt{5 + 4} = \sqrt{9} = 3
```

Squaring undoes the inner root. So each new dimension adds one more square under the same root,
however many there are.

Length has three rules of its own. Here *a* = [4, 3] and *b* = [3, 4], and both are 5 long.

| Rule | Why it is true | Check it |
|---|---|---|
| Only a vector of zeros has length 0 | squares are never negative, so they cannot cancel out | [2, −2] is √8 long |
| $`\lvert k a\rvert = \lvert k\rvert \, \lvert a\rvert`$ | every square contains *k*², and its root is *k* without its sign | −2 × [4, 3] is √(64 + 36) = 10 long |
| $`\lvert a + b\rvert \le \lvert a\rvert + \lvert b\rvert`$ | going by way of another point is never shorter | [7, 7] is 9.90 long, and 5 + 5 = 10 |

The last one is called the **triangle inequality**.

> **Common mistake: two meanings of “length”**
>
> In Python, `len([4, 3])` is 2, because the list has two places. That is the dimension. The
> length of the arrow is 5. The exercises say “magnitude” for the second one, so that nobody mixes
> them up.

**Practice**

1. How long is [5, 12]?

   <details><summary>Working</summary>

   25 + 144 = 169, and 13 × 13 = 169.

   </details>

2. How long is [2, −3, 6]?

   <details><summary>Working</summary>

   4 + 9 + 36 = 49, and √49 = 7.

   </details>

3. What is [4, 3] · [4, 3], the dot product of a vector with itself?

   <details><summary>Working</summary>

   16 + 9 = 25. You have seen that 25 before, in the example at the top of this section. Remember
   where, because it will be useful.

   </details>

### Unit vectors and normalising

> **Definition**
>
> A **unit vector** is a vector of length 1. To **normalise** a vector is to divide every component
> by its length. The direction stays, and the length becomes 1. The result is written with a hat,
> $`\hat{a}`$, said “*a* hat”.

> **Example**
>
> *a* = [4, 3].
>
> 1. Its length is 5.
> 2. Divide both components by 5: $`\hat{a}`$ = [0.8, 0.6].
> 3. Check: 0.64 + 0.36 = 1, and √1 = 1.

<details>
<summary>The proof: why the result is always 1 long</summary>

Dividing by the length is scaling, with *k* equal to 1 divided by the length. The second rule for
lengths says that scaling by *k* multiplies the length by *k*. So the new length is the old length
divided by itself, which is 1. And *k* is above zero, so the arrow never turns round.

</details>

> **Common mistake: normalising a vector of zeros**
>
> [0, 0] has length 0 and no direction, and dividing by 0 has no answer. Plain Python stops with
> an error. NumPy, the library for working with vectors, prints a warning and carries on with
> `nan`, which means “not a number”.
>
> Any sum with a `nan` in it is `nan`. Ask whether it is bigger than another number, or smaller,
> and the answer is always no. So one empty text can spoil a whole ranking, a long way from where
> the mistake was made. Check for zero first, and raise an error.

**Practice**

1. Normalise [6, 8].

   <details><summary>Working</summary>

   36 + 64 = 100, so the length is 10. The answer is [0.6, 0.8].

   </details>

2. Find the mistake. Somebody normalises [1, 2, 2] by dividing by 1 + 2 + 2, and gets [0.2, 0.4,
   0.4]. What should the **first** component be?

   <details><summary>Working</summary>

   The length is √(1 + 4 + 4) = 3, so the first component is 1 ÷ 3 ≈ 0.33. Check theirs: [0.2,
   0.4, 0.4] is √0.36 = 0.6 long, not 1.

   </details>

3. You normalise [300, 400] and [3, 4]. Which result is longer? *[300, 400] / [3, 4] / They give
   the same result*

   <details><summary>Working</summary>

   Both become [0.6, 0.8]. Normalising throws the size away. That is the point of it, and also its
   cost: afterwards you cannot tell which vector was the big one.

   </details>

---

## Part 4: cosine similarity

### Comparing direction alone

Go back to the articles, counted by “match” and “vote”. You are reading *a* = [4, 3], and you want
something like it. There are three others. The first is the same text pasted twice, the second is
short and mixed, and the third is long and mostly about politics.

| Article | Counts | Dot product with [4, 3] |
|---|---|---|
| copy | [8, 6] | 32 + 18 = 50 |
| short | [3, 4] | 12 + 12 = 24 |
| long | [5, 12] | 20 + 36 = **56** |

The dot product puts the long political article first, ahead of a copy of the text itself. By the
second rule in Part 2, a vector that is twice as long gets twice the dot product. So the result
mixes how well two vectors line up with how long they are. To compare direction alone, take the
length out.

> **Definition**
>
> The **cosine similarity** of two vectors is the dot product after both have been normalised. It is
> always between −1 and 1. It is undefined if either vector is all zeros.
>
> ```math
> \cos\theta = \frac{a \cdot b}{\lvert a\rvert \, \lvert b\rvert}
> ```

**Why the formula says the same thing.** Normalising divides every $`a_i`$ by |*a*| and every
$`b_i`$ by |*b*|. So every product in the sum is divided by both lengths. A division that is the
same everywhere can be done once, at the end.

> **Example**
>
> *a* = [4, 3] and the long article, *b* = [5, 12].
>
> 1. The dot product: 4 × 5 + 3 × 12 = 56.
> 2. The two lengths: √25 = 5 and √169 = 13.
> 3. Multiply the lengths: 5 × 13 = 65.
> 4. Divide: 56 ÷ 65 ≈ 0.86.
>
> For the short article it is 24 ÷ (5 × 5) = 0.96. For the copy it is 50 ÷ (5 × 10) = 1, the highest
> score there is.

**Practice**

1. Finish this one. *a* · *b* = 30, |*a*| = 5 and |*b*| = 10. What is the cosine similarity?

   <details><summary>Working</summary>

   30 ÷ (5 × 10) = 30 ÷ 50 = 0.6.

   </details>

2. What is the cosine similarity of [3, 4] and [0, 2]?

   <details><summary>Working</summary>

   The dot product is 0 + 8 = 8. The lengths are 5 and 2, and 5 × 2 = 10. So it is 8 ÷ 10 = 0.8.

   </details>

3. The cosine similarity of *a* and *b* is 0.6. You make *a* ten times as long. What is it now?

   <details><summary>Working</summary>

   The top and the bottom both become ten times as big, so nothing changes: 0.6.

   </details>

### Why it is called a cosine

Make both arrows 1 long, lay one of them flat, and shine a light straight down on the other. The
shadow has a length, and it is below zero when it falls on the far side. That length is the dot
product of the two arrows.

The **cosine** of an angle is defined as exactly that: for an arrow 1 long, at an angle θ to the
ground, cos θ is how far it reaches along the ground. A shadow cannot be longer than the arrow
that throws it, so a cosine is never above 1 or below −1.

| With [4, 3] | The angle, θ | cos θ |
|---|---|---|
| [8, 6] | 0° | 1 |
| [3, 4] | about 16° | 0.96 |
| [5, 12] | about 31° | 0.86 |
| [−3, 4] | 90° | 0 |
| [−4, −3] | 180° | −1 |

Multiply both sides of the definition by the two lengths, and you see what a dot product is made
of:

> **Fact**
>
> ```math
> a \cdot b = \lvert a\rvert \, \lvert b\rvert \cos\theta
> ```
>
> The dot product is one length, times the other length, times how well the two line up. The lengths
> are never negative, so the sign comes from the angle alone.

Because cos θ is never above 1, a dot product can never be bigger than the two lengths multiplied.
That is the **Cauchy–Schwarz inequality**, and it holds in every dimension.

<details>
<summary>The proof: what the dot product has to do with an angle</summary>

**First, a case you can see.** Suppose *b* lies flat, so its second component is 0 and its first
is its whole length. Then the dot product is $`a_1 \times \lvert b\rvert + a_2 \times 0`$, which
is $`a_1 \times \lvert b\rvert`$. And $`a_1`$ is how far *a* reaches along the ground, which is
$`\lvert a\rvert \cos\theta`$. So here the fact is true.

**Then, every other case.** Turn both arrows together until *b* lies flat. The lengths and the
angle stay as they were. If the dot product stays the same too, the fact is true everywhere. To
see that it does, look at the squared length of *a* − *b*, the gap between the two tips:

```math
\lvert a - b\rvert^2 = (a_1 - b_1)^2 + (a_2 - b_2)^2
```

The first bracket opens into $`a_1^2 - 2 a_1 b_1 + b_1^2`$, and the second does the same. Put the
squares together, and they are the two lengths, squared:

```math
\lvert a - b\rvert^2 = \lvert a\rvert^2 + \lvert b\rvert^2 - 2 (a_1 b_1 + a_2 b_2)
```

The last bracket is the dot product. Move things round, and it is made of nothing but lengths:

```math
a \cdot b = \frac{\lvert a\rvert^2 + \lvert b\rvert^2 - \lvert a - b\rvert^2}{2}
```

Turning the page changes no lengths, so it cannot change the dot product. With numbers: [4, 3] and
[3, 4] differ by [1, −1], whose squared length is 2, and (25 + 25 − 2) ÷ 2 = 24. That is their dot
product.

</details>

**Practice**

1. |*a*| = 3 and |*b*| = 4. You may turn them any way you like. What is the biggest dot product
   they can have?

   <details><summary>Working</summary>

   It is 3 × 4 × cos θ, and cos θ is at most 1, when they point the same way. So the biggest is
   12.

   </details>

2. A program reports a cosine similarity of 1.3. What do you conclude? *The vectors are very long
   / The vectors are very similar / There is a mistake in the program*

   <details><summary>Working</summary>

   A cosine is never above 1. A usual cause is dividing by one length and forgetting the other. A
   tiny excess, such as 1.0000000000000002, is only rounding, and Part 6 explains it.

   </details>

### Which one should you use?

|  | Dot product | Cosine similarity |
|---|---|---|
| **Depends on** | direction and both lengths | direction only |
| **Range** | any number | −1 to 1 |
| **If *a* is ten times as long** | ten times as big | no change |
| **Use it when** | size means something, as in a neuron, where a stronger signal should count for more | size is an accident, as with texts of different lengths about the same subject |

**For unit vectors they are the same number,** because both lengths are 1. Search systems often
normalise every vector once, when it is stored. After that a plain dot product gives the cosine,
with nothing left to divide.

**The dot product can favour what is popular.** In systems that recommend films or products, the
items that many people choose often end up with longer vectors. A dot product then lifts them in
every list. Sometimes you want that, and sometimes it hides everything else.

**Cosine similarity has two blind spots.**

1. **Where zero is.** Two people rate a comedy and a horror film from 1 to 5. One gives [5, 1] and
   the other gives [1, 5]. They disagree completely, and yet their score is 10 ÷ 26 ≈ 0.38, above
   zero. Take away 3, the middle of the scale, and they become [2, −2] and [−2, 2], with a score
   of −1. Moving zero to the middle, or to the average, is called **centring**.
2. **Units.** Two houses are [150, 3] and [140, 1], in square metres and bedrooms. Their score is
   0.9999, because 150 × 140 = 21,000 drowns out 3 × 1 = 3. Write the size in another unit, and
   the score changes, although the houses do not. The cure is **feature scaling**: put every
   feature on a similar scale first. A lesson in phase 2 does it.

**What counts as a high score depends on the dimension.** Two random vectors with 2 components can
easily score 0.7. With 768 components they almost always score between −0.1 and 0.1, because there
are so many more directions to point in. So compare scores within one system, and never between
two.

**Practice**

1. You want articles on the same subject as a short note. Some of them are a hundred times as
   long. Which one do you use? *Dot product / Cosine similarity*

   <details><summary>Working</summary>

   The size is an accident here, and only the direction says what the text is about. Use cosine
   similarity.

   </details>

2. All the vectors in a store are unit vectors, and so is the search. One of them has a cosine
   similarity of 0.7 with the search. What is their dot product?

   <details><summary>Working</summary>

   Both lengths are 1, so the dot product is 1 × 1 × 0.7 = 0.7.

   </details>

---

## Part 5: in machine learning

### Search

To search by meaning, turn the question and every page into vectors, score every page against the
question, and return the best. Here each page has three numbers: how much it is about bicycles,
about repairing, and about baking.

This is called **nearest neighbour search**. A million pages with 768 numbers each take 768
million multiplications for one search, and about 3 gigabytes of memory at 4 bytes a number. One
computer can do that. For billions of pages, systems keep an index that skips most of them, and
accept that they will sometimes miss the best one.

### A neuron

An artificial neuron is a dot product, plus one number, followed by one small rule:

```math
y = f(w \cdot x + b)
```

Say it decides whether to go to the cinema, from two numbers about the film:

| Sign | Name | What it is | Here |
|---|---|---|---|
| $`x`$ | the input | how funny the film is, and how scary | [3, 1] |
| $`w`$ | the **weights** | how much each of those matters | [2, 1] |
| $`w \cdot x`$ |  | the dot product | 6 + 1 = 7 |
| $`b`$ | the **bias** | a number that is added every time | −5, so 7 becomes 2 |
| $`f`$ | the **activation** | below zero becomes zero, and anything else is left alone. This one is called **ReLU**. | 2 stays 2 |

The neuron switches on where $`w \cdot x + b`$ goes above zero. Exactly on the edge,
$`2 x_1 + x_2 = 5`$, and that is a straight line through [2, 1], [1, 3] and [0, 5]. The weights
are at a right angle to it. One neuron cuts the page in two with a straight line and can do no
more, which is why networks have many.

You need none of this for today's exercises. Phase 3 builds a neuron and then a whole network, one
step at a time.

---

## Part 6: in Python

### The Python you need

If you already program in another language, this section is most of the Python you need. The first
lines repeat lesson 1.0, and the rest is new. It uses a different problem, so that the exercises are
still yours to solve. Here is how many minutes each of four films lasts:

```python
minutes = [95, 130, 88, 142]    # a list

minutes[0]      # 95          maths counts from 1, Python counts from 0
minutes[-1]     # 142         a minus counts from the end
minutes[0:2]    # [95, 130]   from place 0, up to but not including place 2
len(minutes)    # 4
```

How many of them are longer than two hours? Go through the list one film at a time, and keep a
count:

```python
count = 0
for m in minutes:
    if m > 120:
        count = count + 1

print(count)    # 2
```

Something starts at zero, and it changes a little each time round. That pattern is worth
remembering.

The spaces at the start of the lines are part of the program. They say what is inside the loop and
what is not. Use four for each level.

Sometimes the right thing to do is to refuse. No film lasts minus ten minutes:

```python
if m < 0:
    raise ValueError("no film is that short")
```

The program stops there and shows your message. That is better than a wrong answer that nobody
notices. You will need it twice in this lesson: for two lists that do not match, and for a vector
with no length.

A dictionary keeps things by name:

```python
stock = {"pens": 12, "paper": 0}

stock["pens"]          # 12

for name in stock:     # a loop gives you the names, one after another
    print(name)        # pens, then paper
```

And four things that surprise people who come from another language:

| In Python | What it does |
|---|---|
| `5 / 2` | gives 2.5, always. For whole numbers, `5 // 2` gives 2. |
| `3 ** 2` | is 3 to the power of 2, which is 9. To the power of 0.5 is a square root: `9 ** 0.5` gives 3.0. |
| `total = 0.0` | makes a variable. There is nothing to declare, and no semicolon. |
| `def f(a: list[float]) -> float:` | starts a function. The types are notes for the reader, and Python does not check them. |

### Arrays: a shape and a type

A NumPy **array** is a block of numbers that you do arithmetic with all at once. Every array has a
shape and a type, and most mistakes are in one of the two.

Here are three temperatures in Celsius, turned into Fahrenheit:

```python
import numpy as np

c = np.array([12, 20, 31])

c * 1.8 + 32    # array([53.6, 68. , 87.8])   written once, done three times
c.shape         # (3,)                        three numbers, in one direction
c.dtype         # int64                       whole numbers, 8 bytes each
```

Two arrays work together place by place. NumPy also has a function for most things you would want
to do to a whole array:

```python
np.array([1, 2, 3]) + np.array([10, 20, 30])    # array([11, 22, 33])

rain = np.array([3, 0, 12])     # millimetres, over three days
print(rain.max())               # 12
print(rain.sum())               # 15

np.sqrt(np.array([4, 9, 16]))   # array([2., 3., 4.])
```

Writing sums for whole arrays, with no loop of your own, is called **vectorising**. An ordinary
list does not work this way, and it surprises everybody once:

```python
[1, 2] * 2              # [1, 2, 1, 2]     the same list, twice
np.array([1, 2]) * 2    # array([2, 4])    every number, doubled
```

**What goes wrong with shapes.** Two arrays of different sizes normally stop with an error that
names both shapes, and that is the useful part of the message. But an array with a single number
is stretched to fit, with no error:

```python
np.array([1, 2, 3]) * np.array([1, 2])
# ValueError: operands could not be broadcast together with shapes (3,) (2,)

np.array([1, 2, 3]) * np.array([10])    # array([10, 20, 30])
```

That stretching is called **broadcasting**. It is useful, and it can hide a mistake. Lesson 1.3
covers it properly.

**What goes wrong with types.** The numbers in a picture are usually stored in one byte each,
which can hold 0 to 255. Go past the end, and it starts again from 0 without a word:

```python
p = np.array([200, 100], dtype=np.uint8)

p * 2                  # array([144, 200], dtype=uint8)    400 did not fit
p.astype(float) * 2    # array([400., 200.])
```

A dot product of two pictures in that type is wrong, and looks fine. Turn them into decimal
numbers first.

### Why NumPy is fast

A loop and NumPy do the same number of multiplications. NumPy does each one with far less work
around it.

A Python list does not hold its numbers. It holds a note for each one, saying where the number is
kept. For every number, Python reads the note, goes to that place, checks what kind of thing it
has found, and only then multiplies. A decimal number costs 24 bytes for the object, plus 8 for
the note. In an array it costs 8 bytes, side by side with its neighbours, and all of them are
promised to be the same type.

Three things follow from that layout:

1. **Nothing to look up and nothing to check.** The loop runs in compiled code, and the type is
   known before it starts.
2. **Memory arrives in blocks.** A processor usually fetches 64 bytes at a time, which is 8
   numbers from an array. The next seven are already there when they are needed.
3. **Several at once.** Processors have instructions that multiply 4 or 8 pairs of numbers in one
   step. They are called SIMD, and they need the numbers side by side.

On an ordinary laptop, the dot product of two lists of two million numbers takes a loop about a
quarter of a second, and NumPy about two thousandths of a second. Both are *O*(*n*): twice the
numbers is twice the time for each. The difference is in how much each step costs, and here it is
more than a hundred times. Training a network does sums like this for hours, so that is the
difference between four hours and more than two weeks.

So you will write both. First the loop, to understand the machine. Then NumPy, to use it.

### Numbers on a computer are rounded

Decimals are stored with a limited number of digits, so never ask whether two of them are exactly
equal.

```python
0.1 + 0.2                     # 0.30000000000000004
0.1 + 0.2 == 0.3              # False
np.isclose(0.1 + 0.2, 0.3)    # True: equal, apart from rounding
```

The length of [2, 1] is √5, whose digits never end, so it cannot be stored exactly. Normalise [2,
1], measure the result, and you may get 0.9999999999999999 instead of 1. That is not a mistake in
your code. The tests allow for it, and your own checks should too.

The usual type, `float64`, keeps about 16 digits. Machine learning often uses `float32`, which
keeps about 7 digits and takes half the memory. For comparing directions, 7 is plenty.

---

## Part 7: summary

### The four operations

| Operation | Goes in | Comes out | If you make *a* ten times as long | With [4, 3] and [3, 4] |
|---|---|---|---|---|
| **Dot product** | two vectors, same dimension | any number | ten times as big | 24 |
| **Length** | one vector | a number, 0 or more | ten times as big | 5 and 5 |
| **Normalise** | one vector, not all zeros | a vector, 1 long | no change | [0.8, 0.6] |
| **Cosine similarity** | two vectors, same dimension, neither all zeros | a number from −1 to 1 | no change | 0.96 |

### The notation

| Sign | Read it as |
|---|---|
| $`a \in \mathbb{R}^n`$ | *a* is a list of *n* real numbers |
| $`a_i`$ | the component at place *i*, counting from 1 |
| $`\sum_{i=1}^{n}`$ | add up what follows, with *i* going from 1 to *n* |
| $`a \cdot b`$ | “*a* dot *b*”, the dot product. Some books write $`a^T b`$, and lesson 1.3 introduces that T. |
| $`\lvert a\rvert`$ | the length of *a*. Many books use double bars. |
| $`\hat{a}`$ | “*a* hat”, *a* made exactly 1 long |
| $`\theta`$ | “theta”, the angle between two arrows |

### Mixed practice

These come in no particular order, so you have to choose the tool yourself. Try them before you
scroll back.

**Practice**

1. Two texts have a dot product of 90. Their lengths are 10 and 15. What is their cosine
   similarity?

   <details><summary>Working</summary>

   90 ÷ (10 × 15) = 90 ÷ 150 = 0.6.

   </details>

2. Which of the four operations gives you a vector, and not a single number? *The dot product /
   The length / Normalising / Cosine similarity*

   <details><summary>Working</summary>

   Normalising changes every component and gives back a list of the same size. The other three end
   in one number.

   </details>

3. What is the cosine similarity of [2, 7, 1] and [20, 70, 10]? You do not need a calculator.

   <details><summary>Working</summary>

   The second vector is 10 times the first, so they point the same way. The answer is 1.

   </details>

4. What is the cosine similarity of [0, 0] and [3, 4]? *0, because one of them is zero / 1,
   because zero agrees with everything / There is no answer*

   <details><summary>Working</summary>

   One length is 0, and dividing by 0 has no answer. A program should refuse, and say why.

   </details>

5. *a* · *b* = 3. What is (−2*a*) · *b*?

   <details><summary>Working</summary>

   By the second rule for dot products, the −2 can be taken out: −2 × 3 = −6.

   </details>

### Now write it

1. Write the seven functions in [exercises.py](exercises.py). Each one says what goes in and what has
   to come out.
2. Run `progress 1.1` until all seven pass.
3. Run `python lessons/01-foundations/01-vectors/exercises.py`, and see on your own computer how much
   faster NumPy is than your loop.
4. Watch what is listed in [watch.md](watch.md), with chapter 9 only *after* your code passes.
5. Answer the questions in [notes.md](notes.md) in your own words.

Exercise 7 is the search engine from Part 5. It is small, but it works the way the real ones do: give
it learned lists instead of made-up ones, and it finds pages by what they mean.

### Check yourself

You have finished this lesson when you can answer these without looking anything up:

- What does a dot product of zero tell you about two vectors?
- Why divide by the two lengths to get cosine similarity? What does it fix?
- Why is NumPy so much faster than a loop that does the same sum? (“It is optimised” is not the answer.)
- Where does a neuron use the function you wrote today?

### A question for next time

One arrow points exactly your way and ends far from yours. Another ends close by and points
somewhere else. Which of them is more like yours? Lesson 1.2 measures how far apart two vectors
are, and finds out when that is the better question.
