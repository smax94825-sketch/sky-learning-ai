import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReadingLanguage } from "../../lib/reading/language";
import { readingHome, readingText } from "./client";
import { readingPath } from "./navigation";
import "./cover.css";

export function ReadingCover({ language }: { language: ReadingLanguage }) {
  const t = readingText(language);
  const home = readingPath(language, "home");
  const image = `/reading-cover-${language}.webp`;
  const mobileImage = "/reading-cover-mobile.webp";
  const alternate = language === "en" ? "zh" : "en";

  return <main className="sl-cover" lang={t("zh-CN", "en")}>
    <div className="sl-cover-opening">
      <div className="sl-cover-frame">
        <Image className="sl-cover-image" src={image} width={1672} height={941} alt="" unoptimized preload />
        <header className="sl-cover-header">
          <span className="sl-cover-mark">
            <Image src={mobileImage} width={853} height={1844} alt="Sky Learning" unoptimized />
          </span>
          <nav aria-label={t("封面导航", "Cover navigation")}>
            <Link className="sl-cover-learn" href={home}><span>{t("学习", "Learn")}</span></Link>
            <Link className="sl-cover-explore" href={`${home}#reading-examples`}><span>{t("探索", "Explore")}</span></Link>
            <Link className="sl-cover-progress" href={readingPath(language, "records")}><span>{t("进度", "Progress")}</span></Link>
          </nav>
        </header>
        <div className="sl-cover-copy">
          <h1>
            <span>{t("让理解，", "Make")}</span>{" "}
            {language === "en" && <><span>Understanding</span>{" "}</>}
            <span className="sl-cover-emphasis">{t("真正发生。", "Truly Happen.")}</span>
          </h1>
          <p>{t("用 AI，带你从理解走向迁移。", "Use AI to help you move from understanding to transfer.")}</p>
          <div className="sl-cover-actions">
            <Link className="sl-cover-start" href={home}><span>{t("开始学习", "Start Learning")}</span><ArrowRight size={18} aria-hidden="true" /></Link>
            <a className="sl-cover-more" href="#about-reading"><span>{t("了解更多", "Learn More")}</span><ArrowRight size={18} aria-hidden="true" /></a>
          </div>
        </div>
        <div className="sl-cover-art" aria-hidden="true">
          <Image src={mobileImage} width={853} height={1844} alt="" unoptimized />
        </div>
      </div>
    </div>
    <section className="sl-cover-about" id="about-reading" tabIndex={-1}>
      <div>
        <h2>{t("从理解走向迁移", "From understanding to transfer")}</h2>
        <p>{t("先用原文证据检查自己的理解，再通过可视化教学梳理思路，最后独立完成一道新题。", "Check your interpretation against the text, work through a visual lesson, then apply what you learned to a new question on your own.")}</p>
        <Link href={`${home}#reading-examples`}>{t("浏览学习示例", "Browse examples")} <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
      <Link href={readingHome(alternate)} hrefLang={t("en", "zh-CN")} lang={t("en", "zh-CN")}>
        {t("English", "简体中文")}
      </Link>
    </section>
  </main>;
}
