import type { ReadingView } from "./session.ts";

export type TransferPoint = {
  id: string;
  updatedAt: string;
  correct: number;
  graded: number;
};

export function independentTransferPoint(session: Pick<ReadingView, "id" | "updatedAt" | "mode" | "attempts">): TransferPoint | null {
  if (session.mode !== "live") return null;
  const independentlyGraded = session.attempts.filter(attempt =>
    attempt.hintsUsed === 0 && (attempt.result?.status === "correct" || attempt.result?.status === "incorrect"));
  if (independentlyGraded.length === 0) return null;
  return {
    id: session.id, updatedAt: session.updatedAt,
    correct: independentlyGraded.filter(attempt => attempt.result?.status === "correct").length,
    graded: independentlyGraded.length,
  };
}
