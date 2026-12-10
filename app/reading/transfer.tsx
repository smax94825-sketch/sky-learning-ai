"use client";

import { useState } from "react";
import { ArrowRight, BookOpen, CheckCircle2, CircleHelp, ClipboardCheck, Lightbulb, Target } from "lucide-react";
import type { ReadingView } from "../../lib/reading/session";
import { readingText, transferLabels } from "./client";
import { Chip, Evidence, LearningSteps, Notice, Options, PageHeading, StageEmpty } from "./components";
import { useReadingWorkspace } from "./workspace";

const levelLabels = {
  zh: ["同类变式", "更换语境", "独立应用"],
  en: ["Similar structure", "New context", "Independent application"],
};

function AttemptCard({ session, attempt }: { session: ReadingView; attempt: ReadingView["attempts"][number] }) {
  const { language, working, act } = useReadingWorkspace();
  const t = readingText(language);
  const [choice, setChoice] = useState<number | null>(null);
  const { exercise, result, level, hintsUsed } = attempt;
  const feedbackTone = result?.status === "correct" ? "positive" : result?.status === "incorrect" ? "caution" : "neutral";
  const FeedbackIcon = result?.status === "correct" ? CheckCircle2 : result?.status === "review" ? ClipboardCheck : CircleHelp;
  return <section className="sl-card sl-practice">
    <div className="sl-card-title"><BookOpen size={20} aria-hidden="true" /><h2>{t("新材料", "New passage")}</h2>
      <Chip tone="brand">Level {level}</Chip></div>
    <Evidence passage={exercise.passage} quote={result?.quote} />
    <p className="sl-practice-question" lang="en">{exercise.question}</p>
    <Options options={exercise.options} question={exercise.question} choice={result?.choice ?? choice}
      select={setChoice} locked={working || !!result} />
    {!!exercise.hints.length && <div className="sl-hints">{exercise.hints.map((hint, index) => <div key={index}>
      <Lightbulb size={16} aria-hidden="true" /><p><strong>{t("提示", "Hint")} {index + 1}</strong> · {hint}</p>
    </div>)}</div>}
    {result ? <>
      <div className="sl-response" data-tone={feedbackTone} role="status">
        <div className="sl-card-title"><FeedbackIcon size={19} aria-hidden="true" /><h3>{transferLabels[language][result.status]}</h3></div>
        {result.answerIndex !== undefined && <p className="sl-answer" lang="en">{exercise.options[result.answerIndex]}</p>}
        <p>{result.feedback}</p>
      </div>
      {session.exhausted ? <p className="sl-muted">{t("本轮训练已完成。", "This practice session is complete.")}</p> :
        <button className="sl-button sl-primary" type="button" disabled={working} onClick={() => act({ action: "transfer", reflection: "" })}>
          {t("下一题", "Next question")} · Level {session.nextLevel}<ArrowRight size={16} aria-hidden="true" />
        </button>}
    </> : <div className="sl-button-row">
      <button className="sl-button sl-primary" type="button" disabled={working || choice === null}
        onClick={() => { if (choice !== null) act({ action: "answer", choice }); }}>
        {t("提交答案", "Submit answer")}<ArrowRight size={16} aria-hidden="true" />
      </button>
      {level < 3 && hintsUsed < 2 && <button className="sl-button sl-secondary" type="button" disabled={working}
        onClick={() => act({ action: "hint" })}><Lightbulb size={17} aria-hidden="true" />{t("查看提示", "Show a hint")}</button>}
    </div>}
  </section>;
}

export function TransferPage() {
  const { language, session, restoring } = useReadingWorkspace();
  const t = readingText(language);
  const attempt = session?.attempts.at(-1);
  const completed = session?.attempts.filter(item => item.result) ?? [];
  return <div className="sl-page">
    <PageHeading title={t("迁移训练", "Transfer Practice")} description={t("换一篇材料，检验刚学的读法。", "Apply the reading method to a fresh passage.")} />
    {restoring ? <Notice pending>{t("正在恢复迁移练习…", "Restoring transfer practice…")}</Notice> : !session || !attempt
      ? <StageEmpty language={language} title={t("先完成教学，再尝试变式", "Open a lesson to start transfer practice")}
        description={t("从可视化教学页生成第一道新题。", "Open the visual lesson to generate the first new exercise.")}
        back={session?.lesson ? "lesson" : "diagnosis"} /> : <>
        <LearningSteps session={session} current="transfer" language={language} />
        <div className="sl-lesson-grid">
          <AttemptCard key={session.id + ":" + session.attempts.length} session={session} attempt={attempt} />
          <aside className="sl-stack">
            <section className="sl-card">
              <div className="sl-card-title"><Target size={19} aria-hidden="true" /><h2>{t("本题练习目标", "Practice goal")}</h2></div>
              <Chip tone="brand">{levelLabels[language][attempt.level - 1]}</Chip>
              <p className="sl-goal-copy">{attempt.exercise.objective}</p>
              {attempt.level === 3 && <p className="sl-muted">{t("本级独立作答，提示已收起。", "This level is independent practice. Hints are hidden.")}</p>}
            </section>
            <section className="sl-card sl-attempt-log">
              <div className="sl-card-title"><ClipboardCheck size={19} aria-hidden="true" /><h2>{t("本次记录", "This session")}</h2></div>
              <dl className="sl-definition"><dt>{t("已提交", "Submitted")}</dt><dd>{completed.length}</dd>
                <dt>{t("使用提示", "Hints used")}</dt><dd>{session.attempts.reduce((total, item) => total + item.hintsUsed, 0)}</dd></dl>
              {!!completed.length && <ol>{completed.map((item, index) =>
                <li key={index}>Level {item.level} · {transferLabels[language][item.result!.status]}</li>)}</ol>}
            </section>
          </aside>
        </div>
      </>}
  </div>;
}
