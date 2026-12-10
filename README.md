# Sky Learning AI

Sky Learning AI turns a student's reading answer into an evidence-led lesson and transfer practice for middle-school English reading.

## Watch the demo

[80-second English demo with Aria narration](docs/openbuild/demo/demo-aria.mp4) · [English captions](docs/openbuild/demo/demo-aria.en.srt) · [Screenshots](docs/openbuild/demo/README.md)

![Sky Learning AI English cover](docs/openbuild/demo/cover.png)

## Run Demo Mode

Use Node.js 24 or later, then run these commands from the source folder.

```sh
npm ci
npm run dev
```

Open [Sky Learning](http://127.0.0.1:3100/en), select **Start Learning**, then choose a preset case. Demo Mode covers diagnosis, the follow-up question, the visual lesson, transfer practice, and saved progress without a model, API key, or sign-in in local mode.

Set `DEMO_ONLY=1` in `.env.local` and restart the app to hide Live AI entry points and disable reading inference. Use a separate `STUDIO_DATA_DIR` for a shareable demo so it starts with an empty practice history. The Chinese edition is also available locally. [Chinese cover](http://127.0.0.1:3100/reading)

## Run Live AI locally

Install llama.cpp and obtain the **Qwen3-4B-Instruct-2507 Q4_K_M** GGUF separately from Hugging Face. Keep the weights in an ignored local folder such as `models/`. [Pinned GGUF release on Hugging Face](https://huggingface.co/unsloth/Qwen3-4B-Instruct-2507-GGUF/tree/a06e946bb6b655725eafa393f4a9745d460374c9)

```sh
llama-server -m ./models/Qwen3-4B-Instruct-2507-Q4_K_M.gguf --alias Qwen3-4B-Instruct-2507-Q4_K_M --host 127.0.0.1 --port 8179 -c 8192
```

Set the following values in `.env.local`, restart the app, and choose **Live AI** in Diagnosis.

```dotenv
DEMO_ONLY=0
READING_MODEL_BASE_URL=http://127.0.0.1:8179/v1
READING_MODEL_ID=Qwen3-4B-Instruct-2507-Q4_K_M
READING_MODEL_BACKEND=llama-cpp
```

The model generates the diagnosis, follow-up, lesson, and transfer item. A separate request to the same model reviews the transfer question without seeing the proposed answer key. The server validates response structures and checks quotations against the passage.

## Technology

Next.js, React, TypeScript, and Node.js power the app. SQLite stores learning records, Zod checks structured responses, and llama.cpp serves the local Qwen model.

## Review the work

- [English reviewer guide](docs/openbuild/Reviewer-Guide.md) covers the open-weight local model, reproduction, and licenses.
- [Devpost description](docs/openbuild/Devpost-Submission.md) explains the problem, event contribution, and limitations.
- [Requirements audit](docs/openbuild/Requirements-Audit.md) maps the prototype to the public AI OpenBuild checklist.
- [English verification report](docs/openbuild/English-Acceptance.md) summarizes the recorded test. [Live output](reports/openbuild/english-live-http.json) and [browser checks](reports/openbuild/english-browser.json) preserve the evidence.

## Acknowledgments

This project reuses infrastructure from the earlier Learning Studio. The dedicated reading workflow and English reviewer edition are the AI OpenBuild contribution. Codex assisted with development, synthetic fixtures, verification, and documentation.

## Source and credits

This initial public snapshot is based on development revision 27a2e116072ecdaf7ef5d0a62d69661dc6d9f1db. The development notes mark the inherited Learning Studio components and the reading work added for AI OpenBuild. Third-party models, libraries, and media retain their own terms.
