# 1.0 — Fit a line by hand

**Phase 1 · Foundations** · basic school maths · [exercises](exercises.py) · [what to watch](watch.md) · [your notes](notes.md)

This is the same lesson as the
[page on the site](https://nikhilpatel2019.github.io/ml-from-scratch/#1.0), without the pictures you can
move. On the site, the practice questions also tell you whether your answer is right.

---

## Part 1: a line that predicts

### Six measurements

Somebody grows a plant and measures it six times. The numbers are made up, so that every sum in this
lesson stays small.

| Week | 0 | 2 | 3 | 5 | 6 | 8 |
|---|---|---|---|---|---|---|
| Height in cm | 4 | 6 | 10 | 12 | 13 | 21 |

Nobody measured it in week 4. How tall was it then? The table cannot say, because it holds only what
was measured. A straight line drawn close to the points has an answer for every week.

But which line? Here are two:

| Week | 0 | 2 | 3 | 5 | 6 | 8 |
|---|---|---|---|---|---|---|
| Measured | 4 | 6 | 10 | 12 | 13 | 21 |
| Line A says | 7 | 9 | 10 | 12 | 13 | 15 |
| Line B says | 3 | 7 | 9 | 13 | 15 | 19 |

Line A goes exactly through three of the six points. Line B touches none of them. Which one
describes this plant better? Choose one and remember why. Part 2 gives each line a number, and then
you can check.

### What is a model?

> **Definition**
>
> A **model** is a rule that takes something you know and gives a guess about something you do not
> know. The guess is called a **prediction**. The model in this lesson is a straight line:
>
> ```math
> \text{prediction} = m x + b
> ```
>
> Two letters side by side are multiplied, so read it as “*m* times *x*, plus *b*”.

| Sign | Name | What it is | Here |
|---|---|---|---|
| $`x`$ | the input | what you know | the week |
| $`m`$ | the **slope** | how much the prediction goes up each time *x* goes up by 1 | cm per week |
| $`b`$ | the **height at zero** | the prediction when *x* is 0 | cm in week 0 |

> **Example**
>
> Take the slope 2 and the height at zero 3. People write this line as *y* = 2*x* + 3, where *y* is
> the height of the line.
>
> - In week 0 it says 2 × 0 + 3 = 3.
> - In week 1 it says 2 × 1 + 3 = 5, which is 2 more.
> - In week 4, which nobody measured, it says 2 × 4 + 3 = 11.

> **Definition**
>
> A **parameter** is a number inside a model that can be changed. This model has two, *m* and *b*.
> Each choice of the two is a different line.

In machine learning, “learning” usually means finding good values for the parameters by using
examples. Nobody types the 2 and the 3 in. The program finds them from the six points, and this
lesson shows how.

**Try it on paper.** Draw the six points on squared paper, and lay a ruler where you think the line
belongs. Read off its height in week 0, and how much it goes up in one week. Those two numbers are
your model. What does it say for week 4?

> **Common mistake: taking the first measurement for the height at zero**
>
> In week 0 the plant was 4 cm tall, and the line *y* = 2*x* + 3 is at 3 there. Both are right. The 4
> belongs to the plant and the 3 belongs to the line, which passes close to the points and does not
> have to touch the first one.
>
> It goes further wrong when a table does not start at 0. The same line in a table that starts in week
> 1 begins with 5, and 5 is not its height at zero.

**Practice**

1. A line has slope 4 and height at zero −1. What does it predict for *x* = 3?

   <details><summary>Working</summary>

   4 × 3 = 12, and 12 − 1 = 11.

   </details>

2. The line *y* = −*x* + 10 falls. How high is it at *x* = 7?

   <details><summary>Working</summary>

   −*x* means −1 × *x*. So it is −7 + 10 = 3.

   </details>

3. A line is at 5 when *x* is 1, and its slope is 3. What is its height at zero?

   <details><summary>Working</summary>

   Each step to the right adds 3, so one step to the left takes 3 away: 5 − 3 = 2.

   </details>

4. Which of these lines is the steepest? *y = x + 6 / y = 3x / y = 20*

   <details><summary>Working</summary>

   The slopes are 1, 3 and 0. Steep is about the slope, and where a line sits is about its height.

   </details>

## Part 2: how wrong is a line?

### The error at one point

> **Definition**
>
> The **error** at a point is the prediction minus the real value.
>
> ```math
> e = \text{prediction} - \text{real value}
> ```
>
> Above zero means that the line is too high there. Below zero means that it is too low.

Here is Line B from the start of the lesson, *y* = 2*x* + 3, at all six points:

| Week | 0 | 2 | 3 | 5 | 6 | 8 |
|---|---|---|---|---|---|---|
| The line says | 3 | 7 | 9 | 13 | 15 | 19 |
| Measured | 4 | 6 | 10 | 12 | 13 | 21 |
| Error | −1 | 1 | −1 | 1 | 2 | −2 |

An error is measured straight up and down, and not along the shortest way to the line. The week is
known. Only the height is a guess, so only the height can be wrong.

### Why the errors are not added up

It is tempting to add the six errors and call a line good when the total is small. For Line B the
total is −1 + 1 − 1 + 1 + 2 − 2 = 0, and it is a good line.

Now take a line that ignores the week and always says 11, the average of the six heights. Its errors
are 7, 5, 1, −1, −2 and −10:

```math
7 + 5 + 1 - 1 - 2 - 10 = 0
```

That is a total of 0 as well, although this line is 10 cm wrong in week 8. Three points are above it
and three below, and the large errors on the two sides cancel. So a total of 0 says only that the
line is too high as much as it is too low.

### The loss

> **Definition**
>
> The **loss** is one number that says how wrong a model is on some examples. Lower is better. For a
> line, square every error and take the average:
>
> ```math
> \text{loss} = \frac{e_1^2 + e_2^2 + \dots + e_n^2}{n}
> ```
>
> *n* is the number of points. $`e_1`$, said “*e* one”, is the error at the first point, $`e_2`$ at
> the second, and so on. The small 2 above means that the error is multiplied by itself. “Mean” is
> another word for average, and books call this the **mean squared error**, or MSE.

> **Example**
>
> Line B, with the errors −1, 1, −1, 1, 2 and −2.
>
> 1. Square each one: 1, 1, 1, 1, 4 and 4. The square of −1 is −1 × −1 = 1.
> 2. Add them up: 1 + 1 + 1 + 1 + 4 + 4 = 12.
> 3. Divide by the number of points: 12 ÷ 6 = 2. So the loss is 2.

Squaring does two things:

1. **Nothing cancels.** A square is never below zero, so an error on one side cannot hide an error
   on the other.
2. **Large errors count for more.** An error of 1 adds 1, and an error of 3 adds 9. Being wrong by 3
   once is worse than being wrong by 1 three times.

The average, and not the total, makes it fair to compare 6 points with 600. Some books use the
total, or half of the average. The best line is the same for all three.

### Line A or Line B?

Now you can check your choice. Line A is *y* = *x* + 7. Its errors are 3, 3, 0, 0, 0 and −6, and
their squares are 9, 9, 0, 0, 0 and 36. The loss is 54 ÷ 6 = 9.

Line B has a loss of 2. **The line that touches none of the points is the better one.** Line A is
exactly right three times, and pays for it at the other three points.

**Try it on paper.** Take the line that you drew in Part 1, and work out its loss. Below 3 is very
good for a line placed by eye.

> **Common mistake: looking for the line that goes through the most points**
>
> In [a study of 33 school pupils](https://jse.amstat.org/v23n1/casey.pdf) who placed lines by eye,
> this was the most common rule: 13 of them used it. It counts the points that are exactly right, and
> says nothing about how far away the others are.

### Is a loss of 2 good?

You cannot tell from the 2 alone. Ask two questions:

1. **What is it measured in?** The errors are in centimetres, so their squares are in square
   centimetres. A loss of 2 does not mean 2 cm off. Write the same heights in metres, and every
   error is 100 times smaller. The loss becomes 0.0002, for the same line and the same plant.
2. **What does a simple guess get?** The line that always says 11, the average, never looks at the
   week. Its squares are 49, 25, 1, 1, 4 and 100. They add up to 180, so its loss is 180 ÷ 6 = 30.
   Against 30, a loss of 2 is good. A simple guess that you compare with is called a **baseline**.

A loss of 0 is not the goal. It would need a line through all six points, and there is none. The
plant did not grow in a straight line, and the line leaves out the rest. [Part
4](#part-4-both-numbers-at-once) shows that 2 is the lowest loss that any line can have here.

**Practice**

1. A line predicts 12, and the real value is 15. What is the error?

   <details><summary>Working</summary>

   12 − 15 = −3.

   </details>

2. The errors at four points are 1, −3, 2 and 0. What is the loss?

   <details><summary>Working</summary>

   The squares are 1, 9, 4 and 0. 1 + 9 + 4 + 0 = 14, and 14 ÷ 4 = 3.5.

   </details>

3. Six points: (0, 11), (2, 7), (5, 4), (6, 5), (8, 1) and (9, 2). The first number is *x* and the
   second is the real value. What is the loss of the line *y* = −*x* + 10?

   <details><summary>Working</summary>

   The line says 10, 8, 5, 4, 2 and 1. The errors are −1, 1, 1, −1, 1 and −1. Every square is 1, and
   the average of six ones is 1.

   </details>

4. Ten points. Line P goes exactly through six of them, and has a loss of 8. Line Q touches none,
   and has a loss of 1.5. Which one fits the points better? *Line P / Line Q / They are equally
   good*

   <details><summary>Working</summary>

   Line Q. With six errors of 0, the other four squares of Line P add up to 8 × 10 = 80.

   </details>

5. A friend says: “My model has a loss of 5.” What do you think of it? *It is good / It is bad / You
   cannot tell yet*

   <details><summary>Working</summary>

   Ask what it is measured in, and what loss the average has on the same data. If the average has 400,
   then 5 is very good. If the average has 4, the model is worse than always saying the average.

   </details>

## Part 3: a better slope

### Try both sides

You can now say which of two lines is better. That is enough to let a program find a good one. Start
with any line, try one a little different, and keep the better of the two.

To begin with, change only the slope. The height at zero stays at 3, so the line turns around the
point (0, 3). For now that 3 is a gift, and [Part 4](#part-4-both-numbers-at-once) takes it away
again.

> **Example**
>
> Start with slope 0, a flat line, and use steps of 1. Each row has three losses: one step lower, the
> line you have, and one step higher.
>
> | Slope now | A step lower | Now | A step higher | So |
> |---|---|---|---|---|
> | 0 | 209 | 94 | 25 | go up to 1 |
> | 1 | 94 | 25 | 2 | go up to 2 |
> | 2 | 25 | 2 | 25 | stay |
>
> In the last row neither side is better, so the search is over. It found the slope 2 without being
> told.

To check one of them, take slope 1. The line says 3, 5, 6, 8, 9 and 11, and the errors are −1, −1,
−4, −4, −4 and −10. The squares add up to 1 + 1 + 16 + 16 + 16 + 100 = 150, and 150 ÷ 6 = 25.

**Try it on paper.** Do the first row of the table yourself: work out the loss for the slopes −1, 0
and 1, and compare.

If a step higher or lower has the same loss as the line you have, stay where you are. Equal is not
better, and a search that moves for it can go back and forth for ever.

### Why it stops in the right place

Here is the loss for more slopes, with the height at zero still at 3:

| Slope | 0 | 1 | 1.5 | 2 | 2.5 | 3 | 4 |
|---|---|---|---|---|---|---|---|
| Loss | 94 | 25 | 7.75 | 2 | 7.75 | 25 | 94 |

The losses go down to one lowest place and up again on the other side. Drawn as a picture they make
a U. As long as you are more than half a step from the lowest place, one side is lower, and the
search keeps moving. When neither side is lower, you are at the bottom, to within half a step.

<details><summary>The proof: why it is a U</summary>

Look at the point in week 8. With slope *m* the line says 8*m* + 3 there, and the plant was 21, so
the error is 8*m* − 18. Its square is 0 at *m* = 2.25, and grows on both sides, faster and faster.
That is a U. Every other point gives a U of its own, except week 0, which does not care about the
slope and always adds 1.

To take the average, multiply each square out and collect the parts. For these six points and the
height 3 that gives

```math
\text{loss} = 23 m^2 - 92 m + 94
```

which is the same as

```math
\text{loss} = 2 + 23 (m - 2)^2
```

because (*m* − 2)² is *m*² − 4*m* + 4, and 23 of those are 23*m*² − 92*m* + 92. The 2 makes it 94.

The 23 is the average of the squared weeks: (0 + 4 + 9 + 25 + 36 + 64) ÷ 6 = 23. Check it with slope
1: 2 + 23 × 1 = 25, as in the table. And with slope 0: 2 + 23 × 4 = 94.

Such a U is the same on both sides of its lowest point. If that point were more than half a step
away, the neighbour on that side would be closer to it than you are, and lower. So where the search
stops, the best slope is at most half a step away.

</details>

### The size of a step

Start at slope 0.5 and use steps of 1. The search goes to 1.5, with a loss of 7.75, and looks at
2.5. That has 7.75 too, so it stops, half a step away from the best slope. With steps of 0.5 it goes
on to 2.

Small steps end closer and take longer. From 0 to 2 is two moves of 1, or two hundred moves of 0.01.
A common answer is to start with large steps, and to halve them each time the search stops.

> **Common mistake: “it stopped, so this is the best line”**
>
> It is the best slope **for that height**. Hold the height at zero at 11 instead, and the same search
> stops at slope 1, with a loss of 25. The losses on its two sides are 30 and 66. Nothing is wrong
> with the search. It was never allowed to touch the 11.

**Practice**

1. The loss now is 14. One step higher it is 9, and one step lower it is 21. What does the search
   do? *One step higher / One step lower / Stay*

   <details><summary>Working</summary>

   The lowest of 21, 14 and 9 is 9, and that is the slope one step higher.

   </details>

2. The loss now is 6. One step higher it is 6 as well, and one step lower it is 10. What does the
   search do? *One step higher / One step lower / Stay*

   <details><summary>Working</summary>

   Nothing is lower than 6, so it stays. The best slope is then exactly halfway between the two equal
   ones.

   </details>

3. Two points, (1, 2) and (2, 6), and a height at zero of 0. The slope is 2, and the step is 1. What
   is the slope after one move?

   <details><summary>Working</summary>

   Slope 2 has the errors 0 and −2, and a loss of 4 ÷ 2 = 2. Slope 3 has 1 and 0, and 1 ÷ 2 = 0.5.
   Slope 1 has −1 and −4, and 17 ÷ 2 = 8.5. The lowest is at slope 3.

   </details>

4. A search with steps of 1 stops at slope 4. The best slope for this height may be another one. How
   far from 4 can it be, at most?

   <details><summary>Working</summary>

   Half a step: it is somewhere between 3.5 and 4.5. Further away than that, a neighbour of 4 would be
   closer to it, and lower.

   </details>

## Part 4: both numbers at once

### Where the search gets stuck

The height 3 was a gift, and with real data nobody hands it over. So let the program change both
numbers, in steps of 1. It takes turns: one step of the slope if that helps, then one step of the
height if that helps, until neither does.

A fair place to start is the flat line at the average, 11:

| Line | y = 11 | y = x + 11 | y = x + 10 | y = x + 9 | y = x + 8 | y = x + 7 |
|---|---|---|---|---|---|---|
| Loss | 30 | 25 | 18 | 13 | 10 | 9 |

There it stops. Slope 0 would give 46 and slope 2 would give 18. Height 6 would give 10, and height
8 would give 10. All four are worse than 9, and yet you know a line with a loss of 2. The search is
stuck, and the line it is stuck at is an old friend: *y* = *x* + 7 is Line A.

Here is a map of the loss. Every number in it is one line. Line A and Line B are in bold:

| Height in week 0 | slope 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| 11 | 30 | 25 | 66 | 153 | 286 |
| 10 | 31 | 18 | 51 | 130 | 255 |
| 9 | 34 | 13 | 38 | 109 | 226 |
| 8 | 39 | 10 | 27 | 90 | 199 |
| 7 | 46 | **9** | 18 | 73 | 174 |
| 6 | 55 | 10 | 11 | 58 | 151 |
| 5 | 66 | 13 | 6 | 45 | 130 |
| 4 | 79 | 18 | 3 | 34 | 111 |
| 3 | 94 | 25 | **2** | 25 | 94 |
| 2 | 111 | 34 | 3 | 18 | 79 |
| 1 | 130 | 45 | 6 | 13 | 66 |

The map shows what is wrong. The low losses lie along a slanted valley, and the search can only go
straight across or straight up and down. With steps of 1, the only way from Line A to something
better is to raise the slope by 1 and lower the height by at least 2, in the same move.

The reason is the place where the line turns. Raise the slope by 1 and keep the height in week 0,
and the line goes up by 4 in week 4 and by 8 in week 8. It leaves the points behind. The two numbers
get in each other’s way: a better slope needs another height before it shows that it is better.

### Turn the line around its middle

So turn it where the points are. The average week is (0 + 2 + 3 + 5 + 6 + 8) ÷ 6 = 4. Describe the
line by its slope *m* and by *h*, its height in week 4:

```math
\text{prediction} = h + m (x - 4)
```

> **Example**
>
> Take *h* = 11 and *m* = 2. Week 6 is two weeks after the middle, so the line says 11 + 2 × 2 = 15.
> Week 0 is four weeks before it, so the line says 11 + 2 × −4 = 3. It is Line B again, written
> another way.

Now a change of slope leaves the height in week 4 alone. Start from the same flat line, and the
losses are 30, 9 and 2. Two moves, and it is there.

Here is the same map, with the height measured in week 4:

| Height in week 4 | slope 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| 15 | 46 | 25 | 18 | 25 | 46 |
| 14 | 39 | 18 | 11 | 18 | 39 |
| 13 | 34 | 13 | 6 | 13 | 34 |
| 12 | 31 | 10 | 3 | 10 | 31 |
| 11 | 30 | **9** | **2** | 9 | 30 |
| 10 | 31 | 10 | 3 | 10 | 31 |
| 9 | 34 | 13 | 6 | 13 | 34 |
| 8 | 39 | 18 | 11 | 18 | 39 |
| 7 | 46 | 25 | 18 | 25 | 46 |

The valley stands up straight, and every way down leads to the same place. We tried 741 starting
lines with whole numbers, and all of them arrive.

> **Fact**
>
> For these six points, the loss of a line with slope *m* and height *h* in week 4 is
>
> ```math
> \text{loss} = 2 + 7 (m - 2)^2 + (h - 11)^2
> ```
>
> A square is never below zero, so the loss is never below 2. It is 2 only when *m* = 2 and *h* = 11,
> and that is Line B. **No line does better.**

Check it with Line A. Its slope is 1, and in week 4 it is at 4 + 7 = 11. The fact says
2 + 7 × 1 + 0 = 9, which is the loss you worked out in [Part 2](#part-2-how-wrong-is-a-line). Each
parameter now has a part of its own, so it can be improved without looking at the other.

<details><summary>The proof: where the three parts come from</summary>

Write *r* for the errors of Line B: −1, 1, −1, 1, 2 and −2. The line with *m* and *h* is higher than
Line B by *h* − 11 everywhere, and by another *m* − 2 for each week after week 4. So its error at a
point is a sum of three parts:

```math
e = (h - 11) + (m - 2)(x - 4) + r
```

Square that and take the average over the six points. The three squares give (*h* − 11)², then
(*m* − 2)² times the average of (*x* − 4)², and the average of *r*². Those last two averages are
(16 + 4 + 1 + 1 + 4 + 16) ÷ 6 = 7, and 12 ÷ 6 = 2.

The products of two different parts disappear. The distances from week 4 are −4, −2, −1, 1, 2 and 4,
and add up to 0. The errors *r* add up to 0. And distance times error adds up to 0 as well:
4 − 2 + 1 + 1 + 4 − 8 = 0. That is the whole secret of the best line: its errors have nothing left
that a change of height or slope could take away.

</details>

One part of this is true for any set of points: **the best line always goes through the average
point**, here week 4 and 11 cm. So nobody has to search for the height in the middle. It is the
average of the real values.

> **Common mistake: expecting smaller steps to cure it**
>
> They help, and they do not cure it. From the flat line, the first search stops at a loss of 9 with
> steps of 1, and at 3.75 with steps of 0.5. Halve the step each time it stops, and the loss goes
> 2.44, 2.11, 2.03, closer and closer to 2. Turning the line around its middle gets there in two
> moves.

The idea is older than computers. In 1760 Roger Boscovich showed how to find a line for five
measurements of the Earth by turning it around their centre. He added up the sizes of the errors and
not their squares. Squares were published 45 years later, by Adrien-Marie Legendre.

**Practice**

1. A line has slope 4, and it is at 9 when *x* is 3. What is its height at zero?

   <details><summary>Working</summary>

   Three steps to the left take away 3 × 4 = 12, and 9 − 12 = −3.

   </details>

2. Another set of points has its middle at *x* = 5, and its loss is 1 + 10(*m* + 1)² + (*h* − 5)².
   Give the best slope, the best height in the middle, and the loss there.

   <details><summary>Working</summary>

   Both brackets have to be 0. That needs *m* = −1 and *h* = 5, and then the loss is 1. This is the
   line *y* = −*x* + 10 from the practice in Part 2.

   </details>

3. A search that changes both numbers has stopped. What do you know for certain? *The line is the
   best one / No single step makes it better / The loss is 0*

   <details><summary>Working</summary>

   Stopping means that none of the steps it is allowed to take lowers the loss. Whether there is
   something better further away is another question.

   </details>

## Part 5: in machine learning

### A line on real measurements

The plant was made up. This is not: the carbon dioxide in the air at Mauna Loa in Hawaii, measured
by NOAA, the weather and ocean service of the United States. The unit is parts per million, so
401.01 means that about 401 of every million molecules in dry air are carbon dioxide. To turn the
line around its middle, the years are counted from 2020.

| Year | 2015 | 2017 | 2019 | 2021 | 2023 | 2025 |
|---|---|---|---|---|---|---|
| Years from 2020 | −5 | −3 | −1 | 1 | 3 | 5 |
| Measured | 401.01 | 406.76 | 411.65 | 416.41 | 421.08 | 427.35 |

The average is 414.04, so that is the height in the middle. The same search, with small steps, finds
a slope of 2.56. The loss of that line is 0.16, against 76.80 for somebody who always says 414.04.
And here the slope says something about the world: in these years carbon dioxide went up by roughly
2.6 parts per million a year.

For 2026, six years from the middle, the line says 414.04 + 2.56 × 6 = 429.40. That measurement was
not out yet when this page was written, on 2 January 2027. [Look it
up](https://gml.noaa.gov/ccgg/trends/data.html), and work out the error.

### Where a line stops being true

The same line can be asked about 1960. That is 60 years before the middle, so it says
414.04 + 2.56 × −60 = 260.44. NOAA’s table has the real value: 316.91. The line is more than 56 too
low. Its loss was tiny, and it knew nothing about 1960, when carbon dioxide rose more slowly.

> **Common mistake: using a line far away from its points**
>
> A low loss says that the line fits the points it was given. It says nothing about places without
> points. Line B gives the plant a height of −1 cm two weeks before the first measurement, and 1,043
> cm after ten years, which is week 520.

A line that fits also does not say what causes what. If *y* = 2*x* fits some points exactly, then
*x* = *y* ÷ 2 fits them exactly too. The points cannot tell you which of the two comes first.

### What is left after training

Finding the parameters is called **training**. When it is over, this model is two numbers. It does
not keep the six points and does not look anything up. Slope 2 and height 3 are enough to say
2 × 10 + 3 = 23 for week 10, which nobody measured.

### From two parameters to billions

A large language model is the kind of program behind a chatbot. It is trained with the same loop
that you have seen: predict, measure the loss, change the parameters, and do it again. This is what
is different:

|  | The line | A large language model |
|---|---|---|
| **Parameters** | 2 | 175 billion in GPT-3, from 2020, and more in some later models |
| **It predicts** | a height | the next piece of a text |
| **The loss** | the average squared error | how surprised the model is by the piece that really came |
| **It looks at** | all six points, every time | a small part of its text, and another part the next time |
| **A move** | try both sides of one parameter | work out a direction for every parameter, and change all of them at once |

Trying both sides cannot work there. It takes two losses for every parameter, so trying each of 175
billion once takes 350 billion losses. There is a far cheaper way: one run backwards through the
calculation tells, for every parameter at once, whether a little more or a little less of it lowers
the loss. All of that costs less than working out the loss six times. Phase 1 builds the maths for
it, and Phase 3 builds the program.

**Practice**

1. A line has been trained on a million points. How many numbers does the finished model have to
   keep?

   <details><summary>Working</summary>

   The slope and the height at zero. That is true for ten points and for a million.

   </details>

2. A model has 100 parameters. How many losses does it take to try one step to both sides of each of
   them?

   <details><summary>Working</summary>

   Two for each parameter: 2 × 100 = 200.

   </details>

3. A child was 100 cm tall at the age of 4, 112 cm at 6, and 124 cm at 8. The line *y* = 6*x* + 76
   goes through all three. For the age of 30 it says 256 cm. What went wrong? *The sum is wrong /
   The line is used too far from its points / The loss was not 0*

   <details><summary>Working</summary>

   Children stop growing, and no point between 4 and 8 can show that. The loss is 0 and the prediction
   is useless.

   </details>

## Part 6: in Python

### The Python you need

This is all the Python that the exercises need. If you have programmed in any language, most of it
will look familiar. The examples are about other problems, so that the exercises are still yours to
solve.

**Sums** look as they do on paper, apart from two signs:

```python
7 - 2         # 5
7 * 2         # 14     a star to multiply
7 / 2         # 3.5    a slash to divide
```

Python skips everything after a `#`. It is a note for people, and here it says what the line gives.
To see it on your own screen, put the line inside a print: `print(7 * 2)`.

**A function** has a name, takes some values in, and gives one back with `return`:

```python
def with_tip(price):
    tip = price / 10
    return price + tip

with_tip(40)    # 44.0
```

The spaces at the start of a line are part of the program. They say what belongs inside. Use four
for each level. Without the `return`, the function would do its sum, throw it away and give back
`None`, which means “nothing”.

**A list** holds several values in order. A loop goes through them, and `append` puts one more at
the end:

```python
degrees = [12, 20, 31]

warm = []                  # an empty list
for d in degrees:          # d is 12, then 20, then 31
    if d > 15:
        warm.append(d)

warm            # [20, 31]
degrees[0]      # 12       Python counts places from 0
len(degrees)    # 3
sum(degrees)    # 63
```

**Two lists side by side** go through a loop together with `zip`:

```python
names = ["Ana", "Ben", "Chen"]
ages = [31, 27]

for name, age in zip(names, ages):
    print(name, age)       # Ana 31, then Ben 27
```

Look at what happened to Chen. `zip` stops at the end of the shorter list, and does not say a word
about it.

**Refusing** is often better than a wrong answer that nobody notices. This stops the program and
shows your message:

```python
if price < 0:
    raise ValueError("a price cannot be below zero")
```

**A loop that runs until something happens** starts with `while`. Cut a ribbon of 100 cm in half
until the piece is 10 cm or shorter:

```python
ribbon = 100
cuts = 0
while ribbon > 10:
    ribbon = ribbon / 2
    cuts = cuts + 1

print(cuts, ribbon)        # 4 6.25
```

If nothing inside the loop changes the ribbon, it never ends. Press Ctrl and C to stop a program
like that. In an exercise you will not need to: the tests notice by themselves when a loop never
ends, and tell you.

A `return` leaves the function at once, also from the middle of a loop:

```python
def first_above(limit, numbers):
    for n in numbers:
        if n > limit:
            return n
    return None

first_above(15, [12, 20, 31])    # 20, and it never looks at 31
```

**A comparison** is a value too, `True` or `False`, and a function can return it:

```python
7 > 3         # True
7 == 3        # False    equal: two signs to ask, one sign to store
7 != 3        # True     not equal
```

**Powers** have two traps:

| In Python | What it gives |
|---|---|
| 5 ** 2 | 25, which is 5 squared |
| 5 ^ 2 | 7. This sign is not a power in Python, and with whole numbers there is no error to warn you. |
| -5 ** 2 | −25, because the power comes before the minus. Written as `(-5) ** 2` it is 25. A variable that holds −5 is safe: `d ** 2` is 25. |

**Practice**

1. What is `n` when this loop is over?

   ```python
   n = 3
   while n < 20:
       n = n * 2
   ```

   <details><summary>Working</summary>

   3, 6, 12, 24. At 24 the question “is it below 20?” has the answer no, and the loop ends.

   </details>

2. How many times does this loop go round?

   ```python
   for a, b in zip([1, 2, 3, 4], [5, 6]):
       print(a, b)
   ```

   <details><summary>Working</summary>

   Twice: 1 with 5, and 2 with 6. Nothing tells you about the 3 and the 4.

   </details>

3. What does `double(9)` give back? *18 / None / 9*

   ```python
   def double(n):
       n * 2
   ```

   <details><summary>Working</summary>

   There is no `return`, so it gives back `None`. This is one of the most common mistakes, and the
   tests tell you when it happens.

   </details>

### How to do an exercise

If you have not set up your computer yet, the [Setup
page](https://nikhilpatel2019.github.io/ml-from-scratch/#setup) has the commands. Then open
`lessons/01-foundations/00-fit-a-line/exercises.py` in your editor. It has seven functions, and each
one looks like this:

```python
def predict(slope: float, height: float, x: float) -> float:
    """EXERCISE 1 — what the line says for one x.
    ...
    """
    raise NotImplementedError("exercise 1")
```

The words after each colon, and after the arrow, are notes for the reader. This function expects
three numbers, and gives one back. A `float` is a number that may have decimals, and `list[float]`
is a list of them. Python does not check any of it. The text between the triple quotes says what the
function must do. In its examples an arrow means “gives”. The last line holds the place for your
code. Take it out, and write yours.

Then run the tests in the terminal:

```
progress 1.0
```

Every exercise gets one line. `TODO` means that it is not written yet, or that it is waiting for one
that is not. `PASS` means that it works. `FAIL` comes with the reason:

```
[FAIL]  1  predict — what the line says for one x  — expected 10, got -5. The slope and the height have changed places
[TODO]  2  predict_all — what the line says for every x  — not written yet
```

A failed test is information, and nobody gets through this course without plenty of them. Read what
was expected and what came, and work the same case out on paper. To see what your function is doing,
put a `print` inside it, or print what it gives, in a new line at the end of the file:
`print(predict(2, 3, 4))`. Take that line out again afterwards. If it stops with an error, no test
can run. Write one function at a time, in order, because the later ones use the earlier ones.

### Now write it

1. Watch the short film in [watch.md](watch.md), if you like to hear it once more from somebody else.
2. Write the seven functions in [exercises.py](exercises.py). Each one says what goes in and what has
   to come out.
3. Run `progress 1.0` until all seven pass.
4. Run `python lessons/01-foundations/00-fit-a-line/exercises.py`, and see what your own code makes
   of the real measurements from Part 5.
5. Answer the questions in [notes.md](notes.md) in your own words. The rest of [watch.md](watch.md) is for
   after that.

### Check yourself

You have finished this lesson when you can answer these without looking anything up:

- A line has a slope and a height at zero. What does each of them do to the picture when you change
  it?
- The errors of a line add up to 0. What do you know about the line, and what do you not know?
- Why are the errors squared? Give two reasons.
- Somebody tells you that their model has a loss of 12. Which two questions do you ask?
- The search has stopped. What is certain now, and what is not?
- Why is it easier to find a line by turning it around the middle of the points than around week 0?
- What is the same when a large language model is trained, and why can it not try both sides of
  every number?

### A question for next time

A line takes one number in. A house has a size, a number of rooms and an age, and a text has
thousands of words. How do you hand all of that to a model at once? Lesson 1.1 puts many numbers into
one list, and finds out what you can do with such a list.
