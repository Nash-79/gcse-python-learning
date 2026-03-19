import { Router, type IRouter } from "express";
import { query, run } from "../db/index.js";

const router: IRouter = Router();

const TOPICS = [
  { slug: "variables-data-types", title: "Variables & Data Types", category: "Fundamentals", order_index: 1 },
  { slug: "input-output-casting", title: "Input/Output & Type Casting", category: "Fundamentals", order_index: 2 },
  { slug: "arithmetic-string-ops", title: "Arithmetic & String Operations", category: "Fundamentals", order_index: 3 },
  { slug: "selection", title: "Selection (if/elif/else)", category: "Control Flow", order_index: 4 },
  { slug: "iteration", title: "Iteration (while/for/range)", category: "Control Flow", order_index: 5 },
  { slug: "lists-tuples-dicts", title: "Lists, Tuples & Dictionaries", category: "Data Structures", order_index: 6 },
  { slug: "functions-scope", title: "Functions & Scope", category: "Functions", order_index: 7 },
  { slug: "string-manipulation", title: "String Manipulation", category: "Strings", order_index: 8 },
  { slug: "file-handling", title: "File Handling", category: "Files & Errors", order_index: 9 },
  { slug: "error-handling", title: "Error Handling (try/except)", category: "Files & Errors", order_index: 10 },
  { slug: "oop", title: "Object-Oriented Programming", category: "OOP", order_index: 11 },
  { slug: "searching-algorithms", title: "Searching Algorithms", category: "Algorithms", order_index: 12 },
  { slug: "sorting-algorithms", title: "Sorting Algorithms", category: "Algorithms", order_index: 13 },
  { slug: "pseudocode-trace-tables", title: "Pseudocode & Trace Tables", category: "Exam Prep", order_index: 14 },
  { slug: "exam-tips", title: "Exam Tips & Model Answers", category: "Exam Prep", order_index: 15 },
];

interface TopicRow {
  id: number;
  slug: string;
  title: string;
  category: string;
  order_index: number;
  created_at: Date | string;
}

export async function seedTopics(): Promise<void> {
  const existing = await query<TopicRow>("SELECT id FROM topics LIMIT 1");
  if (existing.length === 0) {
    for (const topic of TOPICS) {
      await run(
        `INSERT INTO topics (id, slug, title, category, order_index)
         VALUES (nextval('topics_id_seq'), ?, ?, ?, ?)`,
        [topic.slug, topic.title, topic.category, topic.order_index]
      );
    }
  }
}

function serializeTopic(t: TopicRow) {
  return {
    id: Number(t.id),
    slug: t.slug,
    title: t.title,
    category: t.category,
    orderIndex: Number(t.order_index),
    createdAt: t.created_at instanceof Date ? t.created_at.toISOString() : String(t.created_at),
  };
}

router.get("/topics", async (_req, res): Promise<void> => {
  const topics = await query<TopicRow>("SELECT * FROM topics ORDER BY order_index ASC");
  res.json(topics.map(serializeTopic));
});

export default router;
