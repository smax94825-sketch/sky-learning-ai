import type { Diagnosis, Level, StrategyId } from "./contracts.ts";

// Teaching conditions and observable exits. These labels do not measure underlying ability.
export const strategies = {
  word_contrast: { name: "词义对比", goal: "从词性和搭配判断语境义", form: "比较同一词的两种用法", exit: "指出限制词义的搭配" },
  word_parts: { name: "构词法分析", goal: "结合词形与上下文理解词义", form: "标出词缀、词根和语境线索", exit: "用语境核对构词预测" },
  syntax: { name: "句法拆解", goal: "分清主干与修饰成分", form: "对照去掉修饰语前后的句子", exit: "准确复述谁做了什么" },
  logic: { name: "逻辑关系可视化", goal: "区分让步、因果等篇章关系", form: "连接两个分句并标出关系词", exit: "解释关系词和两个分句如何配合" },
  evidence: { name: "文本证据定位", goal: "把答案对应到原文", form: "高亮足以支持选项的句子", exit: "指出原句并说明它排除了哪个选项" },
  text_structure: { name: "篇章结构分析", goal: "区分主旨与细节", form: "比较段落主张与支持材料", exit: "用两处材料概括共同观点" },
  compare: { name: "对比例题", goal: "辨认可迁移的共同结构", form: "并排展示证据和干扰项", exit: "说出可在另一道题使用的规则" },
  self_explain: { name: "自我解释", goal: "说清答案和依据如何连接", form: "先追问依据，再邀请复述", exit: "能用文本证据解释选择或说明为何无法判断" },
  scaffold: { name: "支架教学", goal: "逐步找到线索", form: "先问方向，按需给进一步提示", exit: "使用提示指出文本依据" },
  fade: { name: "支架渐隐", goal: "减少提示后仍能完成同类任务", form: "更换表达并隐藏提示入口", exit: "独立完成较高一级的变式" },
  variation: { name: "变式训练", goal: "在新语境使用同一方法", form: "更换语境和选项表达", exit: "在新材料中给出有证据的答案" },
} satisfies Record<StrategyId, { name: string; goal: string; form: string; exit: string }>;

const byDimension: Record<Diagnosis["candidate_error_types"][number], StrategyId[]> = {
  decoding: ["word_parts", "scaffold"], word_meaning: ["word_contrast", "word_parts"],
  syntax: ["syntax", "compare"], integration: ["text_structure", "compare"],
  logic: ["logic", "compare"], evidence: ["evidence", "compare"],
  inference: ["evidence", "compare"], monitoring: ["self_explain", "scaffold"],
  undetermined: ["self_explain"],
};

export function selectStrategy(diagnosis: Diagnosis): StrategyId {
  const eligible = byDimension[diagnosis.candidate_error_types[0]];
  return eligible.includes(diagnosis.recommended_strategy) ? diagnosis.recommended_strategy : eligible[0];
}

export const verificationProbes = [
  "这个词在句子里做什么？它前后的哪些词支持你的解释？",
  "请分别说说两个分句的意思。哪个词帮助你判断它们之间的关系？",
  "你会用题干里的哪几个词找原文？请指出一句能支持你选项的话。",
  "句子里是谁做了什么？请把主干和补充说明分别说出来。",
  "你从原文哪些地方作出这个推断？其中哪些信息是原文明说的？",
  "你的答案来自哪条线索？如果证据不足，请指出缺了什么信息。",
] as const;

export function nextLevel(level: Level, result: "correct" | "incorrect" | "review", hints: number): Level {
  if (result === "review" || (result === "correct" && hints > 0)) return level;
  if (result === "correct") return level === 1 ? 2 : 3;
  return level === 3 ? 2 : 1;
}

export const levelTargets: Record<Level, string> = {
  1: "改变表层人物、物体或地点，保持题型和关系结构",
  2: "更换场景，在不同语境考查同一方法",
  3: "改变线索表达或位置，需要独立使用方法。界面将隐藏提示",
};
