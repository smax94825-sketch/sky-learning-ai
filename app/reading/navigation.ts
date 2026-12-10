import type { ReadingLanguage } from "../../lib/reading/language";
import type { ReadingView } from "../../lib/reading/session";
import { readingHome } from "./client";

export const learningStages = ["diagnosis", "lesson", "transfer"] as const;
export type LearningStage = (typeof learningStages)[number];
export type ReadingPage = "home" | LearningStage | "records";

export const pageLabels: Record<ReadingPage, Record<ReadingLanguage, string>> = {
  home: { zh: "学习首页", en: "Learning Home" },
  diagnosis: { zh: "认知诊断", en: "Diagnosis" },
  lesson: { zh: "可视化教学", en: "Visual Lesson" },
  transfer: { zh: "迁移训练", en: "Transfer Practice" },
  records: { zh: "学习档案", en: "Learning Records" },
};

export function readingPath(language: ReadingLanguage, page: ReadingPage) {
  return readingHome(language) + "/" + page;
}

export function isLearningStage(value: string): value is LearningStage {
  return learningStages.some(stage => stage === value);
}

export function resumeStage(session: ReadingView): LearningStage {
  return session.attempts.length ? "transfer" : session.lesson ? "lesson" : "diagnosis";
}
