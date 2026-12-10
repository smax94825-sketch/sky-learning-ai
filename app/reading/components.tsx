import Link from "next/link";
import { ArrowRight, BookOpen, Check, ChevronRight, CircleAlert, Inbox, LoaderCircle, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import type { ReadingLanguage } from "../../lib/reading/language";
import type { ReadingRecord } from "../../lib/reading/records";
import type { ReadingView } from "../../lib/reading/session";
import { readingText } from "./client";
import { learningStages, pageLabels, readingPath } from "./navigation";
import type { ReadingPage } from "./navigation";

export function Brand({ language }: { language: ReadingLanguage }) {
  return <Link className="sl-brand" href={readingPath(language, "home")}>
    <span className="sl-brand-icon" aria-hidden="true"><BookOpen size={19} /><Sparkles size={10} /></span>
    <span>Sky Learning <b>AI</b></span>
  </Link>;
}

export function PageHeading({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return <header className="sl-page-heading">
    <div><h1>{title}</h1>{description && <p>{description}</p>}</div>
    {actions && <div className="sl-page-actions">{actions}</div>}
  </header>;
}

export function CardHeading({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return <div className="sl-card-heading">
    <div><h2>{title}</h2>{description && <p>{description}</p>}</div>{actions}
  </div>;
}

export function Chip({ children, tone = "neutral" }: {
  children: ReactNode; tone?: "neutral" | "brand" | "positive" | "caution" | "danger";
}) {
  return <span className="sl-chip" data-tone={tone}>{children}</span>;
}

export function ModeBadge({ mode, language }: { mode: ReadingView["mode"]; language: ReadingLanguage }) {
  const t = readingText(language);
  return <Chip tone={mode === "live" ? "positive" : "neutral"}><span className="sl-status-dot" aria-hidden="true" />
    {mode === "live" ? t("实时 AI", "Live AI") : t("预设演示", "Preset demo")}
  </Chip>;
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <div className="sl-empty">
    <span className="sl-icon-tile" aria-hidden="true"><Inbox size={20} /></span>
    <p className="sl-empty-title">{title}</p>
    {description && <p>{description}</p>}{action}
  </div>;
}

export function Notice({ children, pending = false }: { children: ReactNode; pending?: boolean }) {
  const Icon = pending ? LoaderCircle : CircleAlert;
  return <p className="sl-notice" data-pending={pending} role={pending ? "status" : "alert"}>
    <Icon size={18} className={pending ? "sl-spin" : undefined} aria-hidden="true" />{children}
  </p>;
}

export function Evidence({ passage, quote }: { passage: string; quote?: string }) {
  const index = quote ? passage.indexOf(quote) : -1;
  return <blockquote className="sl-evidence" lang="en">{quote && index >= 0
    ? <>{passage.slice(0, index)}<mark>{quote}</mark>{passage.slice(index + quote.length)}</> : passage}</blockquote>;
}

export function Options({ options, choice, select, locked = false, question }: {
  options: string[]; choice: number | null; select: (index: number) => void; locked?: boolean; question: string;
}) {
  return <div className="sl-options" role="group" aria-label={question}>
    {options.map((option, index) => <button key={option} type="button" lang="en" aria-pressed={index === choice}
      disabled={locked} onClick={() => select(index)}>
      <span className="sl-option-letter" aria-hidden="true">{String.fromCharCode(65 + index)}</span>
      <span>{option}</span>{index === choice && <Check size={17} aria-hidden="true" />}
    </button>)}
  </div>;
}

export function LearningSteps({ session, current, language }: {
  session: ReadingView; current: ReadingPage; language: ReadingLanguage;
}) {
  const t = readingText(language);
  const complete = [Boolean(session.lesson), session.attempts.length > 0, session.attempts.some(attempt => Boolean(attempt.result))];
  return <nav className="sl-steps" aria-label={t("本次学习路径", "Session pathway")}>
    {learningStages.map((page, index) => <span className="sl-step-wrap" key={page}>
      <Link href={readingPath(language, page)} aria-current={page === current ? "step" : undefined} className="sl-step">
        <span className="sl-step-icon" aria-label={complete[index] ? t("已完成", "Completed") : undefined}>
          {complete[index] ? <Check size={13} aria-hidden="true" /> : index + 1}
        </span>{pageLabels[page][language]}
      </Link>{index < learningStages.length - 1 && <ChevronRight size={16} aria-hidden="true" className="sl-step-separator" />}
    </span>)}
  </nav>;
}

export function displayDate(value: string, language: ReadingLanguage) {
  return new Intl.DateTimeFormat(language === "en" ? "en" : "zh-CN", {
    month: "short", day: "numeric",
  }).format(new Date(value));
}

export function RecordRow({ record, language, detail, onOpen, active, disabled }: {
  record: ReadingRecord; language: ReadingLanguage; detail?: string; onOpen: () => void; active?: boolean; disabled?: boolean;
}) {
  const t = readingText(language);
  return <button type="button" className="sl-record-row" aria-pressed={active} onClick={onOpen} disabled={disabled}>
    <span className="sl-icon-tile" aria-hidden="true"><BookOpen size={17} /></span>
    <span className="sl-record-copy">
      <strong lang="en">{record.question}</strong>
      <span className="sl-record-details">
        <span>{displayDate(record.updatedAt, language)}</span>
        <span>{detail ?? t(`已提交 ${record.completed} 题`, `${record.completed} submitted`)}</span>
      </span>
    </span>
    <ModeBadge mode={record.mode} language={language} /><ChevronRight size={16} className="sl-record-arrow" aria-hidden="true" />
  </button>;
}

export function StageEmpty({ title, description, back, language }: {
  title: string; description: string; back: "diagnosis" | "lesson"; language: ReadingLanguage;
}) {
  const t = readingText(language);
  return <section className="sl-card"><EmptyState title={title} description={description} action={
    <Link href={readingPath(language, back)} className="sl-button sl-primary">
      {back === "diagnosis" ? t("前往认知诊断", "Go to diagnosis") : t("打开可视化教学", "Open the lesson")}
      <ArrowRight size={16} aria-hidden="true" />
    </Link>
  } /></section>;
}
