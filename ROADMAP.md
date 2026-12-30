# Roadmap

<!-- Written by site/build.py. Edit lessons/curriculum.json and lessons/reading-list.json instead. -->

58 lessons in 5 phases. 4 are ready, and the rest are written in order. Each lesson assumes the ones before it and nothing else.

## Phase 1: [Foundations](lessons/01-foundations)

All of machine learning stands on four ideas: vectors, matrix multiplication, the derivative, and probability. Learn these properly and the rest of the field is recombination. We learn them by writing them, not by reading proofs.

- **1.1 Vectors and the dot product.** Python and NumPy essentials, what a vector really is, and the single operation that everything else is built from.
- **1.2 Vector geometry.** Length, distance, angle, cosine similarity, projection. Why 'similarity' turns out to be a geometry problem.
- **1.3 Matrices as data.** Shape, indexing, slicing, broadcasting, transpose. Thinking in two dimensions without loops.
- **1.4 Matrices as transformations.** Matrix multiplication as a function that moves space. This is the one that makes neural networks click.
- **1.5 Systems, inverses, and rank.** Solving Ax = b, the cases where you cannot, and what 'singular' actually means.
- **1.6 Functions and slopes.** The derivative discovered numerically, in code, before a single symbol of calculus notation.
- **1.7 Derivative rules.** Power, product and quotient rules — and the handful of derivatives you will actually reuse forever.
- **1.8 The chain rule.** The most important single fact in deep learning. Backpropagation is the chain rule and nothing more.
- **1.9 Partial derivatives and the gradient.** Calculus in many dimensions, and what it means to point downhill in 4096-dimensional space.
- **1.10 Gradient descent.** Implement it, watch it converge, then deliberately break it and learn why it diverged.
- **1.11 Probability I.** Random variables, distributions, expectation and variance — the language uncertainty is written in.
- **1.12 Probability II.** Bayes' theorem, likelihood, and the derivation of where loss functions actually come from.
- **1.13 The statistics you need.** The normal distribution, sampling, correlation, and the traps that catch practitioners.

**By the end:** Minimise a function you have never seen before, from scratch, and explain every line.

## Phase 2: [Classical Machine Learning](lessons/02-classical-ml)

Most industry ML is still this. It is also where loss, overfitting, evaluation and regularisation are visible in two dimensions, before deep learning hides them behind a billion parameters.

- **2.1 What 'learning' actually is.** The universal recipe underneath every model in this repository: data, model, loss, optimiser.
- **2.2 Linear regression from scratch.** Both routes: the closed-form solution, and gradient descent. Then why anyone bothers with the second.
- **2.3 Making training work.** Feature scaling, learning rates, and how to debug a model that will not converge.
- **2.4 Logistic regression.** The sigmoid, decision boundaries, and cross-entropy loss — classification from first principles.
- **2.5 Overfitting and the bias-variance tradeoff.** Train/validation/test, cross-validation, and why your model looked brilliant right up until it shipped.
- **2.6 Regularisation.** L1 and L2, and a real intuition for why penalising large weights makes a model generalise.
- **2.7 Evaluation.** Accuracy is a trap. Precision, recall, F1, ROC-AUC and confusion matrices, and when each one lies.
- **2.8 scikit-learn.** Now that you have built it by hand, learn the tool everyone actually uses.
- **2.9 Trees, forests, and gradient boosting.** Decision trees to random forests to XGBoost and LightGBM — still the champions on tabular data.
- **2.10 Feature engineering.** Encoding, missing data, and data leakage — the number one bug in real-world machine learning.
- **2.11 Clustering.** k-means, hierarchical clustering and DBSCAN: finding structure with no labels at all.
- **2.12 PCA and dimensionality reduction.** Where the linear algebra from Phase 1 pays off spectacularly, and eigenvectors finally earn their keep.
- **2.13 Capstone: end to end.** A real, messy dataset from raw file to evaluated model, with every decision written down and justified.

**By the end:** Take a raw, messy CSV to a validated and honestly-evaluated model, and defend every choice you made.

## Phase 3: [Deep Learning](lessons/03-deep-learning)

You will write your own automatic differentiation engine — roughly 150 lines that explain the whole of PyTorch — and train a network on it before touching a framework.

- **3.1 The perceptron, and why linear models fail.** XOR: the four data points that stalled an entire field for a decade.
- **3.2 Multi-layer networks.** Activations, hidden layers, and the universal approximation theorem in plain language.
- **3.3 Backpropagation by hand.** Derive it on a three-neuron network, on paper, until there is no magic left in it.
- **3.4 Build an autograd engine.** The crown jewel of this phase. A computation graph, a backward pass, and everything PyTorch does, in miniature.
- **3.5 Train a network on your own engine.** Your code, your gradients, a real classification problem, and a loss curve that goes down.
- **3.6 PyTorch.** Tensors, autograd, nn.Module and the canonical training loop — now with nothing left to take on faith.
- **3.7 Optimisers.** SGD, momentum, RMSProp, Adam, AdamW and Muon — and precisely what problem each one was invented to fix.
- **3.8 Making deep networks trainable.** Initialisation, vanishing and exploding gradients, batch normalisation and layer normalisation.
- **3.9 Regularisation in deep learning.** Dropout, weight decay, early stopping and augmentation — keeping a large model honest.
- **3.10 Convolutional networks.** Build one from scratch, understand what a filter learns, then classify real images.
- **3.11 Transfer learning.** Why almost nobody trains from scratch any more, and how to fine-tune responsibly.
- **3.12 Sequence models.** RNNs and LSTMs, and a precise account of why they break on long sequences.
- **3.13 Embeddings.** word2vec, and representation learning as the central idea of modern artificial intelligence.
- **3.14 Training at scale.** GPUs, batching, mixed precision and checkpointing — the engineering that makes big models possible.

**By the end:** An autograd engine you wrote yourself, training a network you designed yourself.

## Phase 4: [Transformers and LLMs](lessons/04-transformers)

Attention derived rather than memorised, a byte-pair tokeniser you implement yourself, and a small GPT written line by line and trained on a corpus you choose.

- **4.1 Attention from first principles.** Derived, not memorised. Queries, keys and values as a solution to a problem you will feel first.
- **4.2 Self-attention and multi-head attention.** Why several attention heads beat one, and how position gets encoded into an order-blind architecture.
- **4.3 The transformer block.** Residual connections, normalisation, feed-forward layers, and encoder versus decoder.
- **4.4 Tokenisation.** Implement byte-pair encoding, then discover why so many odd model behaviours start right here.
- **4.5 Build GPT from scratch.** The full architecture, written line by line and trained on a small corpus until it generates text.
- **4.6 From GPT-2 to today's models.** Take the GPT you wrote and swap its parts for the ones current open models use: rotary positions, RMSNorm, SwiGLU, then a mixture of experts. Measure what each swap buys.
- **4.7 Pretraining and scaling laws.** Where training text comes from and how it is filtered, what 'emergence' does and does not mean, and how compute, data and parameters trade off.
- **4.8 Fine-tuning.** Full fine-tuning, LoRA and PEFT, and instruction tuning — adapting a model you did not train.
- **4.9 Alignment.** RLHF and DPO: how a text predictor becomes something you can hold a conversation with.
- **4.10 Reasoning models.** Reinforcement learning when the answer can be checked: rewards you can verify, GRPO, and what thinking for longer buys at inference time.
- **4.11 Inference.** Sampling, temperature, top-k and top-p, the KV cache, grouped-query attention, and quantisation.
- **4.12 Embeddings, vector search and RAG.** Retrieval done properly rather than cargo-culted — and this is where lesson 1.1 comes back around.
- **4.13 Evaluations.** The most underrated skill in applied AI, and the one that separates demos from products.
- **4.14 Agents and tool use.** The current frontier: planning, tool calling, and where it genuinely does not work yet.

**By the end:** A working GPT you wrote yourself, generating text.

## Phase 5: [Production and Specialisation](lessons/05-production)

A trained model is roughly ten percent of a machine learning product. This phase covers the other ninety, then you choose a direction to go deep in.

- **5.1 Serving and inference in production.** Latency, throughput, cost, batching and the tradeoffs nobody mentions in tutorials.
- **5.2 Monitoring and drift.** Models decay silently. Detecting it, measuring it, and deciding when to retrain.
- **5.3 Reproducibility and experiment tracking.** Versioning data, code and weights so that a result from six months ago can be rebuilt.
- **5.4 Diffusion and generative models.** Start from noise and walk back to a picture. A small diffusion model from scratch, and the first of the directions you could go deep in.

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
