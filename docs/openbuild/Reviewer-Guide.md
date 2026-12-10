# Sky Learning AI · Reviewer Guide

## Try the English prototype

Use Node.js 24 or later. Open a terminal in the source folder.

```sh
npm ci
npm run dev
```

Open [Sky Learning](http://127.0.0.1:3100/en) and select **Start Learning**. The local app opens without a sign-in step. Pick **Logical relationships**, **Meaning in context**, or **Textual evidence**. The preset demo runs without a model or API key. **Learning Records** opens the English history and human review.

For a quick review, start the logical relationships case. Enter “I read although as because.” Open the CAT lesson, check the original question, then try the transfer item. Answer independently to see it advance a level. Open Learning Records to add an annotation.

## Run Live AI

The verified setup uses the CPU release of llama.cpp **b8648** and **Qwen3-4B-Instruct-2507 Q4_K_M**. Download the model independently. [llama.cpp release](https://github.com/ggml-org/llama.cpp/releases/tag/b8648) · [Qwen model card](https://huggingface.co/Qwen/Qwen3-4B-Instruct-2507) · [Pinned GGUF revision](https://huggingface.co/unsloth/Qwen3-4B-Instruct-2507-GGUF/tree/a06e946bb6b655725eafa393f4a9745d460374c9)

From the model folder, launch the server with the model path on your machine. On Linux or macOS, use the platform's `./llama-server` executable.

```powershell
.\llama-server.exe -m .\Qwen3-4B-Instruct-2507-Q4_K_M.gguf --alias Qwen3-4B-Instruct-2507-Q4_K_M --host 127.0.0.1 --port 8179 -c 8192 -t 8 -np 1 --cache-ram 0
```

In the project folder, create `.env.local` with:

```dotenv
READING_MODEL_BASE_URL=http://127.0.0.1:8179/v1
READING_MODEL_ID=Qwen3-4B-Instruct-2507-Q4_K_M
READING_MODEL_BACKEND=llama-cpp
```

Restart `npm run dev` and open `/en/diagnosis` to switch to **Live AI**. You can fill the synthetic question or enter your own English material. CPU inference can take tens of seconds per step. The tested loopback configuration has a 160-second request window that includes any retry. Keep real student-identifying information out of input.

## What the model and application each handle

| Step | Model | Application |
| --- | --- | --- |
| Diagnosis | Summarizes the response, proposes a hypothesis and alternative, and selects a follow-up | Limits quotes to literal excerpts and checks the output schema |
| Teaching | Generates a worked example, a transferable method, and typed visual data | Renders a fixed component set and displays the response evidence |
| Transfer | Writes a new exercise and solves it again through a separate prompt | Releases hints, compares the review to the proposed key, saves feedback, and selects the next level |
| Records | Provides the initial candidate category and feedback | Stores the original session and the human annotation in SQLite |

## Reproduce the checks

```sh
npm test
npm run check
npm run build
node scripts/reading-smoke.mjs --english
node scripts/reading-smoke.mjs --english --live
```

Run the smoke scripts while the app is running. The live script needs a configured model. To save a fresh trace, set `READING_SMOKE_REPORT` to a writable JSON path. `reports/openbuild/english-live-http.json` and `english-browser.json` in the source archive contain the recorded English tests. The English results do not replace the prior 30-case diagnostic benchmark, which used Chinese learner explanations in English reading tasks.

## Data, AI assistance, and attribution

- The cases are original synthetic practice materials. The tests use no student records.
- Codex assisted with development, synthetic fixture drafting, verification, and the English presentation. Qwen generates new instructional content in Live AI mode.
- The inherited Learning Studio supplied the Next.js and SQLite foundation and existing compatible-API and citation patterns. The reading workflow is the event contribution. Git snapshot `cddd758` records the inherited source reconstructed locally. Commit `efe62b5` records the main reading workflow added on December 8, 2026. The English delivery is documented in the later Git history.
- Next.js, React, and Zod use MIT according to the lockfile. Lucide uses ISC. SQLite is accessed through Node's built-in client. The Qwen model card specifies Apache-2.0. llama.cpp is distributed under MIT. The inherited library also retains its original dependencies and attribution, including the separate Remotion terms. [Qwen model card](https://huggingface.co/Qwen/Qwen3-4B-Instruct-2507) · [llama.cpp license](https://github.com/ggml-org/llama.cpp/blob/b8648/LICENSE) · [Remotion licensing](https://www.remotion.dev/pricing)
- Source, data authorization, and access must be confirmed before publishing the entry. The local archive contains example configurations. It excludes model weights, live credentials, and local SQLite stores.

## Teaching scope

Concrete–Abstraction–Transfer is the organizing design hypothesis. The application uses worked examples, self-explanation, and practice with varying guidance. Its candidate categories are teaching hypotheses for an observed response. Independent teacher review and learner outcomes remain future work. [IES adolescent literacy practice guide](https://ies.ed.gov/ncee/WWC/PracticeGuide/8) · [Chi et al., self-explanation](https://doi.org/10.1207/s15516709cog1803_3)
