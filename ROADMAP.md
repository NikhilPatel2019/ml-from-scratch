# Roadmap

<!-- Written by site/build.py. Edit lessons/curriculum.json and lessons/reading-list.json instead. -->

67 lessons in 5 phases. 4 are ready, and the rest are written in order. Each lesson assumes the ones before it and nothing else.

## Phase 1: [Foundations](lessons/01-foundations)

All of machine learning stands on four ideas: vectors, matrix multiplication, the derivative, and probability. Learn these properly and the rest of the field is recombination. We learn them by writing them, not by reading proofs.

- **1.0 Fit a line by hand.** Machine learning in one sitting: six points, a line you move until it fits, and a number that says how wrong it is.
- **1.1 Vectors and the dot product.** What a vector is, the dot product that everything else is built from, length, and cosine similarity. With the Python and NumPy you need.
- **1.2 Vector geometry.** Distance, angle and projection. Why two vectors can be close by one measure and far apart by another.
- **1.3 Matrices as data.** Shape, indexing, slicing, broadcasting, transpose. Thinking in two dimensions without loops.
- **1.4 Matrices as transformations.** Matrix multiplication as a function that moves space. This is the one that makes neural networks click.
- **1.5 Systems, inverses, and rank.** Running a matrix backwards: when you can, when you cannot, and how to tell before you try.
- **1.6 Functions and slopes.** The derivative discovered numerically, in code, before any symbol of calculus. Then the first steps downhill.
- **1.7 Derivative rules.** Sums, multiples, powers and products: the few rules you will use for the rest of the course, each checked against a measured slope.
- **1.8 Exponentials and logarithms.** Growth that depends on how much there already is, and the question that undoes it. Why machine learning adds logs and does not multiply probabilities.
- **1.9 The chain rule.** How a change passes through one function after another. Backpropagation is this rule, used many times.
- **1.10 Partial derivatives and the gradient.** Slopes when there are many inputs, and the one direction that goes downhill fastest.
- **1.11 Gradient descent.** Write it, watch it find the lowest point, then break it on purpose and work out why it broke.
- **1.12 Probability.** Random variables, distributions, expectation and variance: the language for what you are not sure of.
- **1.13 The normal distribution and samples.** The bell curve, why averages follow it, how far a sample can mislead you, and what correlation does not say.
- **1.14 Conditional probability and Bayes.** How evidence changes a belief, worked out by counting people before any formula.
- **1.15 Likelihood.** How to choose the model that makes the data least surprising, and why its logarithm is what gets computed.

**By the end:** Minimise a function you have never seen before, from scratch, and explain every line.

## Phase 2: [Classical Machine Learning](lessons/02-classical-ml)

Most industry ML is still this. It is also where loss, overfitting, evaluation and regularisation are visible in two dimensions, before deep learning hides them behind a billion parameters.

- **2.1 What learning is.** Data, model, loss, optimiser: the recipe under every model here. And the two habits that keep it honest, a test set and a baseline.
- **2.2 Linear regression from scratch.** Both routes: the exact solution, and gradient descent. Why squared error is the natural loss when the noise is normal.
- **2.3 Making training work.** Scaling the features, choosing a learning rate, learning from small batches, and finding out why a model will not train.
- **2.4 Logistic regression.** From a number to a yes or no: the sigmoid, the line between the two classes, and cross-entropy.
- **2.5 Softmax and many classes.** Choosing one of many: softmax, cross-entropy, and the temperature that makes a model bold or careful.
- **2.6 Overfitting.** Why a model can look brilliant on the data it has seen and fail on the rest, and how to notice in time.
- **2.7 Regularisation.** L1 and L2: paying for large weights, and why that helps on data the model has not seen.
- **2.8 Evaluation.** Accuracy misleads. Precision, recall, ROC and calibration, for the whole group and for each part of it, and how sure you can be of a difference.
- **2.9 Features, pipelines and leakage.** Messy data into numbers with scikit-learn, and the most common serious bug in applied machine learning.
- **2.10 Decision trees and forests.** A model made of questions, why one tree is unreliable, and why many are not.
- **2.11 Boosting.** Trees that each correct the ones before: the usual winner on tables of data.
- **2.12 Clustering.** Finding groups when nobody has labelled anything, and being honest about whether they are there.
- **2.13 Eigenvectors.** The directions a matrix stretches without turning, found by applying it again and again.
- **2.14 PCA.** Describe the same data with fewer numbers, and measure what was lost.
- **2.15 Capstone: end to end.** A real, messy dataset from raw file to evaluated model, with every decision written down and defended.

**By the end:** Take a raw, messy CSV to a validated and honestly-evaluated model, and defend every choice you made.

## Phase 3: [Deep Learning](lessons/03-deep-learning)

You will write your own automatic differentiation engine — roughly 150 lines that explain the whole of PyTorch — and train a network on it before touching a framework.

- **3.1 The perceptron, and why lines fail.** XOR: four points that no single line can separate, and the smallest network that can.
- **3.2 Multi-layer networks.** Activations and hidden layers, and what it does and does not mean that a network can copy any function.
- **3.3 Backpropagation by hand.** The chain rule on a small network, first with single numbers and then with matrices.
- **3.4 Build an autograd engine.** A record of every calculation and one walk back through it: what PyTorch does, in miniature.
- **3.5 Train a network on your own engine.** Your code, your gradients, a real classification problem, and a loss that goes down.
- **3.6 PyTorch.** Tensors, autograd and the training loop, with nothing left to take on trust. Then the same run on a GPU.
- **3.7 Optimisers.** Momentum, RMSProp, Adam and AdamW: what problem each was invented to fix.
- **3.8 Making deep networks trainable.** Starting weights, normalisation and residual connections: three ways to keep a signal alive through many layers.
- **3.9 Regularisation in deep learning.** Dropout, weight decay, early stopping and more data, and what large networks do that the U-shaped curve does not predict.
- **3.10 Convolutional networks.** One small filter used everywhere in a picture, and what a stack of them learns.
- **3.11 Transfer learning.** Starting from a network somebody else has trained, and knowing what to freeze.
- **3.12 Embeddings.** A table that gives every word its own vector, learned because it helps with a task.
- **3.13 A language model by counting.** Predict the next letter by counting pairs, then learn the same table by gradient descent, and write with it.
- **3.14 Recurrent networks.** Reading one step at a time with a memory, and why that memory fades. The problem that attention solves.

**By the end:** An autograd engine you wrote yourself, training a network you designed yourself.

## Phase 4: [Transformers and LLMs](lessons/04-transformers)

Attention derived rather than memorised, a byte-pair tokeniser you implement yourself, and a small GPT written line by line and trained on a corpus you choose.

- **4.1 Attention from first principles.** How one word gathers what it needs from the others: queries, keys and values, as the answer to a problem you will have met first.
- **4.2 Many heads.** Why several small attentions do better than one big one, and how to run them all at once.
- **4.3 The transformer block.** Attention, a small network, normalisation and residual connections, put together. And how a model that cannot see order is told about it.
- **4.4 Build a GPT.** The whole model, line by line, on single letters, until its loss at the start is what you predicted.
- **4.5 Train it, and let it write.** A small GPT trained on an ordinary computer, and the choices that turn its probabilities into text.
- **4.6 Tokenisation.** Text into pieces with byte-pair encoding, and the odd behaviour of large models that starts here.
- **4.7 The modern decoder block.** Take your GPT and swap its parts for the ones open models settled on: RMSNorm, rotary positions, gated units, shared keys, and a taste of experts.
- **4.8 Training data.** Where the text comes from, what has to be thrown away, and how a test set ends up in the training set.
- **4.9 Scale and cost.** Count what a model needs in memory, arithmetic and money, and predict a big run from several small ones.
- **4.10 Measuring a language model.** Reading what it really wrote, turning failures into tests, and checking the judge. Before changing the model, so that you can tell whether a change helped.
- **4.11 Fine-tuning.** Adapting a model you did not train: all of it, or a thin layer on top with LoRA.
- **4.12 Learning from preferences and rewards.** Raise the chance of what worked: the smallest policy gradient, then learning from which of two answers people prefer.
- **4.13 Reasoning with a checker.** When an answer can be checked, a model can practise. Trying many times, voting, and learning from what was right.
- **4.14 Fast inference.** Why the second word is cheaper than the first: the key and value cache, smaller numbers, and serving many people at once.
- **4.15 Search and retrieval.** Finding the right passage before answering. Lesson 1.1 comes back, with a rival: plain keywords.
- **4.16 Agents and tools.** A model, a few tools and a loop: when to stop, what to do when a tool fails, and why text from outside is not an instruction.

**By the end:** A working GPT you wrote yourself, generating text.

## Phase 5: [Production and Specialisation](lessons/05-production)

A trained model is roughly ten percent of a machine learning product. This phase covers the other ninety, then you choose a direction to go deep in.

- **5.1 Reproducibility.** Rebuilding a result from six months ago: versions of the data, the code, the settings and the weights.
- **5.2 Serving.** A model behind an address: speed, throughput and cost, and which one you are trading away.
- **5.3 Monitoring and drift.** Models get worse in silence. Noticing it, measuring it, and deciding when to train again.
- **5.4 Security and harm.** Who can misuse a model, who it fails, and what to settle before anyone else uses it.
- **5.5 Diffusion.** Start from noise and walk back to a picture. A small diffusion model from scratch.
- **5.6 Read a paper, and test one change.** The last project: take one claim from a paper, try it on your own GPT, and report what happened, whatever it was.

**By the end:** A model you built, deployed, monitored, and can reason about when it degrades.

## Reading and watching

Companions, not the curriculum. A second explanation in another voice helps most on the day you meet the topic. Each lesson's `watch.md` says which of these to use, and when.

### To watch

- [3Blue1Brown, Essence of Linear Algebra](https://www.3blue1brown.com/topics/linear-algebra), Grant Sanderson. Watch this before writing a single line of lesson 1.1. It gives you the picture — vectors as arrows, matrices as movements — that the code then makes real.
- [3Blue1Brown, Essence of Calculus](https://www.3blue1brown.com/topics/calculus), Grant Sanderson. The derivative as a thing you can see rather than a rule you memorise. Everything in phase 1 about slopes and gradients assumes this picture.
- [3Blue1Brown, Neural Networks (includes an outstanding attention/transformer series)](https://www.3blue1brown.com/topics/neural-networks), Grant Sanderson. The clearest account of backpropagation anywhere, and the attention series at the end is the best transformer explainer that exists.
- [StatQuest with Josh Starmer](https://www.youtube.com/@statquest). Short, cheerful, and relentlessly concrete. When a classical-ML idea refuses to land, there is almost always a StatQuest that fixes it in ten minutes.
- [Andrej Karpathy, Neural Networks: Zero to Hero](https://karpathy.ai/zero-to-hero.html). Builds autograd, then a language model, from nothing, live, with every mistake left in. The closest thing to this curriculum's method on video.
- [Vizuara, Building LLMs from Scratch](https://www.youtube.com/@vizuara). Long-form walkthroughs of LLM internals, worked slowly enough to follow along by typing rather than watching.
- [Keith Galli, Complete Python NumPy Tutorial](https://github.com/KeithGalli/NumPy). One sitting, and lesson 1.1 stops being about NumPy syntax and starts being about vectors. Watch it first if you have never used arrays.

### Books

- [Dive into Deep Learning](https://d2l.ai), Zhang, Lipton, Li, Smola. A full textbook where every equation is followed by the code that runs it. The reference to reach for when you want depth on a specific method.
- Hands-On Machine Learning (3rd edition), Aurélien Géron. The best single practical book in the field.
- The Hundred-Page Machine Learning Book, Andriy Burkov. Short and honest. Read it after phase 2.
- [Jay Alammar, The Illustrated Transformer](https://jalammar.github.io/illustrated-transformer/). The diagrams most people picture when they think about transformers. Read it before the paper, not after.
- [The Annotated Transformer, Harvard NLP](http://nlp.seas.harvard.edu/annotated-transformer/). The Attention Is All You Need paper, line by line, with working code beside each paragraph. Read it once you can already write a small model.
- [Deep Learning, Goodfellow, Bengio and Courville](https://www.deeplearningbook.org). The standard reference. Dense, and not a first read — but when you need the formal statement of something, it is here and it is free.
- [Sebastian Raschka, Build a Large Language Model (From Scratch)](https://sebastianraschka.com/llms-from-scratch/). Builds a GPT end to end in PyTorch, one component per chapter. The natural sequel to this curriculum's phase 4.
- [Sebastian Raschka, Build a Reasoning Model (From Scratch)](https://sebastianraschka.com/reasoning-from-scratch/). Starts from a small pretrained model and adds inference-time scaling, reinforcement learning and distillation, one piece at a time.

### Articles and blogs

- [Sebastian Raschka's blog](https://sebastianraschka.com/blog/). Careful, current writing on how LLMs actually work, with the benchmarks and caveats other posts leave out.
- [Chris Olah's blog](https://colah.github.io). The LSTM and embedding posts are ten years old and still the best first explanation of either. Start with Understanding LSTMs.
- [Hugging Face, Trending Papers](https://huggingface.co/papers/trending). New papers with their code linked. It took over from Papers with Code, which closed in 2025 and whose address now lands here.
- [Andrej Karpathy, microgpt](https://karpathy.ai/microgpt.html). A whole GPT, training and inference, in one Python file with no dependencies. Read it the day yours works, and compare.

### Interactive

- [Distill.pub](https://distill.pub). Interactive papers you can poke at. No longer publishing, but what is there is still the high-water mark for explaining a method visually.
- [MLU-Explain, Amazon's Machine Learning University](https://mlu-explain.github.io). Short visual essays on the ideas that are easy to nod along to and hard to actually hold: bias-variance, cross-validation, ROC.
- [Transformer Explainer](https://poloclub.github.io/transformer-explainer/), Georgia Tech. GPT-2 running live in the browser, with every number inspectable. Change the text and watch the attention weights move.

### Code to read

- [Chip Huyen, AI Engineering: Building Applications with Foundation Models (2025)](https://github.com/chiphuyen/aie-book). What changes when a model becomes a product: evaluation, cost, latency, failure modes. Phase 5 territory, and the notebooks are open.
- [jamwithai/production-agentic-rag-course](https://github.com/jamwithai/production-agentic-rag-course). A working retrieval-augmented agent rather than a toy demo, with the retrieval and evaluation parts taken seriously.
- [FareedKhan-dev/all-agentic-architectures](https://github.com/FareedKhan-dev/all-agentic-architectures). A catalogue of agent patterns implemented side by side, useful for seeing what the choices actually are before picking one.
- [Andrej Karpathy, nanochat](https://github.com/karpathy/nanochat). Everything around the GPT: tokeniser, pretraining, fine-tuning, evaluation and a chat interface, small enough to read.

### Courses

- [Kaggle Learn and competitions](https://www.kaggle.com/learn). Where you find out whether it transfers. The micro-courses are thin; the competitions and public notebooks are the real material.
- [Andrew Ng, Machine Learning Specialization (DeepLearning.AI)](https://www.deeplearning.ai/specializations/machine-learning). The canonical first course. Our phase 2 covers the same ground by building it instead — useful as a second angle, not a substitute.
- [NPTEL, Artificial Intelligence: Search Methods for Problem Solving — Prof. Deepak Khemani, IIT Madras](https://nptel.ac.in/courses/106106226). Classical AI: search, heuristics, planning. Not on the path to a neural network, and worth knowing anyway — it is the half of AI that predates it.
- [Stanford CS336, Language Modeling from Scratch](https://cs336.stanford.edu), Percy Liang, Tatsunori Hashimoto. Lectures and assignments, in public. Hard, and the right target after phase 4 rather than during it.
- [MIT, Introduction to Flow Matching and Diffusion Models](https://diffusion.csail.mit.edu/2026/). Self-contained notes, and labs that build a diffusion model step by step.
