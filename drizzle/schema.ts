import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, bigint, json, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Versioned prompts for the 7-pass analysis system
 * Supports draft → staging → production workflow
 */
export const prompts = mysqlTable("prompts", {
  id: int("id").autoincrement().primaryKey(),
  passNumber: int("passNumber").notNull(), // 1-7 for the 7 analysis passes
  passName: varchar("passName", { length: 255 }).notNull(), // e.g., "Skills Extraction", "Gap Analysis"
  version: int("version").notNull(), // Version number for this pass
  status: mysqlEnum("status", ["draft", "staging", "production"]).default("draft").notNull(),
  systemPrompt: text("systemPrompt").notNull(), // System instructions for LLM
  userPromptTemplate: text("userPromptTemplate").notNull(), // Template with {{variables}}
  description: text("description"), // What this pass analyzes
  createdBy: int("createdBy").notNull(), // User ID of creator
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  promotedAt: timestamp("promotedAt"), // When promoted to production
});

export type Prompt = typeof prompts.$inferSelect;
export type InsertPrompt = typeof prompts.$inferInsert;

/**
 * Uploaded resumes with parsed content
 */
export const resumes = mysqlTable("resumes", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  filename: varchar("filename", { length: 255 }).notNull(),
  fileUrl: text("fileUrl").notNull(), // S3 URL
  fileKey: varchar("fileKey", { length: 512 }).notNull(), // S3 key
  mimeType: varchar("mimeType", { length: 100 }).notNull(),
  fileSize: bigint("fileSize", { mode: "number" }).notNull(), // bytes
  extractedText: text("extractedText"), // Parsed resume content
  uploadedAt: timestamp("uploadedAt").defaultNow().notNull(),
});

export type Resume = typeof resumes.$inferSelect;
export type InsertResume = typeof resumes.$inferInsert;

/**
 * Analysis sessions - one per resume analysis run
 */
export const analyses = mysqlTable("analyses", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  resumeId: int("resumeId").notNull(),
  status: mysqlEnum("status", ["pending", "processing", "completed", "failed"]).default("pending").notNull(),
  currentPass: int("currentPass").default(0).notNull(), // 0-7, tracks progress
  overallScore: int("overallScore"), // AI-readiness score 0-100
  isPremium: boolean("isPremium").default(false).notNull(), // Whether this is a paid analysis
  paymentId: varchar("paymentId", { length: 255 }), // Stripe payment intent ID
  startedAt: timestamp("startedAt").defaultNow().notNull(),
  completedAt: timestamp("completedAt"),
  errorMessage: text("errorMessage"),
});

export type Analysis = typeof analyses.$inferSelect;
export type InsertAnalysis = typeof analyses.$inferInsert;

/**
 * Career Intelligence State (CIS) - accumulates insights across 7 passes
 * Each pass adds to the state, building a comprehensive analysis
 */
export const cisStates = mysqlTable("cisStates", {
  id: int("id").autoincrement().primaryKey(),
  analysisId: int("analysisId").notNull().unique(), // One CIS per analysis
  
  // Pass 1: Skills Extraction
  pass1Skills: json("pass1Skills").$type<{ skills: string[] }>(), // Extracted skills list
  pass1RawOutput: text("pass1RawOutput"),
  
  // Pass 2: Experience Analysis
  pass2Experience: json("pass2Experience").$type<{
    years: number;
    roles: string[];
    industries: string[];
  }>(),
  pass2RawOutput: text("pass2RawOutput"),
  
  // Pass 3: AI-Readiness Assessment
  pass3AiReadiness: json("pass3AiReadiness").$type<{
    score: number;
    strengths: string[];
    weaknesses: string[];
  }>(),
  pass3RawOutput: text("pass3RawOutput"),
  
  // Pass 4: Gap Analysis
  pass4Gaps: json("pass4Gaps").$type<{
    skillGaps: string[];
    experienceGaps: string[];
    certificationGaps: string[];
  }>(),
  pass4RawOutput: text("pass4RawOutput"),
  
  // Pass 5: Industry Trends Alignment
  pass5Trends: json("pass5Trends").$type<{
    alignedTrends: string[];
    emergingOpportunities: string[];
    obsolescenceRisks: string[];
  }>(),
  pass5RawOutput: text("pass5RawOutput"),
  
  // Pass 6: Career Recommendations
  pass6Recommendations: json("pass6Recommendations").$type<{
    shortTerm: string[];
    longTerm: string[];
    learningPaths: string[];
  }>(),
  pass6RawOutput: text("pass6RawOutput"),
  
  // Pass 7: Final Synthesis
  pass7Synthesis: json("pass7Synthesis").$type<{
    executiveSummary: string;
    keyInsights: string[];
    actionPlan: string[];
    confidenceLevel: number;
  }>(),
  pass7RawOutput: text("pass7RawOutput"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CisState = typeof cisStates.$inferSelect;
export type InsertCisState = typeof cisStates.$inferInsert;

/**
 * Xano integration configuration
 * Stores connection details for external database operations
 */
export const xanoConfigs = mysqlTable("xanoConfigs", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  apiBaseUrl: varchar("apiBaseUrl", { length: 512 }).notNull(),
  apiKey: varchar("apiKey", { length: 512 }).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type XanoConfig = typeof xanoConfigs.$inferSelect;
export type InsertXanoConfig = typeof xanoConfigs.$inferInsert;
