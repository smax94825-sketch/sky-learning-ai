# Sky Learning AI

**One-line pitch**

Turn a middle-school reading answer into an evidence-led lesson and a new question that tests the same reading method.

**Built with**

Next.js, React, TypeScript, Node.js, SQLite, Zod, Qwen3-4B-Instruct-2507, llama.cpp

## Inspiration

When a learner chooses the wrong answer, the choice alone rarely explains what went wrong. A learner may have missed a time reference, read a connective as a cause, or applied a familiar word meaning to the wrong context. Sky Learning AI gives middle-school learners and teachers a way to examine the reasoning behind an answer and practice a specific reading method.

## What it does

The learner enters an English passage, a question, an answer, and optional reasoning. The studio shows the original response and quotes the passage. It proposes an instructional hypothesis, offers another explanation, and asks a follow-up question. The learner then works through a concrete example, explains a reusable method, and applies it to a fresh exercise.

Lessons can render source highlights, comparison cards, a relationship diagram, and an interactive quiz. A rule-based progression uses the learner's answer and hint use to choose the next level. If the answer key and a separate model review disagree, the app saves the attempt for human review. The records page preserves the original response and permits a human annotation or a revised category.

## How it was built

The project uses the open-weight Qwen3-4B-Instruct-2507 model in Q4_K_M format on a local llama.cpp CPU server. It generates a structured diagnosis, chooses a follow-up, builds a lesson, and writes a transfer item. A second prompt to the same model reviews the exercise without seeing the proposed answer key. Next.js and React render the lesson from allowlisted components. Zod checks the response structures. The server checks that quoted evidence occurs in the submitted passage, and SQLite stores the session and human annotations.

Demo Mode covers three synthetic cases without model inference. Live AI uses the configured model and can work with new inputs. The English reviewer entry is `/en`.

## Challenges, testing, and limitations

An early model response quoted the learner's explanation as passage evidence. We limited diagnosis evidence to literal excerpts and added server-side checks. In another run, a multiple-choice item included two meanings of *ordered* that were too close. A separate review call and a human-review state reduce the chance of treating an ambiguous item as a firm grade.

On an earlier, Chinese-language run of 30 synthetic cases, every final diagnosis passed structural and exact-quotation checks. The first suggested category matched the author label on 10 of 30 examples. The English workflow has a separate live end-to-end record and desktop/mobile browser evidence. These results describe the software and sampled model behavior. Learning outcomes and classroom use require further study.

## Work completed during AI OpenBuild

This entry builds on an inherited Learning Studio workspace. That workspace supplied the application shell, SQLite storage, a compatible model transport, and evidence-checking patterns. During this event, the project added the dedicated reading diagnosis, follow-up and CAT lesson workflow, adaptive transfer practice, human review, synthetic evaluation, and the English reviewer experience. The Git recovery snapshot records the inherited source used as a starting point. The original implementation dates of inherited components remain unverified.

Codex assisted with repository inspection, implementation, synthetic fixtures, verification, and documentation. Qwen generates instructional content in the running application. The practice passages and learner responses used for judging are synthetic.

## What's next

Refine the weakest diagnostic categories with independent teacher labels, measure whether the model spots uncertainty in tricky cases, and test whether the reading strategies carry over in classroom work.

---

## Submission fields to complete

- Enter the actual Devpost team roster and each member's role. If entering solo, use the entrant's own name and role.
- Attach the English screenshots and visual walkthrough. Add a reviewer-accessible demo or code link once publication and access are authorized.
- Link the technical and evidence materials with the entry when the submission form supports it.
