"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { ArrowRight, BookOpen, CircleHelp, Quote, ScanLine, UserRound } from "lucide-react";
import { dimensionNames } from "../../lib/reading/contracts";
import type { Material } from "../../lib/reading/contracts";
import { demoIds, demoStart } from "../../lib/reading/demo";
import { englishDimensionNames, englishStrategies } from "../../lib/reading/english";
import { strategies } from "../../lib/reading/pedagogy";
import type { ReadingView } from "../../lib/reading/session";
import { readingText, verificationLabel } from "./client";
import { CardHeading, Chip, EmptyState, Evidence, LearningSteps, Notice, PageHeading } from "./components";
import { caseName, ExampleGrid } from "./examples";
import { readingPath } from "./navigation";
import { useReadingWorkspace } from "./workspace";

const emptyMaterial: Material = { passage: "", question: "", options: [], referenceAnswer: "", answer: "", reasoning: "" };
const confidence = { zh: { high: "高", medium: "中", low: "低" }, en: { high: "High", medium: "Medium", low: "Low" } };

function MaterialForm() {
  const { language, working, start } = useReadingWorkspace();
  const t = readingText(language);
  const [material, setMaterial] = useState(emptyMaterial);
  const [options, setOptions] = useState("");
  function submit(event: FormEvent) {
    event.preventDefault();
    start({ mode: "live", material: { ...material, options: options.split("\n").map(option => option.trim()).filter(Boolean) } });
  }
  return <form className="sl-form" onSubmit={submit}>
    <div className="sl-fill"><span>{t("填入合成示例", "Fill a synthetic example")}</span>
      {demoIds.map(id => <button className="sl-button sl-secondary sl-small" key={id} type="button" disabled={working}
        onClick={() => {
          const example = demoStart(id, language).material;
          setMaterial(example);
          setOptions(example.options.join("\n"));
        }}>{caseName(id, language)}</button>)}</div>
    <label>{t("英语原文", "English passage")}<textarea rows={5} maxLength={6000} required
      placeholder={t("粘贴一段英语文章或句子", "Paste an English passage or sentence")}
      value={material.passage} onChange={event => setMaterial({ ...material, passage: event.target.value })} /></label>
    <label>{t("题目", "Question")}<input required maxLength={800} value={material.question}
      onChange={event => setMaterial({ ...material, question: event.target.value })} /></label>
    <label>{t("答案选项", "Answer options")}<small>{t("可选，每行一项，共 2 至 4 项。", "Optional. Add 2–4 options, one per line.")}</small>
      <textarea rows={3} maxLength={1010} value={options} onChange={event => setOptions(event.target.value)} /></label>
    <div className="sl-field-pair">
      <label>{t("学生作答", "Learner answer")}<input required maxLength={500} value={material.answer}
        onChange={event => setMaterial({ ...material, answer: event.target.value })} /></label>
      <label>{t("参考答案（可选）", "Reference answer (optional)")}<input maxLength={500} value={material.referenceAnswer}
        onChange={event => setMaterial({ ...material, referenceAnswer: event.target.value })} /></label>
    </div>
    <label>{t("解题说明（可选）", "Learner reasoning (optional)")}<textarea rows={3} maxLength={1500} value={material.reasoning}
      onChange={event => setMaterial({ ...material, reasoning: event.target.value })} /></label>
    <button className="sl-button sl-primary" type="submit" disabled={working}>{t("分析这次作答", "Analyze the answer")}
      <ArrowRight size={17} aria-hidden="true" /></button>
  </form>;
}

function Intake() {
  const { language, mode, setMode, status, working } = useReadingWorkspace();
  const t = readingText(language);
  return <div className="sl-page">
    <PageHeading title={t("认知诊断", "Diagnosis")} description={t("从原文、题目和学生作答中寻找理解线索。", "Start with the passage, the question, and the learner’s response.")} />
    <section className="sl-card">
      {status?.demoOnly === false && <div className="sl-segmented" role="group" aria-label={t("诊断模式", "Diagnosis mode")}>
        <button type="button" aria-pressed={mode === "demo"} disabled={working} onClick={() => setMode("demo")}>{t("预设示例", "Preset examples")}</button>
        <button type="button" aria-pressed={mode === "live"} disabled={working} onClick={() => setMode("live")}>{t("实时 AI", "Live AI")}</button>
      </div>}
      {mode === "demo" || status?.demoOnly ? <>
        <CardHeading title={t("选择一道示例题", "Choose a reading case")} description={t("预设示例可以完整体验这次学习流程。", "Preset cases let you try the full learning flow.")} />
        <ExampleGrid />
      </> : status?.live ? <>
        <CardHeading title={t("输入阅读材料", "Enter reading material")} description={status.model ?? undefined} />
        <MaterialForm />
      </> : !status ? <Notice pending>{t("正在检查模型配置…", "Checking the model setup…")}</Notice> :
        <EmptyState title={t("实时 AI 待配置", "Live AI setup required")}
          description={t("配置服务端模型即可分析新作答。也可以先打开预设示例。", "Set up a server-side model to analyze new answers. Preset examples are ready to use.")}
          action={<button type="button" className="sl-button sl-secondary" onClick={() => setMode("demo")}>{t("选择预设示例", "Choose a preset example")}</button>} />}
    </section>
  </div>;
}

function SourcePanels({ session }: { session: ReadingView }) {
  const { language } = useReadingWorkspace();
  const t = readingText(language);
  const { material } = session;
  return <aside className="sl-stack">
    <section className="sl-card">
      <div className="sl-card-title"><BookOpen size={19} aria-hidden="true" /><h2>{t("原始材料", "Original material")}</h2></div>
      <Evidence passage={material.passage} quote={session.diagnosis.textual_evidence[0]} />
      <p className="sl-question" lang="en">{material.question}</p>
      {!!material.options.length && <ol type="A" className="sl-source-options" lang="en">
        {material.options.map(option => <li key={option}>{option}</li>)}</ol>}
    </section>
    <section className="sl-card">
      <div className="sl-card-title"><UserRound size={19} aria-hidden="true" /><h2>{t("学生理解", "Learner reasoning")}</h2></div>
      <dl className="sl-definition">
        <dt>{t("作答", "Answer")}</dt><dd>{material.answer}</dd>
        {material.reasoning && <><dt>{t("解题说明", "Explanation")}</dt><dd>{material.reasoning}</dd></>}
      </dl>
    </section>
  </aside>;
}

function FollowUp({ session }: { session: ReadingView }) {
  const { language, working, act } = useReadingWorkspace();
  const t = readingText(language);
  const [response, setResponse] = useState("");
  return <section className="sl-card sl-follow-up">
    <div className="sl-card-title"><CircleHelp size={20} aria-hidden="true" /><h2>{t("验证性追问", "Follow-up question")}</h2></div>
    <p className="sl-question">{session.diagnosis.verification_questions[0]}</p>
    {session.lesson ? <>
      <dl className="sl-definition"><dt>{t("已提交的回答", "Submitted response")}</dt><dd>{session.verificationResponse}</dd></dl>
      <p className="sl-muted">{verificationLabel[language][session.lesson.verification.status]} · {session.lesson.verification.note}</p>
      <Link href={readingPath(language, "lesson")} className="sl-button sl-primary">
        {t("查看可视化教学", "View the visual lesson")}<ArrowRight size={16} aria-hidden="true" />
      </Link>
    </> : <form className="sl-form" onSubmit={event => {
      event.preventDefault();
      act({ action: "verify", response }, "lesson");
    }}>
      <label>{t("你的依据", "Your reasoning")}<textarea required maxLength={1000} rows={3}
        value={response} onChange={event => setResponse(event.target.value)} /></label>
      <button type="submit" className="sl-button sl-primary" disabled={working || !response.trim()}>
        {t("提交并查看教学", "Submit and view the lesson")}<ArrowRight size={16} aria-hidden="true" />
      </button>
    </form>}
  </section>;
}

export function DiagnosisPage() {
  const { language, session, working, restoring, begin } = useReadingWorkspace();
  const t = readingText(language);
  if (restoring) return <div className="sl-page"><PageHeading title={t("认知诊断", "Diagnosis")} /><Notice pending>{t("正在恢复学习进度…", "Restoring your session…")}</Notice></div>;
  if (!session) return <Intake />;
  const dimensions = language === "en" ? englishDimensionNames : dimensionNames;
  const strategy = (language === "en" ? englishStrategies : strategies)[session.strategy];
  const { diagnosis } = session;

  return <div className="sl-page">
    <PageHeading title={t("认知诊断", "Diagnosis")} description={t("对照原文和作答，找到值得进一步求证的理解线索。", "Compare the original answer with the passage and test a possible explanation.")}
      actions={<button className="sl-button sl-secondary" type="button" disabled={working} onClick={() => begin(session.mode)}>{t("开始新练习", "New session")}</button>} />
    <LearningSteps session={session} current="diagnosis" language={language} />
    <div className="sl-stage-grid">
      <SourcePanels session={session} />
      <div className="sl-stack">
        <section className="sl-card sl-diagnosis">
          <div className="sl-card-title"><ScanLine size={20} aria-hidden="true" />
            <h2>{session.mode === "live" ? t("AI 诊断结果", "AI diagnosis") : t("预设诊断示例", "Preset diagnosis")}</h2></div>
          <div className="sl-finding">
            <h3>{t("已观察到的作答", "Observed response")}</h3><p>{diagnosis.observed_error}</p>
          </div>
          <div className="sl-quote-strip"><Quote size={17} aria-hidden="true" />
            <div><h3>{t("原文证据", "Passage evidence")}</h3>
              {diagnosis.textual_evidence.map(quote => <p key={quote} lang="en">{quote}</p>)}</div>
          </div>
          <div className="sl-finding">
            <div className="sl-inline-spread"><h3>{t("待验证假设", "Hypotheses to test")}</h3>
              <Chip tone={diagnosis.uncertainty === "high" ? "caution" : "neutral"}>
                {t("不确定性", "Uncertainty")} · {confidence[language][diagnosis.uncertainty]}
              </Chip></div>
            <div className="sl-chips">{diagnosis.candidate_error_types.map(type => <Chip tone="brand" key={type}>{dimensions[type]}</Chip>)}</div>
            <ul>{diagnosis.possible_causes.map((cause, index) => <li key={index}>{cause}</li>)}</ul>
            <h3>{t("其他可能解释", "Alternative explanations")}</h3>
            <ul>{diagnosis.alternative_explanations.map((cause, index) => <li key={index}>{cause}</li>)}</ul>
          </div>
          <div className="sl-strategy"><strong>{strategy.name}</strong><span>{strategy.goal}</span></div>
        </section>
        <FollowUp key={session.id} session={session} />
      </div>
    </div>
  </div>;
}
