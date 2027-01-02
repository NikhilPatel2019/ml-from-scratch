# What beginners get wrong

Wrong beliefs to teach against, with a small example that shows each one is wrong. `/research-lesson`
starts from here. Put a belief in a lesson in three places: a sentence that names it and says why it is
not so, a practice question that offers it as a choice, and a test whose numbers tell it from the
right way.

Collected on 2 January 2027, and the numbers were checked, on NumPy 2.5.2 where a
library is involved, unless the row says otherwise. A name in the last column is a source that reports
the belief or the behaviour; the example is usually ours.
**Judgement** means that no source was found. Almost every study is of school or university students,
so what it says about an adult learning alone is a guess.

What the studies agree on: **people can do the sum and not know what it means.** Of 423 students
finishing a third physics course, 78% could work out a dot product from lengths and an angle, and 33%
could say what it was. Tests check the sum. So each lesson needs a few questions that code cannot
answer: predict it, draw it, or say what the number means.

## 1.0 Fit a line by hand

In [its fact sheet](lessons/1.0.md#mistakes-beginners-make), with the sources.

## 1.1 Vectors and the dot product

| Wrong belief | What shows it | Source |
|---|---|---|
| The dot product is a vector | (1,3)·(5,0) = 5. 27% of students answered with a vector equivalent to (5,3) | TUV item 8 |
| The dot product is the length of an arrow between the two | (1,0)·(0,1) = 0, yet there is plenty of space between them | TUV item 3 (27%) |
| (1,1) has length 1 | Its length is √2 ≈ 1.414; the unit vector is (0.707, 0.707) | TUV item 2 (33%) |
| A bigger dot product means more alike | (1,1)·(1,1) = 2 but (1,1)·(10,0) = 10. Cosines: 1 and 0.707 | Judgement |
| A cosine of identical vectors is exactly 1 in code | Cosine of (1,1,1) with itself printed 1.0000000000000002, which breaks `acos` | Judgement |
| Cosine measures similarity of meaning whatever the vectors | Some trained embeddings can be rescaled without changing predictions while their cosines change | STECK |

## 1.2 Vector geometry

| Wrong belief | What shows it | Source |
|---|---|---|
| Small distance and small angle are the same thing | (1,0) and (100,0): angle 0°, distance 99. (1,0) and (0,1): angle 90°, distance 1.41 | Judgement |
| A cosine of 0.5 means half the angle, 45° | It means 60°. Cosine 0.25 means 75.5° | Judgement |
| Projection is symmetric | a=(3,4), b=(5,0). a onto b = (3,0); b onto a = (1.8, 2.4) | Judgement |
| A longer target gives a longer projection | (3,4) onto (5,0) and onto (10,0) are both (3,0) | Judgement |
| The angle of (−3,4) is 90° + 53.13° = 143.13° | It is 126.87° | TUV item 17 (15%) |
| Opposing arrows always fight, whatever the operation | On a line, 3 − (−2) = 5, not 1 | CARLESCHI |
| `cos` takes degrees | `np.cos(60)` = −0.952, not 0.5 | Judgement |
| A cosine of 0.98 means almost the same direction | The arrows are 11.5° apart | Judgement |
| The part of a along b is b itself | (3,4) along (2,1) is (4,2), and not (2,1) | CRAIG |
| A projection is the dot product, or a length | For the same two, 10 is the dot product and 4.47 the length. The projection is the vector (4,2) | CRAIG |
| (−3,3) − (−2,−2) is (−1,1) | It is (−1,5) | TUV item 13 (26%) |
| A distance is the two sides added, or one length minus the other | From (2,1) to (8,4): 6 and 3 are 9 steps, and 6.71 straight. (6,0) and (0,6) are equally long, and 8.49 apart | Judgement |
| Units do not matter for a distance | From (80,3), (80,1) is nearer than (85,3). In tens of m² it is the other way round | VMLS |
| A wrong cosine would stop the program | `nan` goes on, and `sorted` leaves [0.4, nan, 0.1] as it is | Worked out |
| The smaller the tolerance, the safer | 1e−20 refuses a right angle that came out as 5.6e−17 | DAWSON |

CRAIG, VMLS and DAWSON are in [its fact sheet](lessons/1.2.md#sources).

## 1.3 Matrices as data

| Wrong belief | What shows it | Source |
|---|---|---|
| `axis=0` gives one answer for each row | [[1,2,3],[4,5,6]].sum(axis=0) = [5,7,9]; axis=1 gives [6,15] | Judgement |
| If it runs, the shapes were right | (3,) minus (3,1) gives (3,3). For equal values 1,2,3 the mean squared error comes out 1.33, not 0 | NUMPY |
| Row means subtract row by row | [[1,2],[3,4]] minus its row means gives [[−0.5,−1.5],[1.5,0.5]]. With `keepdims` it is [[−0.5,0.5],[−0.5,0.5]]. On a 2×3 matrix it raises an error, so a square test hides the bug | NUMPY |
| `.T` turns a 1-D array into a column | Shape (3,) stays (3,) | NUMPY |
| Reshape and transpose are the same | The 2×3 above: reshape(3,2) = [[1,2],[3,4],[5,6]]; transpose = [[1,4],[2,5],[3,6]] | Judgement |
| `*` is matrix multiplication | [[1,2],[3,4]]: `*` gives [[1,4],[9,16]]; `@` gives [[7,10],[15,22]] | CS231N, QUICKSTART |
| The first axis is as long as a row | [[1,2,3],[4,5,6]] has shape (2,3). Axis 0 has two places, because it counts the rows | TUTOR |
| A slice is a copy, as with a list | Take row 0, put 99 in it, and the table has the 99 too | LIST, INDEXING |
| `X[:][0]` is the first column | It is the first row, because `X[:]` is the whole table again | Judgement |
| `argsort` gives each number its rank | 40, 10, 30 gives [1,2,0], the places to pick from. The ranks are [2,0,1] | RANKS |
| The array version does less arithmetic | 10,000 rows of 100 times one vector are 1,000,000 multiplications in both | FAST |

Names in the last column that are not in the list below are sources in
[its fact sheet](lessons/1.3.md#sources).

## 1.4 Matrices as transformations

| Wrong belief | What shows it | Source |
|---|---|---|
| Order does not matter | R is a quarter turn, [[0,−1],[1,0]]. D makes x twice as big, [[2,0],[0,1]]. (3,1) becomes (−2,3) if it is turned first, and (−1,6) if it is stretched first | Judgement |
| Any tidy rule is linear | f(x)=2x+1: f(1)+f(1)=6 but f(2)=5. So Wx+b is not linear when b≠0 | Judgement |
| Columns are data, not landing places | The columns of R, (0,1) and (−1,0), are where (1,0) and (0,1) land | Judgement |
| Transpose always undoes a matrix | True for R. For D, the transpose is D, and D twice gives (4,0), not (1,0) | Judgement |
| Two linear layers are more powerful than one | Multiply by 2 then 3 is multiply by 6 | Judgement |
| Linear means turning, stretching or mirroring, and nothing else | The lean [[1,1],[0,1]] leaves (1,0) alone and moves (0,1). A recipe table turns nothing at all | MOLINA, interviews |
| A matrix moves one arrow | The same matrix sends (1,0), (0,1) and (3,1) to three places | MOLINA, interviews |
| The two landing places are two facts among many | They fix all the others: (4,2) is 4 of the first and 2 of the second | DORIER |
| f(0) = 0, so it is linear | ReLU, \|x\| and x² all leave 0 where it is | GATECH |
| It passed on one pair, so it is linear | ReLU passes the adding rule for half of all random pairs of numbers | Worked out |
| One of the two rules is enough | The median keeps the scaling rule. But (1,2,9) and (9,2,1) have 2, and their sum (10,4,10) has 10 | Worked out |
| Trying orders until the picture looks right is a method | Two mistakes can cancel, and a later change breaks it | CAIRO |

Names that are not in the list below are in [its fact sheet](lessons/1.4.md#sources).

One belief is left out on purpose, because exercise 6 asks the learner to find it out: how the order of two moves is
written.

## 1.5 Systems, inverses, and rank

| Wrong belief | What shows it | Source |
|---|---|---|
| 0 = 0 means no solution, or x = 0 | x+2y=3, 2x+4y=6 reduces to 0=0: endless solutions, such as (3,0) and (1,1) | SMITH |
| 0 = 1 means an arithmetic slip | x+2y=3, 2x+4y=7: no solution | SMITH |
| Three lines crossing in pairs have three solutions | x=0, y=0, x+y=1 form a triangle and share no point | SMITH (Oktac) |
| Small determinant means nearly singular | 0.1 × the 10×10 identity has determinant 10⁻¹⁰ and inverts perfectly | Judgement |
| If a solver returns, the answer is trustworthy | Rows (1,1), (1,1.001): right side (2,2) gives (2,0); (2,2.001) gives (1,1) | Judgement |
| Invert by taking 1 over each entry | Inverse of [[1,2],[3,4]] is [[−2,1],[1.5,−0.5]] | Judgement |
| Rank is the number of rows | [[1,2,3],[4,5,6],[7,8,9]] has rank 2 | Judgement |

## 1.6 Functions and slopes

| Wrong belief | What shows it | Source |
|---|---|---|
| The slope is positive where the function is positive | x² at −2: value 4, slope −4 | MURPHY (Nemirovsky and Rubin) |
| The derivative is the tangent line | For x² at 3 the line is y=6x−9; the derivative there is the number 6 | PARK |
| A tangent touches the curve only once | x³ at 1 has tangent y=3x−2, which also meets the curve at x=−2 | MURPHY (Tall) |
| Slope between two points equals slope at a point | x² from 1 to 3: 8/2 = 4. At 1 the slope is 2 | Judgement |
| A smaller h is always better | Slope of x² at 3: h=10⁻⁵ gives 6.00001; h=10⁻¹⁶ gives 0.0 | Judgement |
| 2x is just a symbol, not twice as far from 0 | x=1.5 puts 2x at 3. 39 of 76 students could not place 2x on a line | MURPHY (Pence) |

## 1.7 Derivative rules

| Wrong belief | What shows it | Source |
|---|---|---|
| f and f′ go up and down together | x² from −2 to −1: f falls 4→1, f′ rises −4→−2 | PARK (5 of 12) |
| f′(x) and f′(3) are the same object | f′(x)=2x is a rule; f′(3)=6 is a number | PARK |
| Derivative of a product is the product of derivatives | x²·x³ at 1: true answer 5, wrong method 2·3=6 | Judgement |
| A constant added on survives | x²+7 at 3 has slope 6, not 13 | Judgement |

## 1.8 Exponentials and logarithms

| Wrong belief | What shows it | Source |
|---|---|---|
| Power rule works on eˣ | At 0 the wrong rule x·eˣ⁻¹ gives 0; the true slope is 1 | Judgement |

## 1.9 The chain rule

The example is (3x+1)² at x = 1, where the slope is 24.

| Wrong belief | What shows it | Source |
|---|---|---|
| Forget the inner slope | Gives 8; true answer 24 | Judgement |
| Evaluate the outer slope at x instead of at the inner value | 2·1·3 = 6; should be 2·4·3 = 24 | Judgement |
| Order of functions does not matter | (3x+1)² = 16 but 3x²+1 = 4 at x=1 | Judgement |
| Slopes add along a chain | ×2 then ×3 has slope 6, not 5 | Judgement |
| Two routes multiply, or the second overwrites the first | x²+3x at 2: routes give 4 and 3, total 7 | CS231N (add at forks) |

## 1.10 Partial derivatives and the gradient

| Wrong belief | What shows it | Source |
|---|---|---|
| The gradient is an arrow up the slope in 3D | For f(x,y) it has two numbers and lies on the flat map | OSU |
| It points at the summit, or minus it points at the minimum | x²+10y² at (10,1): downhill is (−20,−20), the minimum lies along (−10,−1) | OSU |
| Each arrow you pick has its own gradient | At one point there is one gradient; slopes in different directions come from it | OSU |
| A longer arrow means a steeper slope | Gradient (3,4): steepest slope 5 for a step of length 1. An arrow of length 10 does not change that | OSU |
| One-variable slope ideas transfer unaided | xy at (2,5): slope in x is 5, in y is 2. "The slope" has no single answer | TRIGUEROS |
| Gradient zero means lowest point | x²−y² at (0,0) is a saddle | Judgement |

## 1.11 Gradient descent

Unless a row says otherwise, the loss is w², its slope is 2w, and the start is w = 5.

| Wrong belief | What shows it | Source |
|---|---|---|
| Confusion over which way is positive | At w=5 slope is +10, so w must go down. At −5 slope is −10, so w goes up | SEVERIN |
| Overshooting means the direction was wrong | Rate 1.0: 5, −5, 5, −5. Rate 1.1: 5, −6, 7.2, −8.64. Direction is right each time, step too long | SEVERIN (can say what, not why) |
| A smaller rate is always safer and better | Rate 0.1: 5, 4, 3.2, 2.56. Rate 0.5: 0 in one step | SEVERIN (tested skill) |
| The parameter and the loss are the same | Loss (w−3)²+2: best w is 3, best loss is 2, not 0 | SEVERIN (tested skill) |
| One rate suits all directions | x²+10y² from (10,1): at 0.11, y goes −1.2, 1.44, −1.73 while x shrinks 7.8, 6.08, 4.75 | Judgement |

## 1.12 Probability

| Wrong belief | What shows it | Source |
|---|---|---|
| Two outcomes means 50/50 | Four-colour spinner: green is 1/4, not 1/2 | SANEI |
| Independent means cannot both happen | One die, "1" and "2": cannot both happen, so knowing one tells you about the other | CPR (30.1%) |
| Past results change the next one | After five tails, heads is still 0.5 | SANEI |

## 1.13 The normal distribution and samples

| Wrong belief | What shows it | Source |
|---|---|---|
| A density cannot exceed 1 | A bell curve with spread 0.1 peaks at 3.99 | Judgement |
| A small sample looks like the population | 70% or more heads: 17% of the time in 10 flips, 0.004% in 100 | SOTOS |
| Averages spread like single values, and more so with bigger samples | One die: variance 2.92. Average of two: 1.46 | SOTOS (Chance et al.) |
| More data shrinks the spread of the data | Die spread stays 1.71. Spread of the average is 0.34 at n=25 and 0.17 at n=100 | SOTOS (related) |
| Every tool computes the same standard deviation | 2,4,6: NumPy default 1.633, with `ddof=1` 2.0 | NUMPY |
| p = 0.03 means a 3% chance the result is a fluke | It is the chance of data this extreme if nothing were going on | SOTOS (30 of 44) |
| One of many tests passing is evidence | 20 tests at 5% with nothing there: 64% chance of at least one pass | Judgement |

## 1.14 Conditional probability and Bayes

| Wrong belief | What shows it | Source |
|---|---|---|
| A test that finds 90% of the ill is right 90% of the time when it says "ill" | 1,000 people, 10 of them ill. It finds 9 of the 10, and wrongly flags 10% of the 990 who are well, which is 99. So 9 of 108 flagged people are ill: 8.3% | WEBER; CPR (base rate 16.3%) |
| A later event cannot inform an earlier one | 2 white and 2 black balls, drawn without replacement. If the second is white, the first was white with chance 1/3 | CPR (80% had difficulty) |
| Conditioning does not change the total | P(2 given even) = 1/3, not 1/6 | CPR (26.3%) |
| P(A given B) = P(B given A) | 100 spam, 80 say "free"; 900 normal, 90 say "free". P(free given spam)=0.80, P(spam given free)=80/170=0.47 | CPR (33%) |

## 1.15 Likelihood

| Wrong belief | What shows it | Source |
|---|---|---|
| Likelihood is the probability of the parameter | 7 heads, 3 tails: θ⁷(1−θ)³ has area 0.00076 over θ from 0 to 1, not 1 | MML; D2L |
| A tiny likelihood means a bad model | At θ=0.7 it is 0.0022, and that is the best possible; θ=0.5 gives 0.00098 | Judgement |
| Multiplying probabilities in code is safe | 0.5**1100 prints 0.0; the sum of logs is about −762 | D2L (same point, other numbers) |

## Later phases

| Lesson | Wrong belief | What shows it | Source |
|---|---|---|---|
| 2.2 | The loss fell, so shapes are fine | (n,) against (n,1) | NUMPY |
| 2.3 | Scale training data only, or refit on test | Error 62.80 against 0.90 in the library's own example, not rerun here | SKLEARN |
| 2.3 | Stochastic means a random direction | It is the real slope on a random sample of data | SEVERIN |
| 2.5 | Softmax depends on absolute size | (1,2,3) and (101,102,103) both give (0.09, 0.24, 0.67); (2,4,6) gives (0.02, 0.12, 0.87) | Judgement |
| 2.6 | Zero training loss is overfitting | Need the validation loss too | OVERFIT |
| 2.6 | Lower the rate to cure overfitting | Change data, model size or penalty | OVERFIT |
| 2.8 | 99% accuracy is good | 1% positives, always say no: 99%, finds none | GOOGLE |
| 2.8 | Reusing the test set is harmless | Multi-test warnings in 18.5% of notebooks | YANG |
| 2.9 | Clean the data first, then split it | 200 rows and 10,000 random features: choosing features before the split gives 0.76 accuracy on pure noise, and after it 0.5. From the library's page, not rerun here | SKLEARN |
| 2.12 | More clusters is better | Spread within clusters falls to 0 when each point is its own cluster | OVERFIT |
| 2.14 | PCA picks features | It builds mixtures of them; 61% of 18 interviewees named PCA | POSTER |
| 3.3, 3.4 | `=` instead of `+=` when a value is used twice | x²+3x at 2 loses 4 or 3 from 7 | CS231N |
| 3.6 | Softmax before the loss | 0.013 becomes 0.560 | PYTORCH |
| 4.1 | The √d is decoration | Dot products of random 64-number vectors have spread about 8 = √64 | Judgement |
| 4.1 | Weights explain the answer | Different weights, nearly same output | JAIN |

No study of learners was found for attention, softmax or backpropagation.

## Sources

| Name | What it is |
|---|---|
| TUV | [Barniol and Zavala 2013](https://www.per-central.org/items/PERCFile.cfm?ID=3633), a test of vectors, 423 students |
| CARLESCHI | [Carleschi 2016](https://events.saip.org.za/event/86/attachments/2181/2888/SAIP2016_349.pdf), adding arrows, 23 students |
| SMITH | [Smith and others 2022](https://par.nsf.gov/servlets/purl/10358121), linear systems; reports Huntley and Oktac |
| MURPHY | [A review of work on rates of change](https://mste.illinois.edu/murphy/Papers/RateOfChangeB.html), and the source for the names in brackets |
| PARK | [Park 2011](https://koreascience.or.kr/article/JAKO201116450098457.pdf), what "derivative" means to 12 students |
| TRIGUEROS | [Trigueros and Martinez-Planell 2022](https://epidemes.episciences.org/9780/pdf), functions of two variables, a review |
| OSU | [Oregon State teaching guides](https://paradigms.oregonstate.edu/act/2153), from teaching experience, without counts |
| SEVERIN | [Severin 2026](https://repository.tudelft.nl/file/File_f4fe3937-0bd0-4362-ba11-31ca9d9f450b?preview=1), gradient descent, a bachelor thesis with 15 students |
| POSTER | [TU Delft research projects](https://cse3000-research-project.github.io), read as a poster |
| CPR | [Diaz and others 2007](https://fpce.uc.pt/iase-web/documents/papers/isi56/CPM81_Diaz.pdf), conditional probability, 590 students already taught Bayes |
| WEBER | [Weber and others 2018](https://www.frontiersin.org/articles/10.3389/fpsyg.2018.01833/pdf), Bayes with counts of people |
| SANEI | A paper on chance, from the IASE satellite meeting of 2021 |
| SOTOS | [Castro Sotos and others 2007](https://lirias.kuleuven.be/retrieve/5539), statistical inference, a review |
| OVERFIT | [Valdenegro-Toro and Sabatelli 2022](https://arxiv.org/pdf/2209.03032), from teaching experience, without counts |
| YANG | [Yang and others 2022](https://par.nsf.gov/servlets/purl/10444835), leaks in 107,603 public notebooks |
| STECK | [Steck and others 2024](https://arxiv.org/html/2403.05440v1), when cosine similarity means little |
| JAIN | [Jain and Wallace 2019](https://arxiv.org/html/1902.10186); a later paper disputes how far it goes |
| MML, D2L, CS231N | [Mathematics for Machine Learning](https://mml-book.github.io/), [Dive into Deep Learning](https://d2l.ai/), [CS231n notes](https://cs231n.github.io/optimization-2/) |
| NUMPY | The manual: [broadcasting](https://numpy.org/doc/stable/user/basics.broadcasting.html), and the pages of `std`, `ndarray.T` and `linalg.solve` |
| SKLEARN, PYTORCH, GOOGLE | [Common pitfalls](https://scikit-learn.org/stable/common_pitfalls.html), [CrossEntropyLoss](https://docs.pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html), [Google's crash course](https://developers.google.com/machine-learning/crash-course) |
