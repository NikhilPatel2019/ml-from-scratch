# The course

What this course promises, who it is for, and the decisions it rests on. `lessons/curriculum.json`
holds the lessons themselves. To change something here, change it in a pull request and say why.

## Who it is for

Anyone with basic school maths and no machine learning experience. Basic means negative numbers,
fractions, simple algebra, and points on a grid. Reading needs nothing else. The exercises need a
little programming in any language, and lesson 1.0 shows the Python.

## What it promises

- At the end you have written a working GPT, from one straight line up, and you can say what each part
  is for.
- Everything is built once by hand before a library does it.
- Nothing is used before it is taught. The build checks the order of the ideas that each lesson lists,
  and readers look for the rest.
- Every number in a lesson comes with the sum it came from. A script works out the sums it can read, and
  a reader works out the others.
- The tests decide whether an exercise works. The site never shows a pass that did not happen.

## What a lesson is

| Part | What it has to do |
|---|---|
| **The page** | Technical, and complete without the film. For each idea: a case with small numbers, the definition and its signs, the same numbers through the formula, why it is true, a common mistake, practice. Proofs fold away, and nothing later depends on having read one. |
| **The exercises** | About seven functions, each showing one of the lesson's goals. By hand, then with the library, then used for something. |
| **Compare** | The worked answers, behind the gate. |
| **The film** | The same goals as one story, in its own words and with its own examples. Complete without the page. |
| **The fact sheet** | `docs/lessons/<id>.md`: goals, common mistakes, sources, checked claims. The page and the film are each written from it. Lessons 1.1 to 1.4 are older than this, and have none yet. |

## When a lesson is finished

1. The fact sheet exists, from sources that were opened.
2. `python tools/check.py <id>` passes.
3. Two readers who did not write it have read it, and what they found is settled. A model cannot
   forget what it knows, so the first-time reader finds undefined words and steps out of order. It does
   not prove that a beginner can follow.
4. The owner has learned from it and passed its exercises, and what confused them is put right.
5. Then come the worked answers, the film, and the announcement, in that order.

## How a lesson teaches, and how sure we are

| What we do | What supports it | How sure |
|---|---|---|
| A worked example with numbers comes before the exercise | 55 studies of maths, a medium gain | Good |
| The example comes before the definition, and both stay in view | Having examples matters. Their order made little difference in the one direct test we found | The order is our choice |
| One question to guess at the start, on the main idea | A clear gain on what it asks about, and none on the rest. Mostly laboratory studies | Good, for that one idea |
| Each lesson names a wrong belief and says why it is not so | 44 comparisons, a medium gain, mostly in science | Good |
| A failed test says what was expected, what came, and which idea that points to | In 40 studies, an explanation worked far better than right or wrong alone | Good |
| A few review questions a day, mixed between lessons, after about 3 days, 2 weeks and 6 weeks | Spacing is among the best supported ideas in learning, but the gain in maths is small. The exact gaps are our choice | Good on the idea |
| No AI writes an answer | In one large school experiment, students with free access to answers did better in practice, and then 17% worse without the AI than students who never had it. Ten studies of programming found no reliable effect either way | Fair, and it is the safer choice |
| A film is made of chapters of 4 to 8 minutes, each ending in a question and a pause | Questions between the parts of a lecture helped in two experiments. Viewing data favours under 6 minutes, and says nothing about learning | Fair |
| No streaks and no badges | No trial of them was found. Planning prompts, the nearest thing tested at scale, did not raise completion | Our choice |

Almost all of this was measured on students in schools and universities. None of it was measured on
adults teaching themselves machine learning, so what real learners say comes first. We do not claim
that the order of the course, or an AI tutor, is proven to teach better.

The wrong beliefs themselves are in [mistakes.md](mistakes.md).

## Decisions

### One fact sheet, and not one source for everything

The first plan made the page, the notes and the film's script from a single file. They would then
change together, but they would also say the same thing in the same way, and the page and the film
are meant to be two explanations. So they share facts and not words.

### Lessons 1.1 to 1.4 keep their numbers

They are published, with films and links that use those numbers. The lesson that now opens the course
is 1.0. Lessons that are not written can move, and for that reason no lesson gives their number.

### The order of the course

| Change | Why |
|---|---|
| **1.0, fit a line by hand** | None of ten well-known courses opens with a long run of maths, though most expect some maths already. This is custom and not proof: we found no trial that compared the two orders. |
| **Exponentials and logarithms get a lesson** | The sigmoid, softmax and every loss made from probabilities need them, and the old plan never taught them. |
| **The normal distribution comes before likelihood** | Squared error is explained by normal noise. The old order used it one lesson early. |
| **Softmax gets a lesson** | At least eight of the ten courses teach it. Attention and the GPT both need it. |
| **Bayes and likelihood are two lessons** | A third of 590 students who had been taught Bayes still mixed up the chance of A given B with the chance of B given A. |
| **Partial derivatives start with reading a map of heights** | Knowing slopes with one input does not carry over by itself to two. |
| **Leaks and reused test sets are named early and built on purpose** | A tool found warnings of a leak in 30% of 107,603 public notebooks, and the most common kind was using the test set many times. |
| **A language model by counting comes before attention** | The GPT is then a better answer to a task the learner already knows, with a number to beat. |
| **Measuring a language model comes before changing one** | Otherwise nobody can tell whether fine-tuning helped. |
| **Training data, and learning from rewards, get lessons** | Both were missing, and later lessons used them. |
| **Diffusion leaves the middle of Production** | It is a kind of model and not a part of running one. It is now near the end, for those who want it. |

### What does not get a lesson

- **Determinants, span and basis.** Most maths courses do teach them. This course needs little of them,
  and one function in 1.5 is enough: an applied linear algebra book reaches regression and
  classification without the word determinant.
- **Nearest neighbours, naive Bayes, support vector machines, mixtures of Gaussians.** Each is in
  only some of the ten courses, and nothing later here needs them. The first two fit as exercises.
- **scikit-learn on its own.** It belongs beside each model, once that model has been built by hand.
- **This year's attention variants, and named agent frameworks.** A technique gets an exercise when
  several labs use it and at least two courses teach it. The rest goes in a dated note on the page.

### Scripts first, then few roles

Anything with a yes or no answer is a script. What is left needs judgement: six skills for the kinds
of work, and two readers who see only the finished lesson. There is no state file, because where a
lesson stands can be read from the repository.

### No agent runs on GitHub

The checks there are scripts. In published tests, text hidden in a pull request steered every vendor's
agent at least once, and a stored key would be a key to the owner's account. `/check-lesson` runs on the
owner's computer, with the same readers.

### Not decided yet

- **A way out when a learner is stuck.** The answers open when every exercise is ticked off. Somebody alone
  and stuck on one function has only hints. One way is to open that one answer after real attempts, mark
  it as seen and not as passed, and ask for it again from memory some days later.
- **A short check before lesson 1.0,** mostly on minus signs, which are the most common mistake in school
  algebra. It would point to help and never keep anyone out.
- **A checkpoint without AI at the end of each phase.**

## Sources

The ten courses are CS229, An Introduction to Statistical Learning, the Machine Learning
Specialization, Hands-On Machine Learning, Understanding Deep Learning, Dive into Deep Learning,
CS231n, Zero to Hero, fast.ai and Google's crash course. We chose them, so the counts show what is
usual and not what is best.

Read for the order of the course, by their own contents pages, on 2 January 2027. Cite them by title
and address: *Dive into Deep Learning* has changed its chapter numbers since most people last cited
it.

| For | Sources |
|---|---|
| Maths | [Introduction to Applied Linear Algebra](https://web.stanford.edu/~boyd/vmls/), [Mathematics for Machine Learning](https://mml-book.github.io/), [MIT 18.06SC](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/), [3Blue1Brown](https://www.3blue1brown.com/), [Dive into Deep Learning](https://d2l.ai/), [Seeing Theory](https://seeing-theory.brown.edu/) |
| Machine learning | [CS229](https://cs229.stanford.edu/), [An Introduction to Statistical Learning](https://www.statlearning.com/), [Machine Learning Specialization](https://www.coursera.org/specializations/machine-learning-introduction), [Hands-On Machine Learning](https://github.com/ageron/handson-mlp), [Understanding Deep Learning](https://udlbook.github.io/udlbook/), [CS231n](https://cs231n.stanford.edu/), [Zero to Hero](https://karpathy.ai/zero-to-hero.html), [fast.ai](https://course.fast.ai/), [Google's crash course](https://developers.google.com/machine-learning/crash-course) |
| Language models | [CS336](https://cs336.stanford.edu/), [CME295](https://cme295.stanford.edu/syllabus/), [microgpt](https://karpathy.github.io/2026/02/12/microgpt/), [Build a Large Language Model](https://github.com/rasbt/LLMs-from-scratch) |
| Learning | [Worked examples](https://ifp.nyu.edu/?p=1659284), [feedback](https://api.openalex.org/works/doi:10.3102/0034654314564881), [wrong beliefs in text](https://doi.org/10.1007/s10648-021-09656-z), [questions before teaching](https://doi.org/10.3758/s13423-023-02353-8), [spacing in maths](https://eric.ed.gov/?id=EJ1478558), [AI and later scores](https://doi.org/10.1073/pnas.2422633122), [questions inside lectures](https://doi.org/10.1073/pnas.1221764110), [video length](https://up.csail.mit.edu/other-pubs/las2014-pguo-engagement.pdf), [prompts at scale](https://doi.org/10.1073/pnas.1921417117). Most were read as abstracts |
| Agents | [Hooks](https://code.claude.com/docs/en/hooks.md) and [skills](https://code.claude.com/docs/en/skills.md), [a maker and a judge kept apart](https://www.anthropic.com/engineering/harness-design-long-running-apps), [judges favour their own model](https://arxiv.org/html/2604.06996), [why many agents fail](https://arxiv.org/html/2503.13657), [attacks through pull requests](https://arxiv.org/html/2606.09935) |
