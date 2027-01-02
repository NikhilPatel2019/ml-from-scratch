# 1.2 — Vector geometry

**Phase 1 · Foundations** · after [1.1](../01-vectors/README.md) · [exercises](exercises.py) · [what to watch](watch.md) · [your notes](notes.md)

This is the same lesson as the
[page on the site](https://nikhilpatel2019.github.io/ml-from-scratch/#1.2), without the pictures you can
move. On the site, the practice questions also tell you whether your answer is right.

---

## Part 1: distance

### Which one is nearer?

Describe an article by counting two words in it, “match” and “vote”, as in lesson 1.1. You have read
a short one, *a*, and there are two others:

| Article | match | vote | What it is |
|---|---|---|---|
| *a* | 2 | 1 | the one you read |
| *b* | 8 | 4 | four times as long |
| *c* | 1 | 3 | short, and mostly about the vote |

Choose before you read on. A guess is enough.

**Practice**

1. Draw the three articles as points. Which of the two others is nearer to *a*, and which has the
   same mix of words as *a*? *b is nearer, and c has the same mix / c is nearer, and b has the same
   mix / b is nearer, and it has the same mix*

   <details><summary>Working</summary>

   There are two questions here, and they have different answers. “How far apart are they?” is about
   **distance**, and *c* wins. “Do they point the same way?” is about the **angle**, and *b* wins. This
   lesson measures both, and [Part 3](#part-3-which-one-to-use) says how to choose.

   </details>

### Subtracting gives an arrow

> **Definition**
>
> Two vectors of the same dimension are **subtracted** place by place. The result is their
> **difference**, and it is a vector too.
>
> ```math
> a - b = (a_1 - b_1, \dots, a_n - b_n)
> ```
>
> As an arrow, *a* − *b* goes from the tip of *b* to the tip of *a*.

> **Example**
>
> *a* = [2, 1] and *b* = [8, 4].
>
> 1. Place 1: 2 − 8 = −6.
> 2. Place 2: 1 − 4 = −3.
> 3. So *a* − *b* = [−6, −3]. Start at [8, 4], go 6 to the left and 3 down, and you are at [2, 1].

**Why it starts at *b*.** Adding puts one arrow after another. And *b* + (*a* − *b*) is *a*. So
*a* − *b* is the arrow that takes you from *b* to *a*.

**Try it on squared paper.** Mark *a* = [2, 5] and *b* = [7, 3], and draw the arrow from *b* to *a*. It
goes 5 to the left and 2 up, so *a* − *b* = [−5, 2]. Its squares are 25 + 4 = 29, and √29 ≈ 5.39. Now swap
*a* and *b*. The arrow turns around, and the distance stays.

> **Common mistake: the arrow the wrong way round**
>
> *a* − *b* points to *a*, the one that is written first. Many people expect it to point to *b*,
> because you read *a* and then *b*. For a distance it makes no difference. In [Part
> 4](#part-4-splitting-a-vector) it does.

**Practice**

1. [5, 2] − [1, 4] = ?

   <details><summary>Working</summary>

   5 − 1 = 4, and 2 − 4 = −2. The answer is [4, −2].

   </details>

2. *b* = [2, 2], and *a* − *b* = [3, −1]. What is *a*?

   <details><summary>Working</summary>

   Start at *b* and follow the arrow: [2 + 3, 2 − 1] = [5, 1].

   </details>

3. You are at *p*, and you want to walk to *q*. Which vector is the way? *p − q / q − p*

   <details><summary>Working</summary>

   The arrow points to the vector that is written first. You want it to point to *q*, so it is
   *q* − *p*.

   </details>

### The distance between two vectors

> **Definition**
>
> The **distance** between two vectors of the same dimension is the length of their difference. Its
> full name is the **Euclidean distance**, and some books say L2 distance.
>
> ```math
> |a - b| = \sqrt{(a_1 - b_1)^2 + \dots + (a_n - b_n)^2}
> ```

> **Example**
>
> From *a* = [2, 1] to *b* = [8, 4]:
>
> 1. The difference is [−6, −3].
> 2. Its squares are 36 and 9, and 36 + 9 = 45.
> 3. √45 ≈ 6.71.
>
> From *a* to *c* = [1, 3], the difference is [1, −2], and √(1 + 4) = √5 ≈ 2.24. So *c* is nearer.

It works the same way in every dimension. Take [2, 1, 0, 4] and [1, 3, 2, 4]. The difference is
[1, −2, −2, 0], and √(1 + 4 + 4 + 0) = 3. The last place is the same in both, so it adds nothing.

| Rule | Why it is true | Check it |
|---|---|---|
| $`\|a - b\| = \|b - a\|`$ | every sign changes, and squares do not notice | [6, 3] is also √45 long |
| It is 0 only for two equal vectors | squares are never negative, so they cannot cancel out | [2, 1] − [2, 1] = [0, 0] |
| Move both by the same step, and it stays the same | the step is in both, so the subtraction removes it | [12, 11] − [18, 14] = [−6, −3] |
| $`\|a - b\| \le \|a - c\| + \|c - b\|`$ | going by way of another point is never shorter | 6.71, and by way of *c* it is 2.24 + 7.07 = 9.31 |

**To find the nearest you can leave out the root.** 45 is more than 5, so √45 is more than √5.
Comparing the squared distances gives the same order.

**You have used a squared distance before.** In lesson 1.0, the six predictions of a line are one
vector, and the six real values are another. Line B was wrong by −1, 1, −1, 1, 2 and −2, which is
the difference of the two. Its squares add up to 12, and 12 ÷ 6 = 2 was the loss. So a low loss says
that two points in six dimensions are close together.

> **Common mistake: adding the sides**
>
> 6 to the left and 3 down is 9 steps, and the distance is 6.71, because the straight line is shorter.
> The 9 is a real measure as well. It is called the **Manhattan distance**, after a city where you
> have to follow the streets. Subtracting the lengths of the two vectors is wrong in another way:
> [6, 0] and [0, 6] are equally long, and they are not in the same place.

**Practice**

1. What is the distance between [2, 7] and [10, 1]?

   <details><summary>Working</summary>

   The difference is [−8, 6], and √(64 + 36) = √100 = 10.

   </details>

2. What is the distance between [3, −2] and [−1, 1]?

   <details><summary>Working</summary>

   The difference is [4, −3], and √(16 + 9) = √25 = 5.

   </details>

3. What is the distance between [1, 0, 2, 5] and [3, 1, 0, 5]?

   <details><summary>Working</summary>

   The difference is [−2, −1, 2, 0], and √(4 + 1 + 4 + 0) = √9 = 3.

   </details>

### Every place counts, and so do its units

Two flats are compared with yours, in square metres and rooms. Yours is [80, 3].

| Flat | In m² | Distance | In tens of m² | Distance |
|---|---|---|---|---|
| two rooms fewer | [80, 1] | **2** | [8, 1] | 2 |
| five square metres more | [85, 3] | 5 | [8.5, 3] | **0.5** |

Nothing about the flats changed, and another one is the nearest now. A distance adds up all the
places as if one step in each meant the same. When the places have different units, put them on a
similar scale first. That is **feature scaling**, and a lesson in phase 2 does it. Normalising each
flat is something else, and it does not help: [80, 3] and [160, 6] would become the same flat.

## Part 2: angle

### From a cosine to an angle

Lesson 1.1 ended with the cosine of the angle between two vectors:

```math
\cos\theta = \frac{a \cdot b}{|a| \, |b|}
```

A cosine goes from 1, the same way, down to −1, opposite. To say it in degrees, ask the question
backwards: which angle has this cosine?

> **Definition**
>
> The **arccosine** of a number from −1 to 1 is the angle from 0° to 180° that has this number as its
> cosine. It is written $`\arccos`$. Calculators write $`\cos^{-1}`$, which does not mean 1 divided by
> the cosine.

> **Example**
>
> The angle between *a* = [2, 1] and *c* = [1, 3]:
>
> 1. The dot product: 2 × 1 + 1 × 3 = 5.
> 2. The lengths: √5 ≈ 2.236 and √10 ≈ 3.162. Multiplied: 2.236 × 3.162 ≈ 7.07.
> 3. The cosine: 5 ÷ 7.07 ≈ 0.707.
> 4. The angle with that cosine is 45°.
>
> For *a* and *b* = [8, 4], the dot product is 20, and the lengths multiplied are √5 × √80 = √400
> = 20. The cosine is 1, so the angle is 0°.

**Why there is only one answer.** As two arrows open from 0° to 180°, the cosine falls all the way
and never turns back. So each cosine belongs to one angle.

And it does not fall evenly:

| From | To | The cosine falls by |
|---|---|---|
| 0° | 1° | 0.0002 |
| 30° | 31° | 0.0089 |
| 89° | 90° | 0.0175 |

| Angle | 0° | 30° | 45° | 60° | 90° | 120° | 180° |
|---|---|---|---|---|---|---|---|
| Cosine | 1 | 0.87 | 0.71 | 0.5 | 0 | −0.5 | −1 |

> **Common mistake: half the cosine is half the angle**
>
> A cosine of 0.5 belongs to 60°, and not to 45°. Near 0° the cosine hardly moves, and near 90° it
> moves fast. Going from 0° to 10° costs the cosine 0.015, and going from 80° to 90° costs it 0.17. So
> a cosine of 0.98 sounds nearly perfect, and it still leaves 11° between the arrows.

**Practice**

1. The cosine is −0.5. What is the angle, in degrees?

   <details><summary>Working</summary>

   60° has the cosine 0.5. On the other side of 90° the cosines are the same, with a minus. So −0.5 is
   as far above 90° as 0.5 is below it, 30°, and that is 120°.

   </details>

2. What is the angle between [0, 2] and [5, 5], in degrees?

   <details><summary>Working</summary>

   The dot product is 10. The lengths are 2 and √50 ≈ 7.07, and 2 × 7.07 = 14.14. So the cosine is
   10 ÷ 14.14 ≈ 0.707, and the angle is 45°.

   </details>

3. What is the angle between [2, 0] and [−3, 4]? *53° / 127° / 143°*

   <details><summary>Working</summary>

   The dot product is −6, and the lengths are 2 and 5. The cosine is −6 ÷ 10 = −0.6, and that belongs
   to about 127°.

   </details>

4. The angle between *a* and *b* is 40°. You make *a* ten times as long. What is the angle now?

   <details><summary>Working</summary>

   The dot product and the length of *a* both become ten times as big, and the cosine stays. So does
   the angle: 40°.

   </details>

### Degrees and radians

> **Definition**
>
> An angle can also be measured in **radians**: how far you walk along a circle of radius 1 while you
> turn by that angle. Half a turn is π radians, about 3.14, and it is 180°.
>
> ```math
> \text{degrees} = \text{radians} \times \frac{180}{\pi}
> ```

> **Example**
>
> - A right angle is half of half a turn, so it is π ÷ 2 ≈ 1.57 radians.
> - 0.785 radians is 0.785 × 180 ÷ 3.14 = 45 degrees.
> - 1 radian is 180 ÷ 3.14 ≈ 57.3 degrees.

Nearly every programming language works in radians, and people think in degrees. So a program often
has to translate at the end. An angle above 3.15 cannot be the radians between two arrows, and that
is a quick way to see which of the two you are looking at.

**Practice**

1. A program works out the angle between two arrows and prints 1.5708. What does it say about them?
   *They point almost the same way / They are at a right angle / There is a mistake in it*

   <details><summary>Working</summary>

   1.5708 is π ÷ 2, and that is 90°.

   </details>

2. π is 180°. How many degrees are 2π ÷ 3 radians?

   <details><summary>Working</summary>

   2 × 180 ÷ 3 = 120.

   </details>

### One equation, read three ways

Multiply the formula for the cosine by both lengths, and it becomes the fact that lesson 1.1 proved:

```math
a \cdot b = |a| \, |b| \cos\theta
```

With *a* = [2, 1] and *c* = [1, 3] it says 5 ≈ 2.236 × 3.162 × 0.707. You will use it in three ways:

1. **To find the angle.** The dot product and the lengths are easy to work out, so the cosine is the
   only unknown. That is what you did above.
2. **To test for a right angle.** cos 90° is 0, so the whole right-hand side is 0, whatever the
   lengths are. And when the dot product of two vectors that are not zero is 0, the angle has to be
   90°.
3. **To skip the division.** For two unit vectors both lengths are 1, and the dot product already is
   the cosine.

All of this holds in any dimension. Two arrows from the same point always lie in one flat sheet,
even in 768 dimensions, and the angle between them is measured in that sheet. Take [1, 2, 2] and
[2, 1, 2]. The dot product is 2 + 2 + 4 = 8, both are 3 long, and the cosine is 8 ÷ 9 ≈ 0.89. That
is about 27°.

## Part 3: which one to use

### The same numbers, two answers

Now you can measure what you guessed at the start. From *a* = [2, 1]:

|  | Distance from *a* | Angle with *a* |
|---|---|---|
| *b* = [8, 4] | 6.71 | **0°** |
| *c* = [1, 3] | **2.24** | 45° |

The two measures choose differently, and neither is wrong. What decides is not in the numbers.
Suppose the same three vectors are places on a map, in kilometres east and north of the station. You
stand at *a*, and *b* and *c* are cafés. That *b* lies in the same direction from the station is no
reason to walk there.

Move *a*, and both may choose the same one. The long article is *b*, [8, 4], and the short one is *c*, [1, 3]:

| *a* | Nearest by distance | Nearest by angle |
|---|---|---|
| [2, 1] | *c*, 2.24 away | *b*, at 0° |
| [1, 2] | *c*, 1 away | *c*, at 8.1° |
| [7, 3] | *b*, 1.41 away | *b*, at 3.4° |

### Ask what a longer vector means

| The numbers | Twice as long means | So use |
|---|---|---|
| word counts of a text | more text about the same thing | the angle |
| a place on a map | somewhere else | the distance |
| temperature and pressure in a machine | another state, and perhaps a dangerous one | the distance, after scaling |
| red, green and blue of one pixel | the same colour, brighter | the angle if only the colour matters, and the distance if the brightness matters too |
| an embedding from a model | it depends on the model | the measure the model was made for, which is often the cosine. Its documentation says which. |

### When both give the same order

If every vector is normalised to length 1, the two measures rank identically. They are not equal —
they are still different numbers — but sorting by one gives the same order as sorting by the other.

You can see why on a circle. All the tips are on it, and the further you turn one arrow away from
the other, the further apart the two tips are. Up to half a turn, nothing turns back:

| Angle between two unit vectors | 0° | 60° | 90° | 180° |
|---|---|---|---|---|
| Cosine, falling | 1 | 0.5 | 0 | −1 |
| Distance between the tips, rising | 0 | 1 | 1.41 | 2 |

At 60° the two arrows and the gap between them make a triangle with three equal sides, so the
distance is 1. At 90° it is √(1 + 1) ≈ 1.41.

Search systems often store vectors already normalised. Then a cosine is only a dot product, and
there is nothing to divide. A store that is made for this kind of search is called a **vector
database**. And because the order is the same, it can look for the smallest distance or for the
largest dot product, whichever it does faster, and get the same list. `stretch.py` has you check it
on 200 vectors, and then find the reason on paper.

### Nearest neighbours

Distance alone is enough for a working model. To guess the label of something new, find the examples
that are nearest to it, and take the label that most of them have. That is called **k nearest
neighbours**, where *k* is how many of them may vote.

> **Example**
>
> A fruit is measured at [6, 3]: its weight in units of 20 grams, and how sweet it is from 0 to 10.
> Four fruits are known already.
>
> - A lemon at [5, 1]: the distance is √(1 + 4) ≈ 2.24.
> - A lemon at [6, 2]: the distance is 1.
> - An orange at [9, 7]: the distance is √(9 + 16) = 5.
> - An orange at [8, 5]: the distance is √(4 + 4) ≈ 2.83.
>
> The nearest three are two lemons and one orange. With *k* = 3, the guess is a lemon.

There is no training here. The model is the list of examples, and all the work happens when a
question comes in. Phase 2 builds one.

**Practice**

1. You look for descriptions of products that say the same as a short one. Some are ten times as
   long. Which measure? *Distance / Angle*

   <details><summary>Working</summary>

   The length is an accident, and what the text is about is in the direction. Use the angle, or its
   cosine.

   </details>

2. A machine normally runs at [20, 2], a temperature and a pressure on comparable scales. Now it
   reports [80, 8]. You want an alarm when it is far from normal. Which measure? *Distance / Angle*

   <details><summary>Working</summary>

   Here the size is the news. The distance is √(3600 + 36) ≈ 60.3, and the angle is 0°.

   </details>

3. Every vector in a store has length 1, and so does your question. One stored vector has a cosine
   of 0.9 with the question, and another has 0.7. Which one is nearer by distance? *The one with
   cosine 0.9 / The one with cosine 0.7 / You cannot know from this*

   <details><summary>Working</summary>

   For unit vectors the two orders are the same. The higher cosine has the smaller distance.

   </details>

4. In the example with the fruits, *k* is 4 and all four vote. How many votes does “orange” get?

   <details><summary>Working</summary>

   2, and “lemon” gets 2 as well. That is a draw, and it is one reason to choose an odd *k* when there
   are two labels.

   </details>

## Part 4: splitting a vector

### The nearest point on a road

A straight road runs through the middle of the map, along *b* = [2, 1]. A house stands at
*a* = [3, 4]. Which point of the road is nearest to the house?

Every point of the road is some number of times *b*. Call that number *t*. Half of *b* is [1, 0.5],
and three times *b* is [6, 3]. Here are four points of the road, and the way from each of them to
the house:

| How many times *b* | The point on the road | From there to the house | How long that is | Its dot product with *b* |
|---|---|---|---|---|
| 0.5 | [1, 0.5] | [2, 3.5] | 4.03 | 7.5 |
| 1 | [2, 1] | [1, 3] | 3.16 | 5 |
| 2 | [4, 2] | [−1, 2] | 2.24 | 0 |
| 3 | [6, 3] | [−3, 1] | 3.16 | −5 |

The nearest point is [4, 2], and there the way to the house leaves the road at a right angle. Those
two always come together, and the rest of this part is about them.

> **Definition**
>
> The **projection** of *a* onto *b* is the point nearest to *a* on the line through *b*. It is the
> part of *a* that lies along *b*.
>
> What is left, *a* minus its projection, is called the **rejection**. It is the part of *a* that lies
> across *b*, and it is always at a right angle to *b*.

> **Example**
>
> For the house: the projection is [4, 2], and the rejection is [3, 4] − [4, 2] = [−1, 2].
>
> - A right angle with the road: −1 × 2 + 2 × 1 = 0.
> - Together they are *a* again: [4, 2] + [−1, 2] = [3, 4].
> - The house is √(1 + 4) ≈ 2.24 from the road.

“Shadow” is another good word for the projection. Shine a light on the road from straight across it,
and the shadow of *a* ends at [4, 2].

<details><summary>The proof: why the right angle gives the nearest point</summary>

Take any other point on the road, for example [6, 3]. Together with the nearest point and the house
it makes a triangle. One side lies along the road, and one side is the rejection. They meet at a
right angle, so Pythagoras gives the third side:

The step along the road from [4, 2] to [6, 3] is [2, 1], and its square is 4 + 1 = 5. The square of
the rejection is 5 too. So the way from [6, 3] to the house has the square 5 + 5 = 10. Check it:
[3, 4] − [6, 3] = [−3, 1], and 9 + 1 = 10.

The square of any step along the road is above zero. So every other point is further away than the
one with the right angle.

</details>

### Finding it with a unit vector

In lesson 1.1, two arrows were both 1 long, and their dot product was the length of a shadow. It is
enough if *b* is 1 long. An arrow that is five times as long throws a shadow five times as long, and
its dot product is five times as big, too. That is all you need:

1. **Make *b* 1 long.** Its length is √5 ≈ 2.236, so $`\hat{b}`$ ≈ [0.894, 0.447].
2. **How far along the road?** That is the dot product of *a* with it: 3 × 0.894 + 4 × 0.447 ≈ 4.47.
3. **Go that far.** 4.47 steps of length 1 along the road: [4.47 × 0.894, 4.47 × 0.447] ≈ [4, 2].

The second step gives a number, how far along the road the shadow ends. It is below zero when the
shadow falls behind. The third step turns it into a vector, the place where the shadow ends. A
projection is the vector.

### Finding it without a root

You can also count in copies of *b*. Then *t* is the only unknown, and the right angle is enough to
find it. What is left of *a* is *a* − *tb*, and its dot product with *b* has to be 0:

```math
(a - t b) \cdot b = 0
```

Two rules from lesson 1.1 let you open the bracket. A dot product with a difference can be done
piece by piece, and a number such as *t* can be taken out to the front:

```math
a \cdot b - t (b \cdot b) = 0
```

Now put in the house and the road.

> **Example**
>
> 1. *a* · *b* = 3 × 2 + 4 × 1 = 10.
> 2. *b* · *b* = 2 × 2 + 1 × 1 = 5.
> 3. So 10 − *t* × 5 = 0, which means that *t* × 5 has to be 10, and *t* = 2.
> 4. Two copies of *b*: 2 × [2, 1] = [4, 2].

No root and no rounding, and the same answer. The third step is a small equation with one unknown.
Solve it once for letters in place of the numbers, and you have what exercise 4 asks for.

### What changes it, and what does not

**The length of *b* does not matter.** It sets the direction of the road, and the nearest point is a
place on that road. Look at how the numbers arrange it:

| *b* | *a* · *b* | *b* · *b* | *t* | *t* copies of *b* |
|---|---|---|---|---|
| [2, 1] | 10 | 5 | 2 | [4, 2] |
| [4, 2] | 20 | 20 | 1 | [4, 2] |
| [−2, −1] | −10 | 5 | −2 | [4, 2] |

In the second row *b* is twice as long. The first dot product has *b* in it once, so it doubles. The
second has *b* in it twice, so it becomes four times as big. That leaves half as many copies, each
of them twice as long.

**The shadow can fall behind.** Take *a* = [1, −7] with the same road. The dot product is
2 − 7 = −5, so *t* = −1, and the projection is [−2, −1]. The angle is more than 90°, and the shadow
is on the other side of the middle.

**A right angle leaves no shadow.** The dot product is 0, so *t* is 0, and the projection is [0, 0].
All of *a* is rejection.

**A vector of zeros is not a road.** [0, 0] has no direction, so there is no line to project onto. A
program should refuse.

> **Common mistake: swapping the two**
>
> The projection of *a* onto *b* lies along *b*. The projection of *b* onto *a* lies along *a*. Here
> the first is [4, 2]. The second needs 10 − *t* × 25 = 0, so *t* = 0.4, and it is [1.2, 1.6]. A dot
> product does not mind which vector comes first, and a projection does.

### How much of it lies along b?

The two parts meet at a right angle, so Pythagoras ties their lengths together. For the house: *a*
has the squared length 9 + 16 = 25, the projection has 16 + 4 = 20, and the rejection has 1 + 4 = 5.
And 20 + 5 = 25.

So 20 ÷ 25 = 0.8 of *a* lies along the road, measured in squares, and 0.2 lies across it. The 0.8 is
the cosine squared: the cosine is 10 ÷ (5 × 2.236) ≈ 0.894, and 0.894 × 0.894 ≈ 0.8.

“How much does one direction explain?” comes back in phase 2. A method called **PCA** moves a whole
table of data so that its average is at [0, 0]. Then it looks for the direction that explains the
most, and reports it as a share like this one.

**Practice**

1. What is the projection of [5, 5] onto [1, 2]?

   <details><summary>Working</summary>

   The dot product is 5 + 10 = 15, and [1, 2] · [1, 2] = 5. So *t* × 5 = 15, *t* = 3, and
   3 × [1, 2] = [3, 6].

   </details>

2. And what is the rejection of [5, 5] from [1, 2]?

   <details><summary>Working</summary>

   [5, 5] − [3, 6] = [2, −1]. Check: 2 × 1 − 1 × 2 = 0, a right angle.

   </details>

3. Now project [5, 5] onto [10, 20].

   <details><summary>Working</summary>

   The dot product is 50 + 100 = 150, and [10, 20] · [10, 20] = 500. So *t* = 0.3, and
   0.3 × [10, 20] = [3, 6]. The same as before.

   </details>

4. What is the projection of [4, −2] onto [1, 2]?

   <details><summary>Working</summary>

   The dot product is 4 − 4 = 0. They are at a right angle, so there is no shadow: [0, 0].

   </details>

5. *a* is 10 long, and the angle between *a* and *b* is 60°. How long is the projection of *a* onto
   *b*?

   <details><summary>Working</summary>

   A shadow is the length times the cosine: 10 × 0.5 = 5. You do not need to know how long *b* is.

   </details>

6. A road runs along [3, 1], and a house stands at [6, 2]. How far is the house from the road?

   <details><summary>Working</summary>

   [6, 2] is 2 × [3, 1], so the house stands on the road. Nothing is left over, and the distance is 0.

   </details>

### Where you will meet it again

- **Fitting a model.** In lesson 1.0 you tried one slope after another, and left the height alone.
  One more of slope adds the same six numbers to the predictions every time. So the vector of
  predictions moves along a straight line, in six dimensions. The best slope is at the point of that
  line nearest to the real values. There, the step from the predictions to the real values is at a
  right angle to the line, like the way to the house. This is the idea behind **least squares**.
- **Making data smaller.** PCA replaces many features by a few projections, and chooses the
  directions that leave the least behind.
- **Removing one direction.** Take the projection away and keep the rejection, and nothing along
  that direction is left. In 2016, people took a direction that stood for gender out of word
  embeddings. The names of jobs then leaned less towards men or women. In 2019, others showed that
  the same words were still each other’s neighbours. One direction was gone, and the old groups were
  still there.

## Part 5: in Python

### The Python you need

The square root is in the standard library, in a module called `math`. And `zip` walks through two
lists side by side:

```python
import math

math.sqrt(2)      # 1.4142135623730951

films = ["Alien", "Up"]
minutes = [117, 96]

for film, m in zip(films, minutes):
    print(film, m)      # Alien 117, then Up 96
```

If one list is shorter, `zip` stops there and says nothing. So a program that should refuse two
lists of different lengths has to check that itself.

A **comprehension** is a loop written inside the list it makes. `sum` can add up what it gives:

```python
hours = [m / 60 for m in minutes]      # [1.95, 1.6]
sum(m / 60 for m in minutes)           # 3.55
```

Read it from the middle: for each `m` in `minutes`, take `m / 60`.

A function can give one of its inputs a **default**. Leave that input out, and the default is used:

```python
def price(amount, tax=0.2):
    return amount * (1 + tax)

price(50)            # 60.0
price(50, tax=0)     # 50
```

And your functions can use each other. Some of the seven exercises are short because an earlier one
does most of the work. That holds inside one file. `magnitude` from lesson 1.1 is in another one, so
write again what it did.

### Angles in NumPy

```python
import numpy as np

np.arccos(-0.5)          # 2.0943951023931957     in radians
np.degrees(2.0944)       # 120.0002806121996              and in degrees
np.cos(60)               # -0.9524129804151563    the cosine of 60 radians
```

When you type such a line at the Python prompt, NumPy 2 shows `np.float64(2.0943951023931957)`. That
is NumPy’s own kind of decimal number, and the number inside is what counts. The comments here show
only that.

`np.clip` pushes numbers that are too low or too high back to the nearest allowed one. Here the
allowed marks go from 0 to 100:

```python
np.clip([-3, 50, 104], 0, 100)     # array([  0,  50, 100])
```

### Three places where rounding bites

Decimals are stored with about 16 digits, and the rest is rounded away. Usually you never notice. In
this lesson you do, and each time it is with an easy input.

**1. A cosine slightly above 1.** Work out the cosine of [1, 1, 1] with itself. The dot product is
3, both lengths are √3, and √3 × √3 is 3. So the cosine is 1. Python says:

```python
math.sqrt(3) * math.sqrt(3)       # 2.9999999999999996
3 / 2.9999999999999996            # 1.0000000000000002
np.arccos(1.0000000000000002)     # nan
# RuntimeWarning: invalid value encountered in arccos
```

No angle has a cosine above 1, so the answer is `nan`, “not a number”. Two equal vectors are the
easiest case there is, and with [1, 1, 1] it fails. With [3, 4] it works, so one try that works
proves nothing. You have seen the tool that brings a number back into its allowed range. Use it
before you ask for the angle, because afterwards there is only the `nan`.

**2. An angle that is almost 0.** The angle between [2, 1] and [8, 4] is 0°. Python may say
0.0000012°. It depends on the order in which you divide. The cosine was off in its last digit, and
near 0° a tiny step in the cosine is a much bigger step in the angle, as you saw in [Part
2](#part-2-angle). Bringing the cosine back into its range does not help here. There are other
formulas that are good near 0°, but with an arccosine, never ask whether an angle is exactly 0.
Allow a little, or look at the cosine instead.

**3. A right angle that is almost one.** By hand, [0.1, 0.3] · [3, −1] = 0.3 − 0.3 = 0. Python says:

```python
np.dot([0.1, 0.3], [3, -1])     # 5.551115123125783e-17
```

The `e-17` moves the point 17 places to the left: 0.00000000000000005551. For vectors of this size
that is 0 for every purpose, and `== 0` says `False`.

### Close enough, on purpose

> **Definition**
>
> A **tolerance** is how far from the exact answer you are willing to accept. Instead of “is it 0?”,
> ask “is it less than the tolerance away from 0?”, on either side.

| Tolerance | The right angle above. The dot product is 0.00000000000000005551 | [1, 0.05] and [0, 1], at about 87°. The dot product is 0.05 |
|---|---|---|
| 1e-20 | refused, and it is a right angle | refused |
| 1e-9 | accepted | refused |
| 0.2 | accepted | accepted, and it is not a right angle |

What is compared with the tolerance is the dot product, and not the degrees.

“On either side” matters. −5 is less than 0.2, and it is a long way from 0. What has to be small is
the size of the number without its sign, and `abs(-5)` gives 5.

**One tolerance does not fit every size.** [0.000001, 0.000001] and [0.000001, 0] are at 45°, and
their dot product is 0.000000000001. That is below 1e-9, so a test on the dot product calls it a
right angle. When the vectors can be very long or very short, test the cosine, which has the lengths
divided out. Exercise 6 is the simpler test, on the dot product itself. That one also has an answer
for a vector of zeros, which has no cosine, because you would divide by 0.

### True, and NumPy’s own True

Compare a number that came out of NumPy, and the answer is NumPy’s own kind of `True`. It prints
almost the same, and `is True` says that it is something else. `==` asks whether two things have the
same value, and `is` asks whether they are the very same thing:

```python
warm = np.max(np.array([12.5, 20.1])) > 15

warm                  # np.True_
warm is True          # False
bool(warm) is True    # True
```

`bool(…)` turns it into Python’s own. A function that promises a `bool` should give one.

## Part 6: summary

### The four measurements

| Operation | The question it answers | Comes out | If you make *b* ten times as long | With [3, 4] and [2, 1] |
|---|---|---|---|---|
| **Distance** | how far apart are the tips? | a number, 0 or more | it changes | √10 ≈ 3.16 |
| **Angle** | how differently do they point? | an angle from 0° to 180° | no change | about 27° |
| **Projection** of *a* onto *b* | which part of *a* lies along *b*? | a vector along *b* | no change | [4, 2] |
| **Rejection** of *a* from *b* | which part lies across *b*? | a vector at a right angle to *b* | no change | [−1, 2] |

The angle needs two vectors that are not zero. The projection needs a *b* that is not zero. The
distance needs nothing but the same dimension.

### The notation

| Sign | Read it as |
|---|---|
| $`a - b`$ | the arrow from the tip of *b* to the tip of *a* |
| $`\|a - b\|`$ | the distance between *a* and *b*. Some books write $`d(a, b)`$. |
| $`\theta`$ | “theta”, the angle between two arrows |
| $`\arccos`$ | “arc cosine”, the angle that has this cosine |
| $`a \perp b`$ | *a* is at a right angle to *b* |

### Mixed practice

These come in no particular order, so you have to choose the tool yourself.

**Practice**

1. How far apart are [−2, 3] and [3, −9]?

   <details><summary>Working</summary>

   The difference is [−5, 12], and √(25 + 144) = √169 = 13.

   </details>

2. The angle between two vectors is 0°. What do you know? *They are equal / They point the same way
   / They are close together*

   <details><summary>Working</summary>

   Only the direction is the same. The lengths can be anything above zero.

   </details>

3. A road runs along [0, 1], straight up. How far from it is a house at [5, 9]?

   <details><summary>Working</summary>

   The projection is [0, 9], and the rejection is [5, 0], which is 5 long.

   </details>

4. Two unit vectors are √2 ≈ 1.41 apart. What is the angle between them, in degrees?

   <details><summary>Working</summary>

   1 + 1 = 2, so by Pythagoras √2 is the long side of a triangle with a right angle between two sides
   of length 1. The angle is 90°.

   </details>

5. A program adds up everything that was paid in and everything that was paid out. The sum should
   be 0. What should the program check? *It is exactly 0 / It is less than 0.000000001 / It is
   between −0.000000001 and 0.000000001*

   <details><summary>Working</summary>

   The distance from 0 is what has to be small, on either side of it.

   </details>

### Now write it

Seven functions in [exercises.py](exercises.py). Each one says what goes in and what has to come out.

| # | Function | What it is |
|---|---|---|
| 1 | `distance_loop` | the distance, in plain Python |
| 2 | `distance` | the same, in NumPy |
| 3 | `angle_between` | the angle, in degrees |
| 4 | `project` | the part of `a` along `b` |
| 5 | `reject` | the part that is left over |
| 6 | `is_orthogonal` | a right angle, with a tolerance |
| 7 | `nearest` | a search by distance |

Run `progress 1.2` until all seven pass. Then run the file itself. It prints the distance and
the angle from a question to three texts. The long one points exactly where the question
points, and it is the furthest away:

```bash
python lessons/01-foundations/02-geometry/exercises.py
```

[stretch.py](stretch.py) is optional, and it is not scored.

### Check yourself

You have finished this lesson when you can answer these without looking anything up. Write the answers
in [notes.md](notes.md), in your own words.

- Give me two vectors that are far apart but point in the same direction. What does distance say
  about them? What does the angle say? Which answer is "right"?
- Why is distance the magnitude of something? Of what, exactly?
- What does `a·b = |a||b|cos θ` become when both vectors have length 1, and why does a vector
  database care?
- Describe the projection of `a` onto `b` in words, without the formula. Then explain why doubling
  `b` does not change it.
- What is the rejection, and what is guaranteed about it?
- Why is `if dot == 0` wrong? What would go wrong with a tolerance of `1e-30`? Of `0.1`?
- You are building search over product descriptions. Distance or angle? Now over sensor readings
  from a machine. Which one, and why did the answer change?

### A question for next time

One vector at a time is slow, and a search looks at thousands. How do you work on all of them at once?
Lesson 1.3 puts them into one table.
