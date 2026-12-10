import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { demoStart } from "../lib/reading/demo.ts";

const live = process.argv.includes("--live");
const language = process.argv.includes("--english") ? "en" : "zh";
const base = process.env.READING_SMOKE_URL || "http://127.0.0.1:3100";
const output = process.env.READING_SMOKE_REPORT;
const stages = [];
async function call(name, path = "", body) {
  const started = performance.now();
  const result = await fetch(base + "/api/reading" + path, {
    method: body ? "POST" : "GET", signal: AbortSignal.timeout(180_000),
    headers: { "X-Reading-Language": language, ...(body ? { "content-type": "application/json" } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await result.json();
  const step = { name, milliseconds: Math.round(performance.now() - started), status: result.status, input: body, output: data };
  stages.push(step);
  if (output) await writeFile(output, JSON.stringify({ mode: live ? "live" : "demo", language, synthetic: true, stages }, null, 2) + "\n");
  console.log(name, step.status, step.milliseconds + " ms");
  assert.ok(result.ok, data.error);
  if (language === "en") assert.doesNotMatch(JSON.stringify(data), /\p{Script=Han}/u, "English output should not contain Chinese copy.");
  return data;
}

const { material } = demoStart("logic", language);
if (live) assert.equal((await call("provider")).live, true);
let session = await call("diagnosis", "", live ? { mode: "live", material } : { mode: "demo", demoId: "logic" });
const act = (name, body) => call(name, "/" + session.id, { revision: session.revision, ...body });
assert.equal(session.mode, live ? "live" : "demo");
assert.ok(session.diagnosis.textual_evidence.every(quote => material.passage.includes(quote)));
session = await act("verification and lesson", { action: "verify", response: language === "en"
  ? "I read although as because, so I thought being tired was why Tom kept studying."
  : "我把 although 当成 because，所以误以为 tired 是原因。" });
assert.ok(session.lesson.components.some(component => component.type === "EvidenceHighlight"));
session = await act("new transfer item", { action: "transfer", reflection: language === "en"
  ? "Read both clauses, then check what the connective adds."
  : "用题干的关系词判断两个分句。" });
assert.equal("answerIndex" in session.attempts[0].exercise, false);
const options = session.attempts[0].exercise.options;
const choice = live ? Math.max(0, options.findIndex(option => /contrast|despite|concession|even though/i.test(option))) : 1;
session = await act("answer and review", { action: "answer", choice });
assert.ok(["correct", "incorrect", "review"].includes(session.attempts[0].result.status));
const persisted = await call("stored progress", "/" + session.id);
assert.equal(persisted.attempts[0].result.status, session.attempts[0].result.status);
