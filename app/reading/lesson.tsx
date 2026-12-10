"use client";

import Link from "next/link";
import { useState } from "react";
import type { ReactNode } from "react";
import { ArrowRight, BookOpen, CircleHelp, GitCompareArrows, Link2, Quote, SquarePen, Waypoints } from "lucide-react";
import type { Component } from "../../lib/reading/contracts";
import { readingText, verificationLabel } from "./client";
import { Chip, Evidence, LearningSteps, Notice, Options, PageHeading, StageEmpty } from "./components";
import { readingPath } from "./navigation";
import { useReadingWorkspace } from "./workspace";

function LessonBlock({ item, passage }: { item: Component; passage: string }) {
  const { language } = useReadingWorkspace();
  const t = readingText(language);
  const [choice, setChoice] = useState<number | null>(null);
  let content: ReactNode;
  let Icon = BookOpen;
  switch (item.type) {
    case "ComparisonCard":
      Icon = GitCompareArrows;
      content = <div className="sl-comparison">{item.items.map((entry, index) =>
        <div key={index}><h3>{entry.label}</h3><p>{entry.detail}</p></div>)}</div>;
      break;
    case "EvidenceHighlight":
      Icon = Quote;
      content = <><Evidence passage={passage} quote={item.quote} /><p className="sl-muted">{item.note}</p></>;
      break;
    case "LogicGraph":
      Icon = Waypoints;
      content = <><div className="sl-logic-graph">
        <div className="sl-clause" lang="en">{item.left}</div>
        <span className="sl-relation"><Link2 size={17} aria-hidden="true" />{item.relation}</span>
        <div className="sl-clause" lang="en">{item.right}</div>
      </div><p className="sl-muted">{item.note}</p></>;
      break;
    case "InteractiveQuiz":
      Icon = CircleHelp;
      content = <><p className="sl-question" lang="en">{item.question}</p>
        <Options options={item.options} choice={choice} select={setChoice} question={item.question} />
        {choice !== null && <div className="sl-response" data-tone={choice === item.answerIndex ? "positive" : "caution"} role="status">
          <strong>{choice === item.answerIndex ? t("回答正确。", "Correct.") : t("回到原文再看一眼。", "Look at the clue again.")}</strong>
          <p>{item.feedback}</p>
        </div>}
      </>;
  }
  return <section className="sl-card sl-lesson-block" data-component={item.type}>
    <div className="sl-card-title"><Icon size={19} aria-hidden="true" /><h2>{item.title}</h2></div>{content}
  </section>;
}

export function LessonPage() {
  const { language, session, working, restoring, act } = useReadingWorkspace();
  const t = readingText(language);
  const [reflection, setReflection] = useState("");
  const lesson = session?.lesson;
  const attempt = session?.attempts.at(-1);
  const moveOn = attempt ? <Link className="sl-button sl-primary" href={readingPath(language, "transfer")}>
    {t("继续迁移训练", "Continue transfer practice")}<ArrowRight size={16} aria-hidden="true" /></Link> :
    <button type="submit" className="sl-button sl-primary" disabled={working}>
      {t("进入迁移训练", "Start transfer practice")}<ArrowRight size={16} aria-hidden="true" /></button>;

  return <div className="sl-page">
    <PageHeading title={t("可视化教学", "Visual Lesson")} description={t("从具体例子中提炼能用于下一篇的读法。", "Turn this worked example into a method you can apply to the next text.")} />
    {restoring ? <Notice pending>{t("正在恢复教学进度…", "Restoring your lesson…")}</Notice> : !session || !lesson
      ? <StageEmpty language={language} title={t("完成追问后查看教学", "Answer the follow-up to open a lesson")}
        description={t("从认知诊断开始，提交你用到的依据。", "Start in Diagnosis and explain the evidence for your answer.")} back="diagnosis" /> : <>
        <LearningSteps session={session} current="lesson" language={language} />
        <section className="sl-lesson-intro">
          <Chip tone="brand">{t("具体例子", "Concrete example")}</Chip>
          <h2>{lesson.title}</h2>
          <p><strong>{verificationLabel[language][lesson.verification.status]}</strong> · {lesson.verification.note}</p>
          {lesson.verification.quote && <p>{t("你的追问证据", "Evidence from your response")} · “{lesson.verification.quote}”</p>}
        </section>
        <div className="sl-lesson-grid">
          <div className="sl-stack">
            {lesson.components.map(item => <LessonBlock key={session.id + item.type} item={item} passage={session.material.passage} />)}
          </div>
          <aside className="sl-stack">
            <section className="sl-card sl-abstraction">
              <div className="sl-card-title"><SquarePen size={19} aria-hidden="true" /><h2>{t("方法提炼", "Abstract the method")}</h2></div>
              <p>{lesson.principle}</p>
              <form className="sl-form" onSubmit={event => {
                event.preventDefault();
                act({ action: "transfer", reflection }, "transfer");
              }}>
                <label>{lesson.selfExplanation}<textarea maxLength={1000} rows={4}
                  value={session.reflection ?? reflection} disabled={!!attempt || working}
                  placeholder={t("用自己的话解释（选填）", "Explain in your own words (optional)")}
                  onChange={event => setReflection(event.target.value)} /></label>
                {moveOn}
              </form>
            </section>
          </aside>
        </div>
      </>}
  </div>;
}
