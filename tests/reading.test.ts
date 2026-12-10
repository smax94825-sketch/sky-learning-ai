import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";
import { diagnosisSchema, exerciseSchema, lessonSchema, materialSchema } from "../lib/reading/contracts.ts";
import { demoExercise, demoIds, demoLesson, demoStart } from "../lib/reading/demo.ts";
import { diagnose, validDiagnosis, validLesson } from "../lib/reading/engine.ts";
import { nextLevel, selectStrategy, verificationProbes } from "../lib/reading/pedagogy.ts";
import { readingProvider } from "../lib/reading/provider.ts";
import type { ModelProvider } from "../lib/reading/provider.ts";
import { InvalidModelOutput } from "../lib/errors.ts";
import { independentTransferPoint } from "../lib/reading/insights.ts";
import type { ReadingView } from "../lib/reading/session.ts";

const dir = await mkdtemp(path.join(tmpdir(), "sky-reading-test-"));
process.env.STUDIO_DATA_DIR = dir;
const { startReading, advanceReading, readSession } = await import("../lib/reading/session.ts");
const { readingRecords, saveTeacherReview } = await import("../lib/reading/records.ts");
const { database } = await import("../lib/store.ts");
after(async () => { database().close(); await rm(dir, { recursive: true, force: true }); });

test("independent transfer trends use only graded, unassisted live attempts", () => {
  type Attempt = ReadingView["attempts"][number];
  const exercise = { passage: "The bell rang.", question: "What rang?", options: ["The bell", "The phone"], objective: "Find textual evidence.", hints: [] };
  const attempt = (status: NonNullable<Attempt["result"]>["status"], hintsUsed: number): Attempt => ({
    level: 1, hintsUsed, exercise, result: { status, choice: 0, feedback: "Review the passage." },
  });
  const sample = {
    id: "test", updatedAt: "2026-12-08T05:00:00.000Z",
    attempts: [attempt("correct", 0), attempt("incorrect", 0), attempt("correct", 1), attempt("review", 0)],
  };
  assert.deepEqual(independentTransferPoint({ ...sample, mode: "live" }),
    { id: sample.id, updatedAt: sample.updatedAt, correct: 1, graded: 2 });
  assert.equal(independentTransferPoint({ ...sample, mode: "demo" }), null);
  assert.equal(independentTransferPoint({ ...sample, mode: "live", attempts: [attempt("review", 0), attempt("correct", 2)] }), null);
});

test("all demo fixtures pass the same structure and exact-quote checks as live output", () => {
  for (const language of ["zh", "en"] as const) {
    for (const id of demoIds) {
      const { material, diagnosis } = demoStart(id, language);
      const lesson = demoLesson(id, language);
      assert.ok(materialSchema.safeParse(material).success);
      assert.ok(diagnosisSchema.safeParse(diagnosis).success);
      assert.ok(validDiagnosis(diagnosis, material));
      assert.ok(lessonSchema.safeParse(lesson).success);
      assert.ok(validLesson(lesson, material, "My answer"));
      const exercises = ([1, 2, 3] as const).map(level => exerciseSchema.parse(demoExercise(id, level, [], language)));
      for (const exercise of exercises) {
        assert.ok(exercise.passage.includes(exercise.quote));
        assert.ok(exercise.answerIndex < exercise.options.length);
      }
      if (language === "en") assert.doesNotMatch(JSON.stringify([material, diagnosis, lesson, exercises]), /\p{Script=Han}/u);
    }
  }
});

test("fabricated evidence, ungrounded verification, unknown components and repeated options are invalid", () => {
  const { material, diagnosis } = demoStart("logic");
  const lesson = demoLesson("logic");
  assert.equal(validDiagnosis({ ...diagnosis, textual_evidence: ["A fabricated quote"] }, material), false);
  assert.equal(validLesson({ ...lesson, verification: { status: "supported", quote: "Other answer", note: "Invalid" } },
    material, "My answer"), false);
  assert.equal(lessonSchema.safeParse({ ...lesson, components: [{ type: "RawHTML" }, ...lesson.components.slice(0, 2)] }).success, false);
  assert.equal(materialSchema.safeParse({ ...material, options: ["True", " true "] }).success, false);
});

test("strategy and transfer progression follow observable evidence", () => {
  const { diagnosis } = demoStart("logic");
  assert.equal(selectStrategy({ ...diagnosis, recommended_strategy: "word_parts" }), "logic");
  assert.equal(nextLevel(1, "correct", 0), 2);
  assert.equal(nextLevel(2, "correct", 0), 3);
  assert.equal(nextLevel(2, "correct", 1), 2);
  assert.equal(nextLevel(3, "incorrect", 0), 2);
  assert.equal(nextLevel(2, "review", 0), 2);
});

test("sessions isolate owners and revisions and hide unreleased hints and answers", async () => {
  const owner = "reading-test-user";
  let item = await startReading(owner, { mode: "demo", demoId: "logic" }, null);
  const { id } = item;
  assert.throws(() => readSession("another-user", id), /找不到/);
  await assert.rejects(advanceReading(owner, id, { action: "transfer", revision: 0, reflection: "" }, null), /先完成/);
  item = await advanceReading(owner, id, { action: "verify", revision: item.revision, response: "我把 although 看成了 because。" }, null);
  item = await advanceReading(owner, id, { action: "transfer", revision: item.revision, reflection: "分开读分句" }, null);
  assert.deepEqual(item.attempts[0].exercise.hints, []);
  assert.equal("answerIndex" in item.attempts[0].exercise, false);
  await assert.rejects(advanceReading(owner, id, { action: "hint", revision: 0 }, null), /已更新/);
  item = await advanceReading(owner, id, { action: "hint", revision: item.revision }, null);
  assert.equal(item.attempts[0].exercise.hints.length, 1);
  item = await advanceReading(owner, id, { action: "answer", revision: item.revision, choice: 1 }, null);
  assert.equal(item.attempts[0].result?.status, "correct");
  assert.equal(item.nextLevel, 1);
  assert.equal(readSession(owner, id).reflection, "分开读分句");
  await assert.rejects(advanceReading(owner, id, { action: "answer", revision: item.revision, choice: 0 }, null), /未提交/);
});

test("live mode requires a configured provider and never returns preset reasoning", async () => {
  await assert.rejects(startReading("reading-test-user", { mode: "live", material: demoStart("word").material }, null), /尚未配置/);
});

test("independent review failures save the response without an automatic grade", async () => {
  const { material, diagnosis } = demoStart("logic");
  const fixture = { ...diagnosis, verification_questions: [verificationProbes[1]] };
  const answers = [fixture, demoLesson("logic"), demoExercise("logic", 1, [])];
  const provider: ModelProvider = {
    model: "test",
    async generate(_prompt, _input, schema, check) {
      if (!answers.length) throw new InvalidModelOutput();
      const result = schema.parse(answers.shift());
      assert.ok(check(result));
      return result;
    },
  };
  const owner = "review-failure-test";
  let session = await startReading(owner, { mode: "live", material }, provider);
  const { id } = session;
  session = await advanceReading(owner, id, { action: "verify", revision: session.revision, response: "我看了两个分句。" }, provider);
  session = await advanceReading(owner, id, { action: "transfer", revision: session.revision, reflection: "" }, provider);
  session = await advanceReading(owner, id, { action: "answer", revision: session.revision, choice: 1 }, provider);
  assert.equal(session.attempts[0].result?.status, "review");
  assert.equal(session.attempts[0].result?.answerIndex, undefined);
  assert.equal(session.nextLevel, 1);
});

test("manual review preserves original evidence and obeys session ownership", async () => {
  const owner = "teacher-test";
  const session = await startReading(owner, { mode: "demo", demoId: "word" }, null);
  assert.throws(() => saveTeacherReview("stranger", session.id, { category: "evidence", note: "修改" }), /找不到/);
  assert.deepEqual(readingRecords("stranger"), []);
  saveTeacherReview(owner, session.id, { category: "evidence", note: "保留原句以供复查" });
  assert.equal(readingRecords(owner)[0].review?.category, "evidence");
  assert.equal(readSession(owner, session.id).diagnosis.candidate_error_types[0], "word_meaning");
});

test("provider retries structural and evidence failures and returns a clear error after the limit", async context => {
  const { material, diagnosis: fixture } = demoStart("word");
  const diagnosis = { ...fixture, textual_evidence: [material.passage], verification_questions: [verificationProbes[0]] };
  const originalBase = process.env.READING_MODEL_BASE_URL;
  const originalId = process.env.READING_MODEL_ID;
  context.after(() => {
    for (const [key, value] of [["READING_MODEL_BASE_URL", originalBase], ["READING_MODEL_ID", originalId]] as const) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
  process.env.READING_MODEL_BASE_URL = "http://127.0.0.1:8181/v1";
  process.env.READING_MODEL_ID = "synthetic-response";
  let calls = 0;
  const fake = context.mock.method(globalThis, "fetch", async () => {
    calls++;
    const content = { ...diagnosis, textual_evidence: calls === 2 ? diagnosis.textual_evidence : ["fabricated"] };
    return Response.json({ choices: [{ finish_reason: "stop", message: { content: JSON.stringify(content) } }] });
  });
  const provider = readingProvider();
  assert.ok(provider);
  assert.deepEqual(await diagnose(provider, material), diagnosis);
  assert.equal(fake.mock.callCount(), 2);
  await assert.rejects(diagnose(provider, material), /两次未返回/);
  assert.equal(fake.mock.callCount(), 4);
});
