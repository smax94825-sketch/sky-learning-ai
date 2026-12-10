import { ZodError } from "zod";
import { id } from "../contracts.ts";
import { AppError } from "../errors.ts";
import { actionSchema, startSchema } from "./contracts.ts";
import { ReadingError } from "./errors.ts";
import { readingLanguage } from "./language.ts";
import type { ReadingLanguage } from "./language.ts";
import { readingProvider } from "./provider.ts";
import { readingRecords, saveTeacherReview, teacherReviewSchema } from "./records.ts";
import { advanceReading, readSession, startReading } from "./session.ts";

async function jsonBody(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    throw new ReadingError("需要 JSON 请求。", "Send a JSON request.", 415);
  }
  const stream = request.body?.getReader();
  if (!stream) throw new ReadingError("缺少请求内容。", "The request body is missing.");
  const decoder = new TextDecoder();
  let raw = "";
  let size = 0;
  try {
    for (;;) {
      const part = await stream.read();
      if (part.done) return JSON.parse(raw + decoder.decode());
      size += part.value.byteLength;
      if (size > 40_000) {
        await stream.cancel();
        throw new ReadingError("阅读材料过长。", "The reading material is too long.", 413);
      }
      raw += decoder.decode(part.value, { stream: true });
    }
  } finally { stream.releaseLock(); }
}

export async function readingRequest(request: Request, parts: string[], owner: string, publicMode: boolean) {
  const language = readingLanguage(request);
  try {
    return await dispatchReading(request, parts, owner, publicMode, language);
  } catch (error) {
    if (language === "en") {
      if (error instanceof ReadingError) throw new AppError(error.english, error.status);
      if (error instanceof ZodError || error instanceof SyntaxError) {
        throw new AppError("Check the required fields, option count, and text length.");
      }
      if (error instanceof AppError) {
        const translation = error.message.split(" / ").filter(part => !/\p{Script=Han}/u.test(part)).join(" ");
        throw new AppError(translation || "The reading workspace could not complete the request.", error.status);
      }
    }
    throw error;
  }
}

async function dispatchReading(request: Request, parts: string[], owner: string, publicMode: boolean, language: ReadingLanguage) {
  const demoOnly = process.env.DEMO_ONLY === "1";
  const provider = demoOnly || (publicMode && process.env.READING_ENABLE_INVITE_LIVE !== "1") ? null : readingProvider();
  if (parts.length === 1 && request.method === "GET") return { demoOnly, live: Boolean(provider), model: provider?.model ?? null };
  if (parts.length === 1 && request.method === "POST") return startReading(owner, startSchema.parse(await jsonBody(request)), provider, language);
  if (parts[1] === "records") {
    if (parts.length === 2 && request.method === "GET") return readingRecords(owner, language);
    if (parts.length === 3 && request.method === "PUT") {
      return saveTeacherReview(owner, id.parse(parts[2]), teacherReviewSchema.parse(await jsonBody(request)), language);
    }
    throw new ReadingError("找不到这个接口。", "This endpoint could not be found.", 404);
  }
  if (parts.length === 2 && request.method === "GET") return readSession(owner, id.parse(parts[1]), language);
  if (parts.length === 2 && request.method === "POST") {
    return advanceReading(owner, id.parse(parts[1]), actionSchema.parse(await jsonBody(request)), provider, language);
  }
  throw new ReadingError("找不到这个接口。", "This endpoint could not be found.", 404);
}
