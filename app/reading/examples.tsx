"use client";

import { ArrowUpRight, BookOpen, GitCompareArrows, Quote } from "lucide-react";
import { demoIds } from "../../lib/reading/demo";
import type { DemoId } from "../../lib/reading/demo";
import type { ReadingLanguage } from "../../lib/reading/language";
import { useReadingWorkspace } from "./workspace";

const copy = {
  logic: { zh: ["逻辑关系", "区分 Although 和 because"], en: ["Logical relationships", "Distinguish although from because"] },
  word: { zh: ["词义与语境", "理解 booked a room"], en: ["Meaning in context", "Interpret booked a room"] },
  evidence: { zh: ["证据定位", "找到支持答案的句子"], en: ["Textual evidence", "Find the sentence that supports an answer"] },
} satisfies Record<DemoId, Record<ReadingLanguage, [string, string]>>;
const icons = { logic: GitCompareArrows, word: BookOpen, evidence: Quote };

export function caseName(id: DemoId, language: ReadingLanguage) { return copy[id][language][0]; }

export function ExampleGrid() {
  const { language, start, working, restoring } = useReadingWorkspace();
  return <div className="sl-example-grid">{demoIds.map(id => {
    const Icon = icons[id];
    const [title, description] = copy[id][language];
    return <button className="sl-card sl-example" type="button" key={id} data-case={id}
      onClick={() => start({ mode: "demo", demoId: id })} disabled={working || restoring}>
      <span className="sl-example-top"><span className="sl-icon-tile" aria-hidden="true"><Icon size={20} /></span>
        <ArrowUpRight size={17} aria-hidden="true" className="sl-example-arrow" /></span>
      <strong>{title}</strong><span className="sl-example-description">{description}</span>
    </button>;
  })}</div>;
}
