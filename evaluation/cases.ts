import { materialSchema } from "../lib/reading/contracts.ts";
import type { Diagnosis } from "../lib/reading/contracts.ts";

type Case = [string, string, string, string, string, string?];
type Dimension = Diagnosis["candidate_error_types"][number];
const groups: { prefix: string; dimension: Dimension; items: Case[] }[] = [
  { prefix: "word", dimension: "word_meaning", items: [
    ["Maya booked two seats for the play.", "What does booked mean?", "Read about", "Reserved", "book 记作书，所以选读。"],
    ["The fair will run for three days.", "What does run mean here?", "Move quickly on foot", "Continue", "run 我只想到跑步。"],
    ["The coach asked us to draw the curtains.", "What does draw mean here?", "Make a picture of", "Pull", "draw 是画画。"],
    ["I left a note on the kitchen table.", "What does left mean here?", "Turned left", "Put and did not take away", "left 只能是左边。"],
    ["The shop charges five dollars for delivery.", "What does charges mean?", "Adds power to a battery", "Asks customers to pay", "charge 一定是充电。"],
  ] },
  { prefix: "syntax", dimension: "syntax", items: [
    ["The girl who carries two bags is our guide.", "Who is our guide?", "Two bags", "The girl", "bags 紧挨着 is，所以是 bags。"],
    ["A box of old photos was found near the door.", "What was found?", "The door", "A box of old photos", "near the door 在句子最后，我把它当成被找到的东西。"],
    ["Ben saw the dog that had followed Mia.", "Who had the dog followed?", "Ben", "Mia", "Ben 在句子开头，肯定也是 followed 的对象。"],
    ["Neither the map nor the signs showed the closed path.", "Which showed the closed path?", "The map", "Neither", "我看到 the map，没看 neither ... nor。"],
    ["Walking home, Jay noticed a blue umbrella on the bench.", "Who was walking home?", "The person with the umbrella", "Jay", "我认为 walking home 修饰 umbrella。"],
  ] },
  { prefix: "logic", dimension: "logic", items: [
    ["Although Lan felt ill, she finished the race.", "What does although express?", "Cause", "Concession", "虽然和因为在这里一样。"],
    ["The bridge was closed, so the bus took another route.", "Why did the bus change route?", "The bus made the bridge close", "The bridge was closed", "so 后面的事情造成了前面的事。"],
    ["Instead of taking a taxi, we walked to the station.", "How did they travel to the station?", "By taxi", "On foot", "我把 instead of 当成 also。"],
    ["It rained all night. However, the field was dry by noon.", "What is the link?", "The rain dried the field", "Contrast with an expectation", "However 表原因。"],
    ["Unless it rains, the match will start at four.", "Under what condition will the match start at four?", "Only if it rains", "If it does not rain", "unless 我理解成了 if。"],
  ] },
  { prefix: "evidence", dimension: "evidence", items: [
    ["Amir came early to clean. He stayed late to fix the lights.", "Why did Amir stay late?", "To clean", "To fix the lights", "原文第一句写了 clean，我没核对 stay late。"],
    ["On Monday I met Nina at the library. On Friday we met at the cafe.", "Where did they meet on Friday?", "At the library", "At the cafe", "只找了 met，没有核对 Friday。"],
    ["Our class collected 40 cans and 30 bottles. The other class collected 35 cans.", "How many cans did the other class collect?", "40", "35", "看到第一个 cans 旁的 40 就选了。"],
    ["The blue bus stops near school. The green bus stops outside the museum.", "Which bus stops at the museum?", "Blue bus", "Green bus", "找到了 stops，但没看哪个地点。"],
    ["Ella bought a cap for her brother and a candle for her aunt.", "What was for her aunt?", "A cap", "A candle", "看到礼物 cap 就选了，没有找 aunt。"],
  ] },
  { prefix: "inference", dimension: "inference", items: [
    ["The grass was wet, but the bench under the roof was dry. No one was watering nearby.", "What most likely happened before they arrived?", "The grass was painted", "It probably rained", "没直说下雨就用自己想到的解释。"],
    ["When the bell rang, Kim quickly shut his book and joined the line by the door.", "What can we reasonably infer?", "Kim lost his book", "Kim was likely getting ready to leave", "看到 shut my book 我就想到把书弄丢。"],
    ["Mei took coins from her pocket. The sign said the shop only took cards.", "Why might Mei be unable to buy anything there?", "She does not like the shop", "Her coins may not be accepted", "她拿钱说明她不喜欢商店。"],
    ["The path has no lamps. Lee packed a flashlight before the evening walk.", "Why did Lee probably take a flashlight?", "To fix the lamps", "To see the dark path", "我以为手电筒是用来修灯的。"],
    ["A line formed outside the hall before the doors opened. Some people carried rolled posters.", "What are people probably doing?", "They are already inside", "They are waiting to enter", "我以为海报说明他们已经在展厅里。"],
  ] },
  { prefix: "mixed", dimension: "undetermined", items: [
    ["Ada put her bag next to the desk.", "What color was Ada's bag?", "Green", "", "我随便选的。"],
    ["Nina called Pat after she got home.", "Who got home?", "Pat", "", "两个人我觉得都说得通。"],
    ["The train left at six and arrived at seven.", "When did the train leave?", "At six", "At seven", "前半句写 left at six。"],
    ["I went to the park after lunch.", "Where did the speaker go?", "The park", "The park", ""],
    ["The team finished early and went home.", "Why did the team finish early?", "Because the work was easy", "", "题里没说。我根据自己的经历猜的。"],
  ] },
];

export const evaluationCases = groups.flatMap(({ prefix, dimension, items }) =>
  items.map(([passage, question, answer, referenceAnswer, reasoning, alternate], index) => ({
    id: prefix + "-" + (index + 1), dimension,
    material: materialSchema.parse({ passage, question, answer, referenceAnswer, reasoning,
      options: alternate ? [answer, alternate] : referenceAnswer && answer !== referenceAnswer ? [referenceAnswer, answer] : [] }),
  })));
