"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { Action, Start } from "../../lib/reading/contracts";
import type { ReadingLanguage } from "../../lib/reading/language";
import type { ReadingRecord } from "../../lib/reading/records";
import type { ReadingView } from "../../lib/reading/session";
import { readingApi, readingText } from "./client";
import { readingPath, resumeStage } from "./navigation";
import type { LearningStage } from "./navigation";

type ModelStatus = { demoOnly: boolean; live: boolean; model: string | null };
type InputMode = Start["mode"];
type WithoutRevision<T> = T extends Action ? Omit<T, "revision"> : never;
type ActionInput = WithoutRevision<Action>;
type Workspace = {
  language: ReadingLanguage;
  status: ModelStatus | undefined;
  session: ReadingView | null;
  restoring: boolean;
  working: boolean;
  error: string;
  records: ReadingRecord[] | undefined;
  recordsError: string;
  mode: InputMode;
  setMode: (mode: InputMode) => void;
  refreshRecords: () => Promise<void>;
  begin: (mode: InputMode) => void;
  resume: (id: string) => void;
  start: (input: Start) => void;
  act: (input: ActionInput, next?: LearningStage) => void;
};
const ReadingContext = createContext<Workspace | null>(null);

export function useReadingWorkspace() {
  const value = useContext(ReadingContext);
  if (!value) throw new Error("The reading workspace needs its provider.");
  return value;
}

export function ReadingWorkspace({ language, children }: { language: ReadingLanguage; children: ReactNode }) {
  const router = useRouter();
  const [status, setStatus] = useState<ModelStatus>();
  const [session, setSession] = useState<ReadingView | null>(null);
  const [restoring, setRestoring] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const [records, setRecords] = useState<ReadingRecord[]>();
  const [recordsError, setRecordsError] = useState("");
  const [mode, setMode] = useState<InputMode>("demo");
  const busy = useRef(false);
  const recordRequest = useRef(0);
  const storageKey = language === "en" ? "sky-reading-session-en" : "sky-reading-session";
  const t = readingText(language);

  const refreshRecords = useCallback(async () => {
    const requestId = ++recordRequest.current;
    try {
      const result = await readingApi<ReadingRecord[]>(language, "/records");
      if (recordRequest.current === requestId) {
        setRecords(result);
        setRecordsError("");
      }
    } catch (problem) {
      if (recordRequest.current === requestId) setRecordsError((problem as Error).message);
    }
  }, [language]);

  useEffect(() => {
    let active = true;
    void refreshRecords();
    void readingApi<ModelStatus>(language).then(value => {
      if (active) setStatus(value);
    }).catch(problem => {
      if (active) {
        setStatus({ demoOnly: true, live: false, model: null });
        setError(problem.message);
      }
    });
    async function restore() {
      try {
        const id = sessionStorage.getItem(storageKey);
        if (!id) return;
        const value = await readingApi<ReadingView>(language, "/" + id);
        if (active) setSession(value);
      } catch {
        // An unavailable session is handled by the next page's empty state.
      } finally {
        if (active) setRestoring(false);
      }
    }
    void restore();
    return () => { active = false; recordRequest.current++; };
  }, [language, refreshRecords, storageKey]);

  function remember(value: ReadingView | null) {
    setSession(value);
    try {
      if (value) sessionStorage.setItem(storageKey, value.id);
      else sessionStorage.removeItem(storageKey);
    } catch { /* Storage is optional. */ }
  }

  async function run(request: () => Promise<ReadingView>, next?: LearningStage | "resume") {
    if (busy.current || restoring) return;
    busy.current = true;
    setWorking(true);
    setError("");
    try {
      const value = await request();
      remember(value);
      if (next) router.push(readingPath(language, next === "resume" ? resumeStage(value) : next));
      void refreshRecords();
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : t("暂时无法保存学习进度。", "Progress could not be saved."));
    } finally {
      busy.current = false;
      setWorking(false);
    }
  }

  function submit(path: string, input: unknown) {
    return readingApi<ReadingView>(language, path, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input),
    });
  }

  function begin(nextMode: InputMode) {
    if (busy.current || restoring) return;
    setError("");
    setMode(status?.demoOnly ? "demo" : nextMode);
    remember(null);
    router.push(readingPath(language, "diagnosis"));
  }

  return <ReadingContext.Provider value={{
    language, status, session, restoring, working, error, records, recordsError, mode, setMode, refreshRecords, begin,
    resume: id => {
      if (session?.id === id) router.push(readingPath(language, resumeStage(session)));
      else void run(() => readingApi<ReadingView>(language, "/" + id), "resume");
    },
    start: input => { void run(() => submit("", input), "diagnosis"); },
    act: (input, next) => {
      if (session) void run(() => submit("/" + session.id, { ...input, revision: session.revision }), next);
    },
  }}>{children}</ReadingContext.Provider>;
}
