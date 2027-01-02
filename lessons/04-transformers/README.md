# Phase 4 — Transformers and LLMs

*from attention to a working GPT*

Attention derived rather than memorised, a byte-pair tokeniser you implement yourself, and a small GPT written line by line and trained on a corpus you choose.

**Milestone:** A working GPT you wrote yourself, generating text.

---

## Lessons

| | Lesson | What it covers | |
|---:|---|---|---|
| `4.1` | Attention from first principles | How one word gathers what it needs from the others: queries, keys and values, as the answer to a problem you will have met first. | planned |
| `4.2` | Many heads | Why several small attentions do better than one big one, and how to run them all at once. | planned |
| `4.3` | The transformer block | Attention, a small network, normalisation and residual connections, put together. And how a model that cannot see order is told about it. | planned |
| `4.4` | Build a GPT | The whole model, line by line, on single letters, until its loss at the start is what you predicted. | planned |
| `4.5` | Train it, and let it write | A small GPT trained on an ordinary computer, and the choices that turn its probabilities into text. | planned |
| `4.6` | Tokenisation | Text into pieces with byte-pair encoding, and the odd behaviour of large models that starts here. | planned |
| `4.7` | The modern decoder block | Take your GPT and swap its parts for the ones open models settled on: RMSNorm, rotary positions, gated units, shared keys, and a taste of experts. | planned |
| `4.8` | Training data | Where the text comes from, what has to be thrown away, and how a test set ends up in the training set. | planned |
| `4.9` | Scale and cost | Count what a model needs in memory, arithmetic and money, and predict a big run from several small ones. | planned |
| `4.10` | Measuring a language model | Reading what it really wrote, turning failures into tests, and checking the judge. Before changing the model, so that you can tell whether a change helped. | planned |
| `4.11` | Fine-tuning | Adapting a model you did not train: all of it, or a thin layer on top with LoRA. | planned |
| `4.12` | Learning from preferences and rewards | Raise the chance of what worked: the smallest policy gradient, then learning from which of two answers people prefer. | planned |
| `4.13` | Reasoning with a checker | When an answer can be checked, a model can practise. Trying many times, voting, and learning from what was right. | planned |
| `4.14` | Fast inference | Why the second word is cheaper than the first: the key and value cache, smaller numbers, and serving many people at once. | planned |
| `4.15` | Search and retrieval | Finding the right passage before answering. Lesson 1.1 comes back, with a rival: plain keywords. | planned |
| `4.16` | Agents and tools | A model, a few tools and a loop: when to stop, what to do when a tool fails, and why text from outside is not an instruction. | planned |

---

Run `progress` from the repository root to see where you are.

[← Phase 3: Deep Learning](../03-deep-learning) · [Roadmap](../../ROADMAP.md) · [Phase 5: Production and Specialisation →](../05-production)
