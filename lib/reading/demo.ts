import type { Diagnosis, Exercise, Lesson, Level, Material } from "./contracts.ts";
import type { ReadingLanguage } from "./language.ts";

const examples = {
  logic: {
    material: { passage: "Although Tom was tired, he continued studying.",
      question: "What is the relationship between the two ideas?", options: ["Cause", "Concession", "Sequence"],
      referenceAnswer: "Concession", answer: "Cause", reasoning: "因为 Tom 很累，所以他继续学习。" },
    quote: "Although Tom was tired, he continued studying.",
    observed: "学生选择了 Cause，并把 tired 解释为 continued studying 的原因。",
    dimension: "logic", strategy: "logic",
    cause: "可能把 although 当成 because，或把两个分句默认连成因果。",
    alternative: "也可能读懂了分句，却把选项术语 Cause 和 Concession 记反。",
    probe: "请用自己的话说说 although 在这句话里连接了什么。哪半句是你判断关系的依据？",
    title: "看见让步与因果的区别",
    note: "疲倦通常会让人停下，但 Tom 继续学习，后半句表达与预期不同的事实。",
    pair: [{ label: "Because · 因果", detail: "前一件事能解释后一件事为什么发生。" }, { label: "Although · 让步", detail: "即使存在一个不利条件，另一件事仍发生。" }],
    principle: "先分别读懂两个分句，再问前一件事是后一件事的原因，还是原本会让它更难发生的条件。",
    reflection: "如果把 continued studying 改成 went to bed，连词和关系会怎么变？",
    drills: [
      ["Although Mina was cold, she stayed outside.", "How are the ideas related?", ["Being cold caused her to stay.", "She stayed despite the cold.", "She became cold after going indoors."], 1],
      ["The library was small, but it had books in twelve languages.", "What does but show?", ["A contrast with what one might expect.", "The cause of the library's size.", "Two events in time order."], 0],
      ["The team had only four players. Even so, they won the match.", "What is the role of the first sentence?", ["It explains why the team won.", "It shows when the team won.", "It gives a reason the victory might be surprising."], 2],
    ],
  },
  word: {
    material: { passage: "He booked a room near the station.", question: "What does booked mean here?",
      options: ["Reserved", "Read", "Sold"], referenceAnswer: "Reserved", answer: "Read", reasoning: "book 是书，所以 booked 与读书有关。" },
    quote: "booked a room",
    observed: "学生选了 Read，并用名词 book 的常见意思解释 booked。",
    dimension: "word_meaning", strategy: "word_contrast",
    cause: "可能先套用熟悉的名词义，忽略了动词位置与 a room 的搭配。",
    alternative: "也可能知道这里需要动作，但没有学过 book 的预订义。",
    probe: "booked 在这个句子里承担什么作用？a room 能帮你排除哪些解释？",
    title: "让词义服从句子和搭配",
    note: "booked 在主语后充当谓语，a room 是动作对象。两条线索共同支持‘预订’。",
    pair: [{ label: "a book · 一本书", detail: "book 是表示事物的名词。" }, { label: "book a room · 预订房间", detail: "book 是描述动作的动词，后接预订对象。" }],
    principle: "先看这个词在句中充当什么成分，再用与它搭配的词判断哪一种意思成立。",
    reflection: "a ticket 和 a novel 放在 book 后面，会怎样改变你对这个表达的判断？",
    drills: [
      ["Aya booked two seats for the school play.", "What did Aya do?", ["She reserved two seats.", "She read about two seats.", "She repaired two seats."], 0],
      ["Please book a table for six before Friday.", "What does book mean here?", ["Draw the table.", "Reserve the table.", "Buy a book about tables."], 1],
      ["The guide will charge ten yuan for the night walk.", "What does charge mean here?", ["Run toward visitors.", "Put energy into a battery.", "Ask people to pay."], 2],
    ],
  },
  evidence: {
    material: { passage: "Leo arrived early to water the garden. At noon he stayed because it was raining and he had no umbrella. His sister arrived later with a spare umbrella.",
      question: "Why did Leo stay at noon?", options: ["To water the garden", "Because he had no umbrella in the rain", "To wait for lunch"],
      referenceAnswer: "Because he had no umbrella in the rain", answer: "To water the garden", reasoning: "第一句提到他给花园浇水。" },
    quote: "At noon he stayed because it was raining and he had no umbrella.",
    observed: "学生引用了第一句的浇水信息。题目问的是中午留下的原因。",
    dimension: "evidence", strategy: "evidence",
    cause: "可能找到了同一人物的相关信息，却没有用 at noon 和 stayed 两个条件重新定位。",
    alternative: "也可能跳过了题目中的时间短语，或者把两次行动当成同一次。",
    probe: "你会用题目里的哪两个词重新定位？请指出其中一句可以支持你选项的原文。",
    title: "用题干条件筛选证据",
    note: "第二句同时出现 at noon、stayed 和 because，和题目询问的时间、动作、原因对齐。",
    pair: [{ label: "早到的目的", detail: "第一句里的 to water the garden 对应 arrived early。" }, { label: "中午留下的原因", detail: "第二句里的 because 对应 stayed at noon。" }],
    principle: "先圈定题目中的人物、动作和限定条件，再去找同时满足这些条件的原句。",
    reflection: "第一句确实写了浇水。还需要从题目核对什么，才能决定这是不是答案？",
    drills: [
      ["Jo came early to feed the fish. She left at noon because she had a dentist appointment.", "Why did Jo leave at noon?", ["To feed the fish.", "To go to a dentist appointment.", "To buy lunch."], 1],
      ["The club met indoors on Tuesday because of heavy rain. It met outdoors on Friday to practice for the race.", "Why did the club meet outdoors on Friday?", ["To practice for the race.", "Because it was raining.", "To choose a new leader."], 0],
      ["Nora went to the gym to return a ball. Once there, she saw a lost dog and stayed until its owner arrived.", "What kept Nora at the gym?", ["She had a sports lesson.", "She wanted to return a ball.", "She was waiting for the dog's owner."], 2],
    ],
  },
} as const;

export type DemoId = keyof typeof examples;
export const demoIds = Object.keys(examples) as DemoId[];

const englishDemo = {
  logic: {
    reasoning: "Tom kept studying because he was tired.",
    observed: "The learner chose Cause and treated Tom's tiredness as the reason he kept studying.",
    cause: "The learner may have read although as because.",
    alternative: "They may understand the sentence but confuse the labels Cause and Concession.",
    probe: "Restate the two ideas separately. Which word helped you decide how they are related?",
    title: "Read the relationship between two ideas",
    note: "Being tired might make someone stop. Tom kept studying despite that obstacle.",
    pair: [
      { label: "Because · Cause", detail: "One event explains why another event happened." },
      { label: "Although · Concession", detail: "One event happened despite a condition that could have prevented it." },
    ],
    principle: "Read each clause on its own. Then ask whether the first idea explains the second or presents a condition that makes it surprising.",
    reflection: "If Tom went straight to bed, which connective would fit and why?",
  },
  word: {
    reasoning: "I saw book in booked and thought it meant reading.",
    observed: "The learner chose Read, using the familiar noun book to interpret the verb booked.",
    cause: "They may have missed the verb position or the phrase a room.",
    alternative: "They might have identified a verb but never encountered book in its reservation sense.",
    probe: "What job does booked do in the sentence? What does a room tell you about its meaning?",
    title: "Let context decide the meaning",
    note: "Booked is doing the work of a verb. Its object, a room, supports the meaning reserved.",
    pair: [
      { label: "a book", detail: "Here book is a noun for something you can read." },
      { label: "book a room", detail: "Here book is a verb meaning to reserve something." },
    ],
    principle: "Identify the word's role in the sentence and look at the words that regularly appear with it.",
    reflection: "What would a ticket and a novel suggest about the meaning and use of book?",
  },
  evidence: {
    reasoning: "The first sentence mentions watering the garden.",
    observed: "The learner cited the reason for arriving early. The question asks why Leo stayed at noon.",
    cause: "They may have found a detail about Leo without checking the time and action in the question.",
    alternative: "They may have treated arriving and staying as parts of a single event.",
    probe: "Which words from the question would you use to find the answer? Point to a sentence that supports your choice.",
    title: "Match the evidence to the question",
    note: "The second sentence contains at noon, stayed and because. It addresses the time, action and reason together.",
    pair: [
      { label: "Why he arrived early", detail: "The first sentence explains that he came to water the garden." },
      { label: "Why he stayed at noon", detail: "The second sentence explains the rain and the missing umbrella." },
    ],
    principle: "Find the person, action and limiting details in the question. Then look for a sentence that addresses all of them.",
    reflection: "The first sentence mentions watering. Which details from the question tell you whether that evidence fits?",
  },
};

const levelOneRetry = {
  logic: ["Although the tent was old, it kept us dry.", "What does although show?",
    ["The tent stayed dry because it was old.", "They bought the tent after the rain.", "The result went against an expectation."], 2],
  word: ["My aunt booked a ticket for the morning train.", "What did my aunt do?",
    ["She read the train schedule.", "She reserved a ticket.", "She missed the train."], 1],
  evidence: ["June came early to set the table. At seven she left to catch her bus.", "Why did June leave at seven?",
    ["To catch her bus.", "To set the table.", "To call a friend."], 0],
} as const;

export function demoStart(id: DemoId, language: ReadingLanguage = "zh"): { material: Material; diagnosis: Diagnosis } {
  const item = examples[id];
  const copy = language === "en" ? englishDemo[id] : { ...item, reasoning: item.material.reasoning };
  return {
    material: { ...item.material, reasoning: copy.reasoning, options: [...item.material.options] },
    diagnosis: {
      observed_error: copy.observed, candidate_error_types: [item.dimension],
      textual_evidence: [item.quote], possible_causes: [copy.cause], alternative_explanations: [copy.alternative],
      uncertainty: "medium", verification_questions: [copy.probe], recommended_strategy: item.strategy, next_action: "verify",
    },
  };
}

export function demoLesson(id: DemoId, language: ReadingLanguage = "zh"): Lesson {
  const item = examples[id];
  const en = language === "en";
  const copy = en ? englishDemo[id] : item;
  return {
    verification: { status: "inconclusive", quote: "", note: en
      ? "Your response was saved. In Live AI mode, the model evaluates it against the initial hypothesis."
      : "预设演示中已记录你的回答。实时 AI 模式可对这条回答进行教学判断。" },
    title: copy.title,
    components: [
      { type: "EvidenceHighlight", title: en ? "Evidence in the original text" : "原文线索", quote: item.quote, note: copy.note },
      ...(id === "logic" ? [{
        type: "LogicGraph" as const, title: en ? "How the clauses connect" : "两个分句的关系",
        left: "Tom was tired", relation: en ? "Although · Concession" : "Although · 让步",
        right: "he continued studying", note: copy.note,
      }] : []),
      { type: "ComparisonCard", title: en ? "Two ways to read it" : "两种解读", items: [...copy.pair] },
      { type: "InteractiveQuiz", title: en ? "Try the original question again" : "回到原题检查", question: item.material.question,
        options: [...item.material.options], answerIndex: id === "word" ? 0 : 1, feedback: copy.note },
    ],
    principle: copy.principle, selfExplanation: copy.reflection,
  };
}

export function demoExercise(id: DemoId, level: Level, prior: Exercise[], language: ReadingLanguage = "zh"): Exercise | undefined {
  const item = examples[id];
  const choices = level === 1 ? [item.drills[0], levelOneRetry[id]] : [item.drills[level - 1]];
  const exercise = choices.find(choice => !prior.some(previous => previous.passage === choice[0]));
  if (!exercise) return undefined;
  const [passage, question, options, answerIndex] = exercise;
  return {
    passage, question, options: [...options], answerIndex, quote: passage,
    feedback: language === "en" ? "Use the highlighted sentence to check which option the passage supports."
      : "关键线索都在高亮句中。把它对应到题干要求，再检查所选选项是否得到支持。",
    objective: language === "en" ? englishDemo[id].principle : item.principle,
    hints: language === "en" ? ["Mark the constraint in the question or the connective in the passage.",
      "Read the new passage again and check the options one at a time."]
      : ["先圈出题干限定条件或句子中的关系词。", "重读新材料，然后逐个核对选项。"],
  };
}
