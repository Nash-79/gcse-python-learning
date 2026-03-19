import { Router, type IRouter, type Request } from "express";
import { query, run } from "../db/index.js";
import {
  SubmitQuizResultBody,
  GetQuizResultsParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

interface QuizResultRow {
  id: number;
  session_id: string;
  topic_slug: string;
  score: number;
  total_questions: number;
  completed_at: Date | string;
}

interface ProgressRow {
  best_quiz_score: number | null;
  quiz_attempts: number;
  completed: boolean;
}

function getSessionId(req: Request): string {
  return (req.cookies as Record<string, string | undefined>)["pylearn_session"] ?? "anonymous";
}

function serializeQuizResult(r: QuizResultRow) {
  return {
    id: Number(r.id),
    topicSlug: r.topic_slug,
    score: Number(r.score),
    totalQuestions: Number(r.total_questions),
    completedAt: r.completed_at instanceof Date ? r.completed_at.toISOString() : String(r.completed_at),
  };
}

router.post("/quiz-results", async (req, res): Promise<void> => {
  const body = SubmitQuizResultBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const sessionId = getSessionId(req);

  await run(
    `INSERT INTO quiz_results (id, session_id, topic_slug, score, total_questions)
     VALUES (nextval('quiz_results_id_seq'), ?, ?, ?, ?)`,
    [sessionId, body.data.topicSlug, body.data.score, body.data.totalQuestions]
  );

  const [result] = await query<QuizResultRow>(
    `SELECT * FROM quiz_results WHERE session_id = ? AND topic_slug = ? ORDER BY completed_at DESC LIMIT 1`,
    [sessionId, body.data.topicSlug]
  );

  const existing = await query<ProgressRow>(
    "SELECT best_quiz_score, quiz_attempts, completed FROM topic_progress WHERE session_id = ? AND topic_slug = ?",
    [sessionId, body.data.topicSlug]
  );

  if (existing.length === 0) {
    await run(
      `INSERT INTO topic_progress (id, session_id, topic_slug, best_quiz_score, quiz_attempts, completed)
       VALUES (nextval('topic_progress_id_seq'), ?, ?, ?, 1, ?)`,
      [
        sessionId,
        body.data.topicSlug,
        body.data.score,
        body.data.score / body.data.totalQuestions >= 0.6,
      ]
    );
  } else {
    const prev = existing[0];
    const newBest = Math.max(Number(prev.best_quiz_score ?? 0), body.data.score);
    const isPassing = body.data.score / body.data.totalQuestions >= 0.6;
    const nowCompleted = Boolean(prev.completed) || isPassing;
    await run(
      `UPDATE topic_progress
       SET best_quiz_score = ?, quiz_attempts = ?, completed = ?, updated_at = current_timestamp
       WHERE session_id = ? AND topic_slug = ?`,
      [newBest, Number(prev.quiz_attempts) + 1, nowCompleted, sessionId, body.data.topicSlug]
    );
  }

  res.status(201).json(serializeQuizResult(result));
});

router.get("/quiz-results/:topicSlug", async (req, res): Promise<void> => {
  const params = GetQuizResultsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const sessionId = getSessionId(req);

  const results = await query<QuizResultRow>(
    "SELECT * FROM quiz_results WHERE session_id = ? AND topic_slug = ? ORDER BY completed_at DESC",
    [sessionId, params.data.topicSlug]
  );

  res.json(results.map(serializeQuizResult));
});

export default router;
