"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { ArrowUpRight, BookOpen, ChevronRight, House, Layers3, ScanLine, Target, Languages, FolderOpen } from "lucide-react";
import { Brand, Chip, ModeBadge, Notice } from "./components";
import { readingText } from "./client";
import { isLearningStage, pageLabels, readingPath } from "./navigation";
import type { ReadingPage } from "./navigation";
import { useReadingWorkspace } from "./workspace";

const links = [
  ["home", "首页", "Home", House],
  ["diagnosis", "诊断", "Diagnosis", ScanLine],
  ["lesson", "教学", "Lesson", Layers3],
  ["transfer", "迁移", "Transfer", Target],
  ["records", "档案", "Records", FolderOpen],
] as const;

export function ReadingShell({ children }: { children: ReactNode }) {
  const { language, status, session, error, working } = useReadingWorkspace();
  const pathname = usePathname();
  const previous = useRef(pathname);
  const main = useRef<HTMLElement>(null);
  const t = readingText(language);
  const segment = pathname.split("/")[2] ?? "";
  const page: ReadingPage = segment === "records" || isLearningStage(segment) ? segment : "home";
  const currentTitle = pageLabels[page][language];
  const otherLanguage = language === "en" ? "zh" : "en";

  useEffect(() => {
    if (previous.current !== pathname) {
      previous.current = pathname;
      main.current?.focus({ preventScroll: true });
    }
  }, [pathname]);

  function nav(compact: boolean) {
    return <nav className={compact ? "sl-mobile-nav" : "sl-sidebar-nav"} aria-label={t("工作台导航", "Workspace navigation")}>
      {links.map(([key, zh, en, Icon]) => <Link href={readingPath(language, key)} key={key} aria-current={page === key ? "page" : undefined}>
        <Icon size={19} aria-hidden="true" />
        <span>{compact ? t(zh, en) : pageLabels[key][language]}</span>
      </Link>)}
    </nav>;
  }

  return <div className="sl-app" lang={t("zh-CN", "en")}>
    <a className="sl-skip" href="#reading-main">{t("跳到主要内容", "Skip to content")}</a>
    <aside className="sl-sidebar">
      <div className="sl-sidebar-brand"><Brand language={language} /></div>
      <div className="sl-sidebar-body">
        <div className="sl-sidebar-label">{t("英语阅读", "English reading")}</div>
        {nav(false)}
      </div>
      {language === "zh" && <Link className="sl-library-link" href="/"><BookOpen size={17} aria-hidden="true" />
        <span>学习资料工作台</span><ArrowUpRight size={15} aria-hidden="true" /></Link>}
    </aside>
    <div className="sl-workspace">
      <header className="sl-topbar"><div className="sl-topbar-inner">
        <div className="sl-topbar-brand"><Brand language={language} /></div>
        <div className="sl-breadcrumb"><Link href={readingPath(language, "home")}>{t("阅读工作台", "Reading Studio")}</Link>
          <ChevronRight size={14} aria-hidden="true" /><span>{currentTitle}</span></div>
        <div className="sl-toolbar">
          {session ? <ModeBadge mode={session.mode} language={language} /> : <Chip tone={status?.live ? "positive" : "neutral"}>
            <span className="sl-status-dot" aria-hidden="true" />
            {status?.live ? t("实时 AI 已配置", "Live AI configured") : status
              ? t("预设演示可用", "Preset demo available") : t("正在读取模式", "Checking setup")}
          </Chip>}
          <Link className="sl-language" href={readingPath(otherLanguage, page)} hrefLang={otherLanguage === "en" ? "en" : "zh-CN"}
            aria-label={t("切换到英文界面", "Switch to Simplified Chinese")}>
            <Languages size={17} aria-hidden="true" /><span>{t("English", "Chinese")}</span>
          </Link>
        </div>
      </div></header>
      <main id="reading-main" className="sl-main" ref={main} tabIndex={-1}>
        {(error || working) && <div className="sl-alerts">
          {error && <Notice>{error}</Notice>}
          {working && <Notice pending>{t("正在处理当前步骤…", "Working on this step…")}</Notice>}
        </div>}
        <div aria-busy={working}>{children}</div>
      </main>
    </div>
    {nav(true)}
  </div>;
}
