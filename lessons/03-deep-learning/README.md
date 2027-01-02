# Phase 3 — Deep Learning

*build the engine before you drive it*

You will write your own automatic differentiation engine — roughly 150 lines that explain the whole of PyTorch — and train a network on it before touching a framework.

**Milestone:** An autograd engine you wrote yourself, training a network you designed yourself.

---

## Lessons

| | Lesson | What it covers | |
|---:|---|---|---|
| `3.1` | The perceptron, and why lines fail | XOR: four points that no single line can separate, and the smallest network that can. | planned |
| `3.2` | Multi-layer networks | Activations and hidden layers, and what it does and does not mean that a network can copy any function. | planned |
| `3.3` | Backpropagation by hand | The chain rule on a small network, first with single numbers and then with matrices. | planned |
| `3.4` | Build an autograd engine | A record of every calculation and one walk back through it: what PyTorch does, in miniature. | planned |
| `3.5` | Train a network on your own engine | Your code, your gradients, a real classification problem, and a loss that goes down. | planned |
| `3.6` | PyTorch | Tensors, autograd and the training loop, with nothing left to take on trust. Then the same run on a GPU. | planned |
| `3.7` | Optimisers | Momentum, RMSProp, Adam and AdamW: what problem each was invented to fix. | planned |
| `3.8` | Making deep networks trainable | Starting weights, normalisation and residual connections: three ways to keep a signal alive through many layers. | planned |
| `3.9` | Regularisation in deep learning | Dropout, weight decay, early stopping and more data, and what large networks do that the U-shaped curve does not predict. | planned |
| `3.10` | Convolutional networks | One small filter used everywhere in a picture, and what a stack of them learns. | planned |
| `3.11` | Transfer learning | Starting from a network somebody else has trained, and knowing what to freeze. | planned |
| `3.12` | Embeddings | A table that gives every word its own vector, learned because it helps with a task. | planned |
| `3.13` | A language model by counting | Predict the next letter by counting pairs, then learn the same table by gradient descent, and write with it. | planned |
| `3.14` | Recurrent networks | Reading one step at a time with a memory, and why that memory fades. The problem that attention solves. | planned |

---

Run `progress` from the repository root to see where you are.

[← Phase 2: Classical Machine Learning](../02-classical-ml) · [Roadmap](../../ROADMAP.md) · [Phase 4: Transformers and LLMs →](../04-transformers)
