import { Router, type IRouter, type Request } from "express";
import { query, run } from "../db/index.js";
import {
  GetTopicProgressParams,
  UpdateTopicProgressParams,
  UpdateTopicProgressBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

interface ProgressRow {
  id: number;
  session_id: string;
  topic_slug: string;
  time_spent_seconds: number;
  best_quiz_score: number | null;
  quiz_attempts: number;
  completed: boolean;
  last_visited_at: Date | string | null;
  created_at: Date | string;
  updated_at: Date | string;
}

interface TopicRow {
  slug: string;
}

function getSessionId(req: Request): string {
  return (req.cookies as Record<string, string | undefined>)["pylearn_session"] ?? "anonymous";
}

function serializeProgress(p: ProgressRow) {
  return {
    id: Number(p.id),
    topicSlug: p.topic_slug,
    timeSpentSeconds: Number(p.time_spent_seconds),
    bestQuizScore: p.best_quiz_score !== null && p.best_quiz_score !== undefined ? Number(p.best_quiz_score) : null,
    quizAttempts: Number(p.quiz_attempts),
    completed: Boolean(p.completed),
    lastVisitedAt: p.last_visited_at
      ? (p.last_visited_at instanceof Date ? p.last_visited_at.toISOString() : String(p.last_visited_at))
      : null,
    createdAt: p.created_at instanceof Date ? p.created_at.toISOString() : String(p.created_at),
    updatedAt: p.updated_at instanceof Date ? p.updated_at.toISOString() : String(p.updated_at),
  };
}

async function getOrCreateProgress(sessionId: string, topicSlug: string): Promise<ProgressRow> {
  const existing = await query<ProgressRow>(
    "SELECT * FROM topic_progress WHERE session_id = ? AND topic_slug = ?",
    [sessionId, topicSlug]
  );

  if (existing.length > 0) return existing[0];

  await run(
    `INSERT INTO topic_progress (id, session_id, topic_slug)
     VALUES (nextval('topic_progress_id_seq'), ?, ?)`,
    [sessionId, topicSlug]
  );

  const created = await query<ProgressRow>(
    "SELECT * FROM topic_progress WHERE session_id = ? AND topic_slug = ?",
    [sessionId, topicSlug]
  );
  return created[0];
}

router.get("/progress", async (req, res): Promise<void> => {
  const sessionId = getSessionId(req);
  const allTopics = await query<TopicRow>("SELECT slug FROM topics");
  const allProgress = await query<ProgressRow>(
    "SELECT * FROM topic_progress WHERE session_id = ?",
    [sessionId]
  );

  const totalTopics = allTopics.length;
  const completedTopics = allProgress.filter(p => Boolean(p.completed)).length;
  const totalTimeSpentSeconds = allProgress.reduce((sum, p) => sum + Number(p.time_spent_seconds), 0);
  const scores = allProgress
    .filter(p => p.best_quiz_score !== null && p.best_quiz_score !== undefined)
    .map(p => Number(p.best_quiz_score));
  const overallBestScore = scores.length > 0 ? Math.max(...scores) : null;

  const topicProgressList = await Promise.all(
    allTopics.map(t => getOrCreateProgress(sessionId, t.slug))
  );

  res.json({
    totalTopics,
    completedTopics,
    totalTimeSpentSeconds,
    overallBestScore,
    topicProgress: topicProgressList.map(serializeProgress),
  });
});

router.get("/progress/:topicSlug", async (req, res): Promise<void> => {
  const params = GetTopicProgressParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const sessionId = getSessionId(req);
  const progress = await getOrCreateProgress(sessionId, params.data.topicSlug);
  res.json(serializeProgress(progress));
});

router.patch("/progress/:topicSlug", async (req, res): Promise<void> => {
  const params = UpdateTopicProgressParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = UpdateTopicProgressBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const sessionId = getSessionId(req);
  const existing = await getOrCreateProgress(sessionId, params.data.topicSlug);

  const parts: string[] = ["updated_at = current_timestamp", "last_visited_at = current_timestamp"];
  const values: unknown[] = [];

  if (body.data.timeSpentSeconds !== undefined) {
    const newTime = Number(existing.time_spent_seconds) + body.data.timeSpentSeconds;
    parts.push(`time_spent_seconds = ?`);
    values.push(newTime);
  }

  if (body.data.completed !== undefined) {
    parts.push(`completed = ?`);
    values.push(body.data.completed);
  }

  values.push(sessionId, params.data.topicSlug);

  await run(
    `UPDATE topic_progress SET ${parts.join(", ")} WHERE session_id = ? AND topic_slug = ?`,
    values
  );

  const updated = await query<ProgressRow>(
    "SELECT * FROM topic_progress WHERE session_id = ? AND topic_slug = ?",
    [sessionId, params.data.topicSlug]
  );

  res.json(serializeProgress(updated[0]));
});

export default router;
