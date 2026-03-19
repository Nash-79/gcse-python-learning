import { DuckDBInstance } from "@duckdb/node-api";
import path from "path";

const DB_PATH = process.env["DUCKDB_PATH"] ?? path.resolve(process.cwd(), "pylearn.duckdb");

let instance: InstanceType<typeof DuckDBInstance> | null = null;

async function getInstance(): Promise<InstanceType<typeof DuckDBInstance>> {
  if (!instance) {
    instance = await DuckDBInstance.create(DB_PATH);
  }
  return instance;
}

export async function query<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = await getInstance();
  const conn = await db.connect();
  try {
    const reader = await conn.runAndReadAll(sql, params as never);
    return reader.getRowObjects() as T[];
  } finally {
    conn.closeSync();
  }
}

export async function run(sql: string, params: unknown[] = []): Promise<void> {
  const db = await getInstance();
  const conn = await db.connect();
  try {
    await conn.run(sql, params as never);
  } finally {
    conn.closeSync();
  }
}

export async function initSchema(): Promise<void> {
  await run(`
    CREATE TABLE IF NOT EXISTS topics (
      id INTEGER,
      slug VARCHAR NOT NULL UNIQUE,
      title VARCHAR NOT NULL,
      category VARCHAR NOT NULL,
      order_index INTEGER NOT NULL,
      created_at TIMESTAMP DEFAULT current_timestamp,
      PRIMARY KEY (id)
    )
  `);

  await run(`CREATE SEQUENCE IF NOT EXISTS topics_id_seq START 1`);

  await run(`
    CREATE TABLE IF NOT EXISTS topic_progress (
      id INTEGER,
      session_id VARCHAR NOT NULL,
      topic_slug VARCHAR NOT NULL,
      time_spent_seconds INTEGER NOT NULL DEFAULT 0,
      best_quiz_score INTEGER,
      quiz_attempts INTEGER NOT NULL DEFAULT 0,
      completed BOOLEAN NOT NULL DEFAULT false,
      last_visited_at TIMESTAMP,
      created_at TIMESTAMP DEFAULT current_timestamp,
      updated_at TIMESTAMP DEFAULT current_timestamp,
      PRIMARY KEY (id),
      UNIQUE (session_id, topic_slug)
    )
  `);

  await run(`CREATE SEQUENCE IF NOT EXISTS topic_progress_id_seq START 1`);

  await run(`
    CREATE TABLE IF NOT EXISTS quiz_results (
      id INTEGER,
      session_id VARCHAR NOT NULL,
      topic_slug VARCHAR NOT NULL,
      score INTEGER NOT NULL,
      total_questions INTEGER NOT NULL,
      completed_at TIMESTAMP DEFAULT current_timestamp,
      PRIMARY KEY (id)
    )
  `);

  await run(`CREATE SEQUENCE IF NOT EXISTS quiz_results_id_seq START 1`);

  await run(`
    CREATE TABLE IF NOT EXISTS ai_settings (
      id INTEGER,
      api_key VARCHAR NOT NULL,
      model VARCHAR NOT NULL DEFAULT 'meta-llama/llama-3.1-8b-instruct:free',
      base_url VARCHAR NOT NULL DEFAULT 'https://openrouter.ai/api/v1',
      created_at TIMESTAMP DEFAULT current_timestamp,
      updated_at TIMESTAMP DEFAULT current_timestamp,
      PRIMARY KEY (id)
    )
  `);

  await run(`CREATE SEQUENCE IF NOT EXISTS ai_settings_id_seq START 1`);
}
