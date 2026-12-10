import { z } from "zod";

const text = (max: number) => z.string().trim().min(1).max(max);
const fields = (max: number, low = 1, high = 3) => z.array(text(max)).min(low).max(high);
const choices = z.array(text(250)).min(2).max(4).refine(items =>
  new Set(items.map(item => item.toLowerCase())).size === items.length,
);

export const dimensions = [
  "decoding", "word_meaning", "syntax", "integration",
  "logic", "evidence", "inference", "monitoring", "undetermined",
] as const;
export const dimensionNames: Record<(typeof dimensions)[number], string> = {
  decoding: "词汇与文字解码", word_meaning: "词义与语境", syntax: "句法结构",
  integration: "语义整合", logic: "篇章逻辑", evidence: "证据定位",
  inference: "推理与迁移", monitoring: "自我监控", undetermined: "目前无法区分",
};

export const strategyIds = [
  "word_contrast", "word_parts", "syntax", "logic", "evidence", "text_structure",
  "compare", "self_explain", "scaffold", "fade", "variation",
] as const;

export const materialSchema = z.strictObject({
  passage: text(6000),
  question: text(800),
  options: z.union([z.tuple([]), choices]),
  referenceAnswer: z.string().trim().max(500).default(""),
  answer: text(500),
  reasoning: z.string().trim().max(1500).default(""),
});

export const diagnosisSchema = z.strictObject({
  observed_error: text(360),
  candidate_error_types: z.array(z.enum(dimensions)).min(1).max(3),
  textual_evidence: fields(300),
  possible_causes: fields(250),
  alternative_explanations: fields(250),
  uncertainty: z.enum(["high", "medium", "low"]),
  verification_questions: fields(240, 1, 1),
  recommended_strategy: z.enum(strategyIds),
  next_action: z.literal("verify"),
});

const componentTitle = { title: text(100) };
export const componentSchema = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("ComparisonCard"), ...componentTitle,
    items: z.array(z.strictObject({ label: text(80), detail: text(220) })).length(2) }),
  z.strictObject({ type: z.literal("EvidenceHighlight"), ...componentTitle, quote: text(300), note: text(250) }),
  z.strictObject({ type: z.literal("LogicGraph"), ...componentTitle,
    left: text(160), relation: text(90), right: text(160), note: text(220) }),
  z.strictObject({ type: z.literal("InteractiveQuiz"), ...componentTitle,
    question: text(260), options: choices, answerIndex: z.number().int().min(0).max(3), feedback: text(240) }),
]);

export const lessonSchema = z.strictObject({
  verification: z.strictObject({
    status: z.enum(["supported", "weakened", "inconclusive"]),
    quote: z.string().trim().max(250),
    note: text(280),
  }),
  title: text(100),
  components: z.array(componentSchema).min(2).max(4),
  principle: text(320),
  selfExplanation: text(260),
});

export const levels = [1, 2, 3] as const;
export const exerciseSchema = z.strictObject({
  passage: text(1000), question: text(280), options: choices,
  answerIndex: z.number().int().min(0).max(3),
  quote: text(320), feedback: text(300), objective: text(230),
  hints: z.array(text(220)).length(2),
});
export const reviewSchema = z.strictObject({
  verdict: z.enum(["unique", "ambiguous", "undetermined"]),
  answerIndex: z.number().int().min(-1).max(3), quote: z.string().trim().max(320),
  reason: text(250),
});

export const startSchema = z.discriminatedUnion("mode", [
  z.strictObject({ mode: z.literal("demo"), demoId: z.enum(["logic", "word", "evidence"]) }),
  z.strictObject({ mode: z.literal("live"), material: materialSchema }),
]);
const revision = z.number().int().nonnegative();
export const actionSchema = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("verify"), revision, response: text(1000) }),
  z.strictObject({ action: z.literal("transfer"), revision, reflection: z.string().trim().max(1000).default("") }),
  z.strictObject({ action: z.literal("hint"), revision }),
  z.strictObject({ action: z.literal("answer"), revision, choice: z.number().int().min(0).max(3) }),
]);

export type Material = z.infer<typeof materialSchema>;
export type Diagnosis = z.infer<typeof diagnosisSchema>;
export type Lesson = z.infer<typeof lessonSchema>;
export type Component = z.infer<typeof componentSchema>;
export type Exercise = z.infer<typeof exerciseSchema>;
export type Review = z.infer<typeof reviewSchema>;
export type Start = z.infer<typeof startSchema>;
export type Action = z.infer<typeof actionSchema>;
export type StrategyId = (typeof strategyIds)[number];
export type Level = (typeof levels)[number];
