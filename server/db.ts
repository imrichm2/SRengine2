import { eq, desc, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, 
  prompts, Prompt, InsertPrompt,
  resumes, Resume, InsertResume,
  analyses, Analysis, InsertAnalysis,
  cisStates, CisState, InsertCisState,
  xanoConfigs, XanoConfig, InsertXanoConfig
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============= PROMPT OPERATIONS =============

export async function createPrompt(prompt: InsertPrompt): Promise<Prompt> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(prompts).values(prompt);
  const inserted = await db.select().from(prompts).where(eq(prompts.id, Number(result[0].insertId))).limit(1);
  return inserted[0]!;
}

export async function getPromptsByPass(passNumber: number): Promise<Prompt[]> {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(prompts).where(eq(prompts.passNumber, passNumber)).orderBy(desc(prompts.version));
}

export async function getProductionPrompts(): Promise<Prompt[]> {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(prompts).where(eq(prompts.status, "production")).orderBy(prompts.passNumber);
}

export async function getPromptById(id: number): Promise<Prompt | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(prompts).where(eq(prompts.id, id)).limit(1);
  return result[0];
}

export async function updatePromptStatus(id: number, status: "draft" | "staging" | "production"): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(prompts).set({ 
    status, 
    promotedAt: status === "production" ? new Date() : undefined 
  }).where(eq(prompts.id, id));
}

export async function updatePrompt(
  id: number, 
  updates: { systemPrompt?: string; userPromptTemplate?: string; description?: string | null }
): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(prompts).set(updates).where(eq(prompts.id, id));
}

export async function getAllPrompts(): Promise<Prompt[]> {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(prompts).orderBy(prompts.passNumber, desc(prompts.version));
}

// ============= RESUME OPERATIONS =============

export async function createResume(resume: InsertResume): Promise<Resume> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(resumes).values(resume);
  const inserted = await db.select().from(resumes).where(eq(resumes.id, Number(result[0].insertId))).limit(1);
  return inserted[0]!;
}

export async function getResumeById(id: number): Promise<Resume | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(resumes).where(eq(resumes.id, id)).limit(1);
  return result[0];
}

export async function getResumesByUserId(userId: number): Promise<Resume[]> {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(resumes).where(eq(resumes.userId, userId)).orderBy(desc(resumes.uploadedAt));
}

export async function updateResumeText(id: number, extractedText: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(resumes).set({ extractedText }).where(eq(resumes.id, id));
}

// ============= ANALYSIS OPERATIONS =============

export async function createAnalysis(analysis: InsertAnalysis): Promise<Analysis> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(analyses).values(analysis);
  const inserted = await db.select().from(analyses).where(eq(analyses.id, Number(result[0].insertId))).limit(1);
  return inserted[0]!;
}

export async function getAnalysisById(id: number): Promise<Analysis | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(analyses).where(eq(analyses.id, id)).limit(1);
  return result[0];
}

export async function getAnalysesByUserId(userId: number): Promise<Analysis[]> {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(analyses).where(eq(analyses.userId, userId)).orderBy(desc(analyses.startedAt));
}

export async function updateAnalysisProgress(id: number, currentPass: number, status?: "pending" | "processing" | "completed" | "failed"): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updates: any = { currentPass };
  if (status) updates.status = status;
  if (status === "completed") updates.completedAt = new Date();

  await db.update(analyses).set(updates).where(eq(analyses.id, id));
}

export async function updateAnalysisScore(id: number, overallScore: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(analyses).set({ overallScore }).where(eq(analyses.id, id));
}

export async function updateAnalysisError(id: number, errorMessage: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(analyses).set({ 
    status: "failed", 
    errorMessage,
    completedAt: new Date()
  }).where(eq(analyses.id, id));
}

// ============= CIS STATE OPERATIONS =============

export async function createCisState(cisState: InsertCisState): Promise<CisState> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(cisStates).values(cisState);
  const inserted = await db.select().from(cisStates).where(eq(cisStates.id, Number(result[0].insertId))).limit(1);
  return inserted[0]!;
}

export async function getCisStateByAnalysisId(analysisId: number): Promise<CisState | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(cisStates).where(eq(cisStates.analysisId, analysisId)).limit(1);
  return result[0];
}

export async function updateCisStatePass(analysisId: number, passNumber: number, data: any, rawOutput: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updates: any = {};
  updates[`pass${passNumber}RawOutput`] = rawOutput;
  
  const passFields: Record<number, string> = {
    1: 'pass1Skills',
    2: 'pass2Experience',
    3: 'pass3AiReadiness',
    4: 'pass4Gaps',
    5: 'pass5Trends',
    6: 'pass6Recommendations',
    7: 'pass7Synthesis',
  };
  
  if (passFields[passNumber]) {
    updates[passFields[passNumber]] = data;
  }

  await db.update(cisStates).set(updates).where(eq(cisStates.analysisId, analysisId));
}

// ============= XANO OPERATIONS =============

export async function createXanoConfig(config: InsertXanoConfig): Promise<XanoConfig> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(xanoConfigs).values(config);
  const inserted = await db.select().from(xanoConfigs).where(eq(xanoConfigs.id, Number(result[0].insertId))).limit(1);
  return inserted[0]!;
}

export async function getActiveXanoConfig(): Promise<XanoConfig | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(xanoConfigs).where(eq(xanoConfigs.isActive, true)).limit(1);
  return result[0];
}

export async function getAllXanoConfigs(): Promise<XanoConfig[]> {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(xanoConfigs).orderBy(desc(xanoConfigs.createdAt));
}
