# Phase 2 — Classical Machine Learning

*where every core concept is easiest to see*

Most industry ML is still this. It is also where loss, overfitting, evaluation and regularisation are visible in two dimensions, before deep learning hides them behind a billion parameters.

**Milestone:** Take a raw, messy CSV to a validated and honestly-evaluated model, and defend every choice you made.

---

## Lessons

| | Lesson | What it covers | |
|---:|---|---|---|
| `2.1` | What learning is | Data, model, loss, optimiser: the recipe under every model here. And the two habits that keep it honest, a test set and a baseline. | planned |
| `2.2` | Linear regression from scratch | Both routes: the exact solution, and gradient descent. Why squared error is the natural loss when the noise is normal. | planned |
| `2.3` | Making training work | Scaling the features, choosing a learning rate, learning from small batches, and finding out why a model will not train. | planned |
| `2.4` | Logistic regression | From a number to a yes or no: the sigmoid, the line between the two classes, and cross-entropy. | planned |
| `2.5` | Softmax and many classes | Choosing one of many: softmax, cross-entropy, and the temperature that makes a model bold or careful. | planned |
| `2.6` | Overfitting | Why a model can look brilliant on the data it has seen and fail on the rest, and how to notice in time. | planned |
| `2.7` | Regularisation | L1 and L2: paying for large weights, and why that helps on data the model has not seen. | planned |
| `2.8` | Evaluation | Accuracy misleads. Precision, recall, ROC and calibration, for the whole group and for each part of it, and how sure you can be of a difference. | planned |
| `2.9` | Features, pipelines and leakage | Messy data into numbers with scikit-learn, and the most common serious bug in applied machine learning. | planned |
| `2.10` | Decision trees and forests | A model made of questions, why one tree is unreliable, and why many are not. | planned |
| `2.11` | Boosting | Trees that each correct the ones before: the usual winner on tables of data. | planned |
| `2.12` | Clustering | Finding groups when nobody has labelled anything, and being honest about whether they are there. | planned |
| `2.13` | Eigenvectors | The directions a matrix stretches without turning, found by applying it again and again. | planned |
| `2.14` | PCA | Describe the same data with fewer numbers, and measure what was lost. | planned |
| `2.15` | Capstone: end to end | A real, messy dataset from raw file to evaluated model, with every decision written down and defended. | planned |

---

Run `progress` from the repository root to see where you are.

[← Phase 1: Foundations](../01-foundations) · [Roadmap](../../ROADMAP.md) · [Phase 3: Deep Learning →](../03-deep-learning)
