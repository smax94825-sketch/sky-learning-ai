import { z } from "zod";
import { dimensions } from "./contracts.ts";
import { ReadingError } from "./errors.ts";
import type { ReadingLanguage } from "./language.ts";
import { readingDatabase, readSession } from "./session.ts";
import type { ReadingView } from "./session.ts";

export const teacherReviewSchema = z.strictObject({
  category: z.enum(dimensions).nullable(),
  note: z.string().trim().max(1000),
});
type Review = z.infer<typeof teacherReviewSchema>;
type RecordRow = { id: string; state: string; review: string | null };

export type ReadingRecord = {
  id: string;
  mode: ReadingView["mode"];
  updatedAt: string;
  question: string;
  category: ReadingView["diagnosis"]["candidate_error_types"][number];
  verification: NonNullable<ReadingView["lesson"]>["verification"]["status"] | null;
  completed: number;
  review: Review | null;
};

function recordsDb() {
  const db = readingDatabase();
  db.exec(`CREATE TABLE IF NOT EXISTS reading_reviews (
    sessionId TEXT PRIMARY KEY REFERENCES reading_sessions(id), review TEXT NOT NULL
  )`);
  return db;
}

export function readingRecords(owner: string, language?: ReadingLanguage): ReadingRecord[] {
  const rows = recordsDb().prepare(`
    SELECT r.id,r.state,t.review FROM reading_sessions r
    LEFT JOIN reading_reviews t ON t.sessionId=r.id WHERE r.owner=?
    AND (? IS NULL OR COALESCE(json_extract(r.state, '$.language'), 'zh')=?)
    ORDER BY json_extract(r.state, '$.updatedAt') DESC, r.id LIMIT 60
  `).all(owner, language ?? null, language ?? null) as RecordRow[];
  return rows.map(row => {
    const state = JSON.parse(row.state) as ReadingView;
    return {
      id: row.id, mode: state.mode, updatedAt: state.updatedAt, question: state.material.question,
      category: state.diagnosis.candidate_error_types[0], verification: state.lesson?.verification.status ?? null,
      completed: state.attempts.filter(attempt => attempt.result).length,
      review: row.review ? JSON.parse(row.review) as Review : null,
    };
  });
}

export function saveTeacherReview(owner: string, sessionId: string, review: Review, language?: ReadingLanguage) {
  // Ownership is checked through the same constraint used to read a session.
  readSession(owner, sessionId, language);
  const result = recordsDb().prepare(`
    INSERT INTO reading_reviews(sessionId,review)
      SELECT id,? FROM reading_sessions WHERE id=? AND owner=?
    ON CONFLICT(sessionId) DO UPDATE SET review=excluded.review
  `).run(JSON.stringify(review), sessionId, owner);
  if (result.changes !== 1) throw new ReadingError("找不到这条记录。", "This record could not be found.", 404);
  return review;
}
