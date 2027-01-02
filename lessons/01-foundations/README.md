# Phase 1 — Foundations

*the maths, built in code*

All of machine learning stands on four ideas: vectors, matrix multiplication, the derivative, and probability. Learn these properly and the rest of the field is recombination. We learn them by writing them, not by reading proofs.

**Milestone:** Minimise a function you have never seen before, from scratch, and explain every line.

---

## Lessons

| | Lesson | What it covers | |
|---:|---|---|---|
| `1.0` | **[Fit a line by hand](00-fit-a-line/)** | Machine learning in one sitting: six points, a line you move until it fits, and a number that says how wrong it is. | ready |
| `1.1` | **[Vectors and the dot product](01-vectors/)** | What a vector is, the dot product that everything else is built from, length, and cosine similarity. With the Python and NumPy you need. | ready |
| `1.2` | **[Vector geometry](02-geometry/)** | Distance, angle and projection. Why two vectors can be close by one measure and far apart by another. | ready |
| `1.3` | **[Matrices as data](03-matrices/)** | Shape, indexing, slicing, broadcasting, transpose. Thinking in two dimensions without loops. | ready |
| `1.4` | **[Matrices as transformations](04-transformations/)** | Matrix multiplication as a function that moves space. This is the one that makes neural networks click. | ready |
| `1.5` | Systems, inverses, and rank | Running a matrix backwards: when you can, when you cannot, and how to tell before you try. | planned |
| `1.6` | Functions and slopes | The derivative discovered numerically, in code, before any symbol of calculus. Then the first steps downhill. | planned |
| `1.7` | Derivative rules | Sums, multiples, powers and products: the few rules you will use for the rest of the course, each checked against a measured slope. | planned |
| `1.8` | Exponentials and logarithms | Growth that depends on how much there already is, and the question that undoes it. Why machine learning adds logs and does not multiply probabilities. | planned |
| `1.9` | The chain rule | How a change passes through one function after another. Backpropagation is this rule, used many times. | planned |
| `1.10` | Partial derivatives and the gradient | Slopes when there are many inputs, and the one direction that goes downhill fastest. | planned |
| `1.11` | Gradient descent | Write it, watch it find the lowest point, then break it on purpose and work out why it broke. | planned |
| `1.12` | Probability | Random variables, distributions, expectation and variance: the language for what you are not sure of. | planned |
| `1.13` | The normal distribution and samples | The bell curve, why averages follow it, how far a sample can mislead you, and what correlation does not say. | planned |
| `1.14` | Conditional probability and Bayes | How evidence changes a belief, worked out by counting people before any formula. | planned |
| `1.15` | Likelihood | How to choose the model that makes the data least surprising, and why its logarithm is what gets computed. | planned |

---

Run `progress` from the repository root to see where you are.

[Roadmap](../../ROADMAP.md) · [Phase 2: Classical Machine Learning →](../02-classical-ml)
