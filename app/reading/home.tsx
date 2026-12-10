"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, BookOpen, ScanLine, Timer } from "lucide-react";
import { readingText } from "./client";
import { CardHeading, EmptyState, Notice, RecordRow } from "./components";
import { ExampleGrid } from "./examples";
import { readingPath } from "./navigation";
import { useReadingWorkspace } from "./workspace";

export function ReadingHome() {
  const { language, session, resume, begin, working, restoring, records, recordsError, refreshRecords, status } = useReadingWorkspace();
  const t = readingText(language);
  const locked = working || restoring;
  return <div className="sl-page sl-home">
    <section className="sl-hero">
      <div className="sl-hero-copy">
        <div className="sl-hero-label"><BookOpen size={16} aria-hidden="true" />{t("初中英语 · 阅读理解", "Middle school · English reading")}</div>
        <h1>{t("开始今天的阅读", "Start your reading session")}</h1>
        <p>{t("从一道作答出发，找出原文依据，再把读法用到新材料。", "Start from an answer, check the evidence, and try the method on a new text.")}</p>
        <div className="sl-button-row">
          <button type="button" className="sl-button sl-primary" onClick={() => begin("live")} disabled={locked}>
            <ScanLine size={17} aria-hidden="true" />{status?.demoOnly ? t("选择预设案例", "Choose a preset case") : t("开始诊断", "Start a diagnosis")}</button>
          {session ? <button type="button" className="sl-button sl-secondary" onClick={() => resume(session.id)} disabled={locked}>
            {t("继续上次学习", "Resume session")}<ArrowRight size={16} aria-hidden="true" /></button> :
            <a className="sl-button sl-secondary" href="#reading-examples">{t("浏览示例", "Browse examples")}<ArrowDown size={16} aria-hidden="true" /></a>}
        </div>
      </div>
      <div className="sl-hero-art" aria-hidden="true"><Image src="/reading-book-starlight.webp" fill priority sizes="(max-width: 720px) 100vw, 420px" alt="" /></div>
    </section>

    <section id="reading-examples" className="sl-section" aria-label={t("阅读示例", "Reading examples")}>
      <CardHeading title={t("从一个示例开始", "Explore a reading example")}
        description={t("三道预设案例，体验从追问到迁移的流程。", "Three preset cases show the path from a follow-up question to transfer practice.")} />
      <ExampleGrid />
    </section>

    <section className="sl-card sl-recent">
      <CardHeading title={t("最近学习", "Recent sessions")} actions={
        <Link className="sl-text-link" href={readingPath(language, "records")}>
          {t("查看学习档案", "View records")}<ArrowRight size={16} aria-hidden="true" />
        </Link>
      } />
      {recordsError ? <><Notice>{recordsError}</Notice><button type="button" className="sl-button sl-secondary"
        onClick={() => void refreshRecords()}>{t("重试", "Retry")}</button></> : !records ?
        <Notice pending>{t("正在读取学习记录…", "Loading learning records…")}</Notice> : records.length ?
          <div className="sl-record-stack">{records.slice(0, 3).map(record =>
            <RecordRow key={record.id} record={record} language={language} onOpen={() => resume(record.id)} disabled={locked} />)}</div> :
          <EmptyState title={t("暂无学习记录", "No sessions yet")} description={t("开始诊断或打开示例后，就可以从这里继续。", "Start a diagnosis or open an example to resume it here.")}
            action={<span className="sl-empty-meta"><Timer size={16} aria-hidden="true" />{t("进度保存在本工作台", "Progress is kept in this workspace")}</span>} />}
    </section>
    {language === "zh" && <Link className="sl-text-link sl-mobile-library" href="/">
      <BookOpen size={16} aria-hidden="true" />学习资料工作台<ArrowRight size={15} aria-hidden="true" />
    </Link>}
  </div>;
}
