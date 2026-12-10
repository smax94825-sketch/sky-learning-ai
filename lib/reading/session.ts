import { randomUUID } from "node:crypto";
import { InvalidModelOutput } from "../errors.ts";
import { database } from "../store.ts";
import type { Action, Diagnosis, Exercise, Lesson, Level, Material, Start, StrategyId } from "./contracts.ts";
import { demoExercise, demoLesson, demoStart } from "./demo.ts";
import { diagnose, makeExercise, reviewExercise, teach } from "./engine.ts";
import { nextLevel, selectStrategy } from "./pedagogy.ts";
import type { ModelProvider } from "./provider.ts";
import type { ReadingLanguage } from "./language.ts";
import { ReadingError } from "./errors.ts";

type AttemptResult = {
  choice: number;
  status: "correct" | "incorrect" | "review";
  answerIndex?: number;
  quote?: string;
  feedback: string;
  reviewedBy?: string;
};
type Attempt = {
  exercise: Exercise;
  level: Level;
  hintsUsed: number;
  result?: AttemptResult;
};
type Session = {
  id: string;
  revision: number;
  mode: Start["mode"];
  language?: ReadingLanguage;
  model: string | null;
  demoId?: Extract<Start, { mode: "demo" }>["demoId"];
  material: Material;
  diagnosis: Diagnosis;
  strategy: StrategyId;
  verificationResponse?: string;
  lesson?: Lesson;
  reflection?: string;
  attempts: Attempt[];
  nextLevel: Level;
  exhausted: boolean;
  updatedAt: string;
};

export function readingDatabase() {
  const db = database();
  db.exec(`CREATE TABLE IF NOT EXISTS reading_sessions (
    id TEXT PRIMARY KEY, owner TEXT NOT NULL, revision INTEGER NOT NULL, state TEXT NOT NULL
  )`);
  return db;
}

function clientView(session: Session) {
  return {
    ...session,
    attempts: session.attempts.map(({ exercise, hintsUsed, result, level }) => ({
      level, hintsUsed, result,
      exercise: { passage: exercise.passage, question: exercise.question, options: exercise.options,
        objective: exercise.objective, hints: exercise.hints.slice(0, hintsUsed) },
    })),
  };
}
export type ReadingView = ReturnType<typeof clientView>;

const maxAttempts = 10;
const active = new Set<string>();
const usage = new Map<string, number[]>();
const windowMs = 10 * 60_000;

function requireModel(provider: ModelProvider | null) {
  if (!provider) throw new ReadingError("实时 AI 模型尚未配置。你可以手动选择离线演示。",
    "Live AI is unavailable. You can open a preset case in Demo Mode.", 503);
  return provider;
}

async function modelRequest<T>(owner: string, task: () => Promise<T>): Promise<T> {
  if (active.has(owner) || active.size >= 4) throw new ReadingError("已有模型请求正在处理。", "A model request is already running.", 429);
  const now = Date.now();
  for (const [key, times] of usage) {
    if (times[times.length - 1] <= now - windowMs) usage.delete(key);
  }
  const recent = (usage.get(owner) ?? []).filter(time => time > now - windowMs);
  if (recent.length >= 30) throw new ReadingError("该工作台 10 分钟内的模型调用次数已达上限。",
    "This workspace has reached its ten-minute model request limit.", 429);
  usage.set(owner, [...recent, now]);
  active.add(owner);
  try { return await task(); }
  finally { active.delete(owner); }
}

export async function startReading(owner: string, input: Start, provider: ModelProvider | null, language: ReadingLanguage = "zh") {
  const model = input.mode === "live" ? requireModel(provider) : null;
  const { material, diagnosis } = input.mode === "demo" ? demoStart(input.demoId, language) : {
    material: input.material,
    diagnosis: await modelRequest(owner, () => diagnose(requireModel(model), input.material, language)),
  };
  const session: Session = {
    id: randomUUID(), revision: 0, mode: input.mode, model: model?.model ?? null, language,
    ...(input.mode === "demo" ? { demoId: input.demoId } : {}),
    material, diagnosis, strategy: selectStrategy(diagnosis), attempts: [], nextLevel: 1, exhausted: false,
    updatedAt: new Date().toISOString(),
  };
  readingDatabase().prepare("INSERT INTO reading_sessions (id,owner,revision,state) VALUES (?,?,?,?)")
    .run(session.id, owner, session.revision, JSON.stringify(session));
  return clientView(session);
}

function load(owner: string, id: string, language?: ReadingLanguage): Session {
  const row = readingDatabase().prepare("SELECT state FROM reading_sessions WHERE owner=? AND id=?")
    .get(owner, id) as { state: string } | undefined;
  const session = row ? JSON.parse(row.state) as Session : undefined;
  if (!session || (language && (session.language ?? "zh") !== language)) {
    throw new ReadingError("找不到这次阅读练习。", "This reading session could not be found.", 404);
  }
  return session;
}

export function readSession(owner: string, id: string, language?: ReadingLanguage) { return clientView(load(owner, id, language)); }

export async function advanceReading(owner: string, id: string, input: Action, provider: ModelProvider | null, language?: ReadingLanguage) {
  const session = load(owner, id, language);
  const sessionLanguage = session.language ?? "zh";
  const stale = () => new ReadingError("练习已更新，请刷新当前记录。", "This session has changed. Reload it to continue.", 409);
  if (session.revision !== input.revision) throw stale();
  const current = session.attempts.at(-1);
  const live = <T>(task: (model: ModelProvider) => Promise<T>) => {
    const model = requireModel(provider);
    if (model.model !== session.model) throw new ReadingError("模型配置已变更，请开始新的阅读练习。",
      "The model configuration has changed. Start a new reading session.", 409);
    return modelRequest(owner, () => task(model));
  };
  switch (input.action) {
    case "verify":
      if (session.lesson) throw new ReadingError("这次追问已经提交。", "You have already answered this follow-up question.", 409);
      session.lesson = session.demoId ? demoLesson(session.demoId, sessionLanguage)
        : await live(model => teach(model, session.material, session.diagnosis, input.response, session.strategy, sessionLanguage));
      session.verificationResponse = input.response;
      break;
    case "transfer": {
      const lesson = session.lesson;
      if (!lesson || (current && !current.result) || session.exhausted) {
        throw new ReadingError("请先完成当前学习步骤。", "Finish the current step before continuing.", 409);
      }
      const previous = session.attempts.map(attempt => attempt.exercise);
      const exercise = session.demoId ? demoExercise(session.demoId, session.nextLevel, previous, sessionLanguage)
        : await live(model => makeExercise(model, session.material, lesson, session.nextLevel, previous, sessionLanguage));
      if (exercise) session.attempts.push({ exercise, level: session.nextLevel, hintsUsed: 0 });
      else session.exhausted = true;
      if (input.reflection) session.reflection = input.reflection;
      break;
    }
    case "hint":
      if (!current || current.result || current.level === 3 || current.hintsUsed >= current.exercise.hints.length) {
        throw new ReadingError("本题暂无更多提示。", "There are no more hints for this item.", 409);
      }
      current.hintsUsed++;
      break;
    case "answer": {
      if (!current || current.result || input.choice >= current.exercise.options.length) {
        throw new ReadingError("请为当前未提交的练习选择有效选项。", "Choose a valid option for the current unanswered item.", 409);
      }
      const { exercise, level, hintsUsed } = current;
      const review = session.demoId ? null : await live(model => reviewExercise(model, exercise, sessionLanguage)).catch(error => {
        if (!(error instanceof InvalidModelOutput)) throw error;
        return { verdict: "undetermined", answerIndex: -1, quote: "", reason: sessionLanguage === "en"
          ? "The model review failed the structure or evidence check." : "模型复核结果未通过结构或原文证据校验。" } as const;
      });
      const needsReview = review && (review.verdict !== "unique" || review.answerIndex !== exercise.answerIndex);
      const status = needsReview ? "review" : input.choice === exercise.answerIndex ? "correct" : "incorrect";
      current.result = {
        choice: input.choice, status,
        ...(!needsReview ? { answerIndex: exercise.answerIndex, quote: review?.quote ?? exercise.quote } : {}),
        feedback: needsReview ? (sessionLanguage === "en"
          ? "The reviewer could not confirm a unique answer. This response has been saved for human review."
          : "出题与独立复核未一致，本题暂缓判分，建议人工复核。") : exercise.feedback,
        ...(review ? { reviewedBy: review.reason } : {}),
      };
      session.nextLevel = nextLevel(level, status, hintsUsed);
      if (session.attempts.length >= maxAttempts) session.exhausted = true;
      break;
    }
  }
  session.revision++;
  session.updatedAt = new Date().toISOString();
  const result = readingDatabase().prepare("UPDATE reading_sessions SET revision=?,state=? WHERE owner=? AND id=? AND revision=?")
    .run(session.revision, JSON.stringify(session), owner, id, input.revision);
  if (result.changes !== 1) throw stale();
  return clientView(session);
}
