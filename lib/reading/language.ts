export type ReadingLanguage = "zh" | "en";
export const readingLanguageHeader = "X-Reading-Language";

export function readingLanguage(request: Request): ReadingLanguage {
  return request.headers.get(readingLanguageHeader) === "en" ? "en" : "zh";
}
