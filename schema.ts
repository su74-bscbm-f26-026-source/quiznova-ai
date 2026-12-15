// Database schema (Drizzle ORM + Netlify Database / Postgres).
//
// The beginner version of QuizNova AI works WITHOUT a database: activity is kept in the
// browser and shared quizzes are stored inside the link. These tables are prepared for a
// future upgrade (e.g. short share links and anonymous usage statistics).

import { jsonb, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

/** Quizzes saved on the server so that a short link can be shared. */
export const sharedQuizzes = pgTable("shared_quizzes", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  questions: jsonb("questions").notNull(), // MCQ[]
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/** Anonymous usage counters. No names, no emails, no study text. */
export const usageStats = pgTable("usage_stats", {
  id: uuid("id").primaryKey().defaultRandom(),
  tool: text("tool").notNull(),
  mode: text("mode").notNull(), // "ai" | "local"
  sourceWords: integer("source_words").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
