import { pgTable, text, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const topicProgressTable = pgTable("topic_progress", {
  id: serial("id").primaryKey(),
  topicSlug: text("topic_slug").notNull().unique(),
  completed: boolean("completed").notNull().default(false),
  timeSpentSeconds: integer("time_spent_seconds").notNull().default(0),
  lastVisitedAt: timestamp("last_visited_at", { withTimezone: true }),
  bestQuizScore: integer("best_quiz_score"),
  quizAttempts: integer("quiz_attempts").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertTopicProgressSchema = createInsertSchema(topicProgressTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertTopicProgress = z.infer<typeof insertTopicProgressSchema>;
export type TopicProgress = typeof topicProgressTable.$inferSelect;
