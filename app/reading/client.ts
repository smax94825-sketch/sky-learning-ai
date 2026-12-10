import { readingLanguageHeader } from "../../lib/reading/language";
import type { ReadingLanguage } from "../../lib/reading/language";

export const readingText = (language: ReadingLanguage) => (chinese: string, english: string) =>
  language === "en" ? english : chinese;

export const readingHome = (language: ReadingLanguage) => language === "en" ? "/en" : "/reading";

export const verificationLabel = {
  zh: { supported: "获得初步支持", weakened: "假设有所减弱", inconclusive: "证据仍不足" },
  en: { supported: "Initial support", weakened: "Hypothesis weakened", inconclusive: "Evidence inconclusive" },
};
export const transferLabels = {
  zh: { correct: "回答正确", incorrect: "还需要核对证据", review: "等待人工复核" },
  en: { correct: "Correct", incorrect: "Check the evidence again", review: "Awaiting human review" },
};

export async function readingApi<T>(language: ReadingLanguage, path = "", init?: RequestInit): Promise<T> {
  const t = readingText(language);
  const fallback = t("工作台暂时无法处理请求。", "The reading workspace could not complete the request.");
  const headers = new Headers(init?.headers);
  headers.set(readingLanguageHeader, language);
  const response = await fetch("/api/reading" + path, { ...init, headers, cache: "no-store" })
    .catch(() => { throw new Error(fallback); });
  const data = await response.json().catch(() => { throw new Error(fallback); });
  if (!response.ok) {
    const message = typeof data?.error === "string" ? data.error : "";
    throw new Error(message && (language !== "en" || !/\p{Script=Han}/u.test(message)) ? message : fallback);
  }
  return data as T;
}
