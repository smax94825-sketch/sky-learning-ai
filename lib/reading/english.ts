import type { Diagnosis, Level, StrategyId } from "./contracts.ts";

export const englishDimensionNames: Record<Diagnosis["candidate_error_types"][number], string> = {
  decoding: "Word recognition", word_meaning: "Meaning in context", syntax: "Sentence structure",
  integration: "Connecting ideas", logic: "Logical relationships", evidence: "Locating evidence",
  inference: "Inference and transfer", monitoring: "Checking understanding", undetermined: "Undetermined",
};

export const englishStrategies = {
  word_contrast: { name: "Compare word meanings", goal: "Use grammar and collocation to infer meaning", form: "Compare two uses of the same word", exit: "Identify a clue that narrows the meaning" },
  word_parts: { name: "Analyze word parts", goal: "Use morphology and context to infer meaning", form: "Mark the root, affixes and context clues", exit: "Check a prediction against the sentence" },
  syntax: { name: "Unpack the sentence", goal: "Distinguish the main clause from modifiers", form: "Read the sentence with and without its modifiers", exit: "Explain who did what" },
  logic: { name: "Map the logical relationship", goal: "Distinguish concession, cause and other relationships", form: "Link two clauses and label the connective", exit: "Explain how the connective relates the clauses" },
  evidence: { name: "Locate textual evidence", goal: "Match an answer to the passage", form: "Highlight the relevant sentence", exit: "Point to the sentence and explain what it rules out" },
  text_structure: { name: "Analyze text structure", goal: "Distinguish a main idea from supporting details", form: "Compare a claim with its support", exit: "Summarize what two details have in common" },
  compare: { name: "Compare worked examples", goal: "Identify a structure that carries over", form: "Place evidence and distractors side by side", exit: "State a rule that applies to another example" },
  self_explain: { name: "Explain the reasoning", goal: "Connect an answer with its evidence", form: "Ask for a clue and invite a restatement", exit: "Explain the answer or identify missing evidence" },
  scaffold: { name: "Offer graduated support", goal: "Find an evidence trail in steps", form: "Offer a direction cue, then a more specific hint", exit: "Identify the evidence with support" },
  fade: { name: "Fade the hints", goal: "Apply the method with less guidance", form: "Change the wording and remove hints", exit: "Complete a harder item independently" },
  variation: { name: "Practice with a variation", goal: "Use the same method in a new situation", form: "Change the context and options", exit: "Answer the new item using textual evidence" },
} satisfies Record<StrategyId, { name: string; goal: string; form: string; exit: string }>;

export const englishVerificationProbes = [
  "What job does this word do in the sentence? Which nearby words support your interpretation?",
  "Restate the two ideas separately. Which word helped you decide how they are related?",
  "Which words from the question would you use to search the passage? Point to a sentence that supports your choice.",
  "Who did what? Identify the main clause and explain what the remaining words add.",
  "What did you infer, and which details does the passage actually state?",
  "Which clue supports your choice? If the evidence is incomplete, say what is missing.",
] as const;

export const englishLevelTargets: Record<Level, string> = {
  1: "Change the people, objects, or setting. Keep the question and relation structure comparable.",
  2: "Move to a different context that requires the same reading method.",
  3: "Change how or where the clue appears. The learner applies the method independently, without hints.",
};
