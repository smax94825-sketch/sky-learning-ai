"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Activity, ArrowRight, ClipboardCheck, FolderOpen, LibraryBig, ListFilter, Network, PencilLine, Target } from "lucide-react";
import { dimensionNames, dimensions } from "../../../lib/reading/contracts";
import { englishDimensionNames, englishStrategies } from "../../../lib/reading/english";
import { independentTransferPoint } from "../../../lib/reading/insights";
import type { TransferPoint } from "../../../lib/reading/insights";
import { strategies } from "../../../lib/reading/pedagogy";
import type { ReadingRecord } from "../../../lib/reading/records";
import type { ReadingView } from "../../../lib/reading/session";
import { readingApi, readingText, transferLabels, verificationLabel } from "../client";
import { Chip, EmptyState, Evidence, Notice, PageHeading, RecordRow, displayDate } from "../components";
import { readingPath } from "../navigation";
import { useReadingWorkspace } from "../workspace";

function TransferTrend({ records, unavailable }: { records: ReadingRecord[] | undefined; unavailable: boolean }) {
  const { language } = useReadingWorkspace();
  const t = readingText(language);
  const [result, setResult] = useState<{ points: TransferPoint[]; failed: number }>();
  useEffect(() => {
    if (!records) return;
    const controller = new AbortController();
    setResult(undefined);
    const ids = records.filter(record => record.mode === "live" && record.completed > 0).slice(0, 12).map(record => record.id);
    void Promise.allSettled(ids.map(id => readingApi<ReadingView>(language, "/" + id, { signal: controller.signal }))).then(results => {
      if (controller.signal.aborted) return;
      const points = results.flatMap(value => {
        const point = value.status === "fulfilled" ? independentTransferPoint(value.value) : null;
        return point ? [point] : [];
      }).slice(0, 6).reverse();
      setResult({ points, failed: results.filter(value => value.status === "rejected").length });
    });
    return () => controller.abort();
  }, [records, language]);
  const points = result?.points ?? [];
  const time = new Intl.DateTimeFormat(language === "en" ? "en" : "zh-CN", { hour: "2-digit", minute: "2-digit", hour12: false });
  const chartDescription = t(
    "每柱是一轮实时练习。只统计无提示且已有判分的迁移题。",
    "Each bar is a live session. It counts graded transfer answers submitted without hints.",
  );
  return <section className="sl-card sl-trend">
    <div className="sl-card-title"><Activity size={20} aria-hidden="true" /><h2>{t("独立迁移表现", "Independent transfer performance")}</h2></div>
    <p className="sl-muted">{chartDescription}</p>
    {!result ? <Notice pending={!unavailable}>{unavailable ? t("暂时无法读取表现记录。", "Performance records are unavailable.")
      : t("正在读取表现记录…", "Loading performance records…")}</Notice> : points.length >= 2 ?
      <ol className="sl-bars" aria-label={chartDescription}>{points.map(point => {
        const percentage = Math.round(point.correct / point.graded * 100);
        return <li key={point.id}>
          <div className="sl-bar-field"><div className="sl-bar" style={{ height: percentage + "%" }} /></div>
          <strong>{point.correct}/{point.graded}</strong>
          <time dateTime={point.updatedAt}>{displayDate(point.updatedAt, language)}<br />{time.format(new Date(point.updatedAt))}</time>
        </li>;
      })}</ol> : <div className="sl-trend-empty">
        <span className="sl-icon-tile" aria-hidden="true"><Activity size={19} /></span>
        <p>{points.length ? t("已记录一次独立表现", "One independent result recorded") : t("暂未形成独立作答趋势", "No trend yet")}</p>
        {points.length > 0 && <strong>{points[0].correct}/{points[0].graded} {t("题正确", "correct")}</strong>}
        <small>{t("至少完成两轮含独立作答的实时练习后显示变化。", "Complete independent work in at least two live sessions to see changes.")}</small>
      </div>}
    {!!result?.failed && <Notice>{t(`${result.failed} 条实时练习暂不可读取。`, `${result.failed} live sessions could not be loaded.`)}</Notice>}
  </section>;
}

export function RecordBrowser() {
  const { language, records, recordsError, refreshRecords, resume, working } = useReadingWorkspace();
  const t = readingText(language);
  const dimensionLabels = language === "en" ? englishDimensionNames : dimensionNames;
  const strategyLabels = language === "en" ? englishStrategies : strategies;
  const [item, setItem] = useState<ReadingView>();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [category, setCategory] = useState<ReadingRecord["category"] | "">("");
  const [note, setNote] = useState("");
  const [mode, setMode] = useState<"all" | "demo" | "live">("all");
  const detail = useRef<HTMLElement>(null);
  const visible = records?.filter(record => mode === "all" || record.mode === mode);
  const selected = visible?.find(record => record.id === item?.id);
  const counts = new Map<ReadingRecord["category"], number>();
  for (const record of visible ?? []) {
    const label = record.review?.category ?? record.category;
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  const categoryCounts = [...counts].sort((left, right) => right[1] - left[1]);
  const metrics = [
    [t("学习记录", "Reading sessions"), visible?.length, LibraryBig],
    [t("已提交迁移题", "Transfer responses"), visible?.reduce((sum, record) => sum + record.completed, 0), Target],
    [t("已人工复核", "Human reviews"), visible?.filter(record => record.review).length, ClipboardCheck],
  ] as const;

  async function open(record: ReadingRecord) {
    setBusy(true); setError(""); setMessage("");
    try {
      setItem(await readingApi<ReadingView>(language, "/" + record.id));
      setCategory(record.review?.category ?? "");
      setNote(record.review?.note ?? "");
      if (window.matchMedia("(max-width: 960px)").matches) {
        requestAnimationFrame(() => detail.current?.focus());
      }
    } catch (problem) { setError((problem as Error).message); }
    finally { setBusy(false); }
  }

  async function save() {
    if (!selected || busy) return;
    setBusy(true); setError(""); setMessage("");
    try {
      await readingApi<ReadingRecord["review"]>(language, "/records/" + selected.id, {
        method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ category: category || null, note }),
      });
      await refreshRecords();
      setMessage(t("人工复核已保存。", "Human review saved."));
    } catch (problem) { setError((problem as Error).message); }
    finally { setBusy(false); }
  }

  return <div className="sl-page sl-records">
    <PageHeading title={t("学习档案", "Learning Records")}
      description={t("回顾作答、错因与独立迁移表现。", "Review responses, reading hypotheses, and independent transfer performance.")}
      actions={<Link href={readingPath(language, "diagnosis")} className="sl-button sl-secondary">
        {t("返回认知诊断", "Back to diagnosis")}<ArrowRight size={16} aria-hidden="true" />
      </Link>} />
    {recordsError && <Notice>{recordsError} <button type="button" className="sl-inline-button"
      onClick={() => void refreshRecords()}>{t("重试", "Retry")}</button></Notice>}
    {error && <Notice>{error}</Notice>}
    <div className="sl-segmented" role="group" aria-label={t("记录来源", "Session source")}>
      {([["all", t("全部记录", "All sessions")], ["live", t("实时 AI", "Live AI")], ["demo", t("预设演示", "Preset demo")]] as const).map(([key, label]) =>
        <button key={key} type="button" aria-pressed={mode === key} onClick={() => setMode(key)}>{label}</button>)}
    </div>
    <div className="sl-metrics">{metrics.map(([label, value, Icon]) =>
      <div className="sl-card sl-metric" key={label}><span className="sl-icon-tile" aria-hidden="true"><Icon size={17} /></span>
        <div><span>{label}</span><strong>{value ?? "—"}</strong></div>
      </div>)}</div>
    <div className="sl-insight-grid">
      <TransferTrend records={records} unavailable={!!recordsError} />
      <section className="sl-card sl-categories">
        <div className="sl-card-title"><Network size={19} aria-hidden="true" /><h2>{t("错因分类", "Reading hypotheses")}</h2></div>
        <p className="sl-muted">{t("按当前筛选的首要候选或人工修订统计。", "Counts use the first hypothesis or the human revision in the current filter.")}</p>
        {categoryCounts.length ? <ol>{categoryCounts.map(([key, count]) => <li key={key}>
          <div><span>{dimensionLabels[key]}</span><strong>{count}</strong></div>
          <div className="sl-category-track" aria-hidden="true"><span style={{ width: (count / (visible?.length || 1) * 100) + "%" }} /></div>
        </li>)}</ol> : <p className="sl-muted">{t("暂无可显示的错因记录。", "No hypotheses in this view yet.")}</p>}
      </section>
    </div>
    <div className="sl-record-grid">
      <section className="sl-card">
        <div className="sl-card-title"><ListFilter size={19} aria-hidden="true" /><h2>{t("练习记录", "Practice history")}</h2></div>
        {visible?.length ? <div className="sl-record-stack">{visible.map(record =>
          <RecordRow key={record.id} record={record} language={language} active={selected?.id === record.id}
            detail={dimensionLabels[record.review?.category ?? record.category]} onOpen={() => void open(record)} disabled={busy} />)}</div> :
          <EmptyState title={records ? t("该筛选下暂无记录", "No sessions match this filter") : t("正在读取记录…", "Loading sessions…")} />}
      </section>
      <section className="sl-card sl-record-detail" ref={detail} tabIndex={-1}>
        <div className="sl-card-title"><FolderOpen size={19} aria-hidden="true" /><h2>{t("作答与人工复核", "Responses and human review")}</h2></div>
        {selected && item ? <>
          <p className="sl-question" lang="en">{item.material.question}</p>
          <dl className="sl-definition">
            <dt>{t("学生原始作答", "Original answer")}</dt><dd>{item.material.answer}</dd>
            {item.material.reasoning && <><dt>{t("解题说明", "Learner reasoning")}</dt><dd>{item.material.reasoning}</dd></>}
            <dt>{t("原始候选错因", "Original hypothesis")}</dt><dd>{dimensionLabels[item.diagnosis.candidate_error_types[0]]}</dd>
            <dt>{t("建议教学策略", "Suggested strategy")}</dt><dd>{strategyLabels[item.strategy].name}</dd>
            <dt>{t("追问状态", "Follow-up")}</dt>
            <dd>{item.lesson ? verificationLabel[language][item.lesson.verification.status] : t("待作答", "Awaiting a response")}</dd>
          </dl>
          {item.diagnosis.textual_evidence.map(quote => <Evidence passage={quote} key={quote} />)}
          {item.verificationResponse && <p className="sl-muted">{item.verificationResponse}</p>}
          {item.attempts.some(attempt => attempt.result) && <ol className="sl-review-attempts">
            {item.attempts.filter(attempt => attempt.result).map((attempt, index) =>
              <li key={index}>Level {attempt.level} · {attempt.exercise.options[attempt.result!.choice]} · {transferLabels[language][attempt.result!.status]}</li>)}
          </ol>}
          <button type="button" className="sl-button sl-secondary" disabled={working} onClick={() => resume(item.id)}>
            {t("打开本次学习", "Open this session")}<ArrowRight size={16} aria-hidden="true" /></button>
          <form className="sl-form sl-review-form" onSubmit={event => { event.preventDefault(); void save(); }}>
            <label>{t("人工修订类别", "Revised category")}<select value={category} onChange={event => setCategory(event.target.value as typeof category)}>
              <option value="">{t("沿用原始候选", "Keep the current hypothesis")}</option>
              {dimensions.map(key => <option key={key} value={key}>{dimensionLabels[key]}</option>)}
            </select></label>
            <label>{t("复核说明", "Review note")}<textarea rows={3} maxLength={1000} value={note} onChange={event => setNote(event.target.value)} /></label>
            <button type="submit" className="sl-button sl-primary" disabled={busy}>
              <PencilLine size={16} aria-hidden="true" />{t("保存复核", "Save review")}</button>
            {message && <p role="status"><Chip tone="positive">{message}</Chip></p>}
          </form>
        </> : <EmptyState title={t("选择一条学习记录", "Choose a session")}
          description={t("查看原始作答、原文证据和人工复核。", "Inspect the original response, passage evidence, and human review.")} />}
      </section>
    </div>
  </div>;
}
