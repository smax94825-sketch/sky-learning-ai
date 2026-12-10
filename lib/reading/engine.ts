import { z } from "zod";
import { diagnosisSchema, exerciseSchema, lessonSchema, reviewSchema } from "./contracts.ts";
import type { Diagnosis, Exercise, Lesson, Level, Material, StrategyId } from "./contracts.ts";
import { levelTargets, strategies, verificationProbes } from "./pedagogy.ts";
import type { ModelProvider } from "./provider.ts";
import type { ReadingLanguage } from "./language.ts";
import { englishLevelTargets, englishStrategies, englishVerificationProbes } from "./english.ts";

export function validDiagnosis(result: Diagnosis, material: Material) {
  return new Set(result.candidate_error_types).size === result.candidate_error_types.length &&
    result.textual_evidence.every(quote => material.passage.includes(quote));
}

export function diagnose(provider: ModelProvider, material: Material, language: ReadingLanguage = "zh") {
  const passages = evidenceCandidates(material.passage);
  const schema = diagnosisSchema.extend({
    textual_evidence: z.array(z.enum(passages)).length(1),
    verification_questions: z.array(z.enum(language === "en" ? englishVerificationProbes : verificationProbes)).length(1),
    possible_causes: z.array(z.string().trim().min(1).max(150)).length(1),
    alternative_explanations: z.array(z.string().trim().min(1).max(150)).length(1),
  });
  return provider.generate(
    "You tutor middle-school English reading. Describe only what the student actually wrote or selected. " +
    "An interpretation of the error is a hypothesis, even with a supplied answer key. Check the key against the passage. " +
    "If the key looks inconsistent, the answer is defensible, or evidence is insufficient, say so and include 'undetermined'. " +
    "Select exactly one textual_evidence quote from the supplied evidenceCandidates. Never use the student's reasoning as textual evidence. " +
    "Give one plausible cause and one genuinely different alternative, one short sentence each. " +
    "Choose exactly one of the allowed neutral verification questions suited to the category. " +
    "Do not diagnose any disorder or trait. " +
    "Identify the most plausible category first: word_meaning for a word in context, logic for contrast/cause, evidence for locating support, syntax for structure.",
    { ...material, evidenceCandidates: passages }, schema, result => validDiagnosis(result, material), 540, language,
  );
}

function evidenceCandidates(passage: string) {
  const sentences = new Intl.Segmenter("en", { granularity: "sentence" }).segment(passage);
  const choices = Array.from(sentences, ({ segment }) =>
    (segment.match(/.{1,240}(?:\s+|$)|.{1,240}/gu) ?? []).map(part => part.trim()).filter(Boolean)).flat();
  return [...new Set(choices)].slice(0, 48);
}

export function validLesson(result: Lesson, material: Material, response: string) {
  const types = result.components.map(component => component.type);
  return new Set(types).size === types.length && types.includes("EvidenceHighlight") &&
    (result.verification.status === "inconclusive" ||
      Boolean(result.verification.quote && response.includes(result.verification.quote))) &&
    (!result.verification.quote || response.includes(result.verification.quote)) &&
    result.components.every(component =>
      (component.type !== "EvidenceHighlight" || material.passage.includes(component.quote)) &&
      (component.type !== "InteractiveQuiz" || component.answerIndex < component.options.length));
}

export function teach(provider: ModelProvider, material: Material, diagnosis: Diagnosis, response: string, strategy: StrategyId,
  language: ReadingLanguage = "zh") {
  const task = strategy === "logic" ? "Use a LogicGraph to compare clauses if helpful." :
    "Prefer a ComparisonCard to contrast readings, clues, or options.";
  return provider.generate(
    "Build a short Concrete–Abstraction lesson (middle-school English). Assess the learner's verification response " +
    "against the first possible_cause, not against the answer key. 'supported' means the learner's response confirms " +
    "that proposed reason for the original response, even if the learner can now self-correct. 'weakened' means their " +
    "response contradicts that proposed reason. Use a verbatim learner quote when choosing either. Choose 'inconclusive' " +
    "when the evidence is limited. Include EvidenceHighlight using an exact quote from passageQuotes. Keep prose concise. " +
    task + " Use exactly two or three different component types. Write a transferable principle followed by a " +
    "self-explanation question. Address the current evidence and correct any questionable answer key. Component text is plain text.",
    { material, diagnosis, response, strategy: (language === "en" ? englishStrategies : strategies)[strategy], passageQuotes: evidenceCandidates(material.passage) },
    lessonSchema, result => validLesson(result, material, response), 1050, language,
  );
}

const fingerprint = (value: string) => value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

export function makeExercise(provider: ModelProvider, material: Material, lesson: Lesson, level: Level, previous: Exercise[],
  language: ReadingLanguage = "zh") {
  return provider.generate(
    "Write one new English middle-school reading exercise. Give three distinct options in English, " +
    "one defensible correct choice (zero-based answerIndex), and one exact supporting substring from the new passage. " +
    "Distractors must be contradicted or unsupported by the text. Avoid overlapping options or two paraphrases of the same answer. " +
    "Write a short new English passage (up to 80 words), two gradually stronger hints without the answer, " +
    "and concise feedback and learning objective. Follow the level goal. Use a different situation and wording from previous exercises.",
    { principle: lesson.principle, originalPassage: material.passage, level, goal: (language === "en" ? englishLevelTargets : levelTargets)[level],
      avoid: previous.map(exercise => exercise.passage) },
    exerciseSchema, result => result.answerIndex < result.options.length && result.passage.includes(result.quote) &&
      ![material.passage, ...previous.map(exercise => exercise.passage)]
        .some(passage => fingerprint(passage) === fingerprint(result.passage)), 750, language,
  );
}

export function reviewExercise(provider: ModelProvider, exercise: Exercise, language: ReadingLanguage = "zh") {
  const passageQuotes = evidenceCandidates(exercise.passage);
  const schema = reviewSchema.extend({
    answerIndex: z.number().int().min(-1).max(exercise.options.length - 1),
    quote: z.enum(["", ...passageQuotes]),
  });
  return provider.generate(
    "Independently solve this English reading question using only the new passage. Decide whether exactly one " +
    "option is defensible. If two or more options are defensible, mark ambiguous. If you cannot tell, mark undetermined. " +
    "Set answerIndex to -1 and quote to an empty string unless unique. For unique return the zero-based answerIndex " +
    "and one exact supporting quote chosen from passageQuotes. The first option has index 0, the second has index 1. " +
    "No answer key was given; do not assume one. Keep the reason short.",
    { passage: exercise.passage, question: exercise.question, options: exercise.options, passageQuotes },
    schema, result => result.verdict === "unique"
      ? result.answerIndex >= 0 && result.answerIndex < exercise.options.length &&
        Boolean(result.quote && exercise.passage.includes(result.quote))
      : result.answerIndex === -1 && !result.quote, 400, language,
  );
}
