/**
 * Career Intelligence State (CIS) Manager
 * 
 * Manages the accumulation of insights across the 7-pass analysis pipeline.
 * Each pass builds upon previous passes, creating a comprehensive career analysis.
 */

import * as db from "./db";
import { CisState } from "../drizzle/schema";

export interface Pass1Output {
  skills: string[];
}

export interface Pass2Output {
  years: number;
  roles: string[];
  industries: string[];
}

export interface Pass3Output {
  score: number;
  strengths: string[];
  weaknesses: string[];
}

export interface Pass4Output {
  skillGaps: string[];
  experienceGaps: string[];
  certificationGaps: string[];
}

export interface Pass5Output {
  alignedTrends: string[];
  emergingOpportunities: string[];
  obsolescenceRisks: string[];
}

export interface Pass6Output {
  shortTerm: string[];
  longTerm: string[];
  learningPaths: string[];
}

export interface Pass7Output {
  executiveSummary: string;
  keyInsights: string[];
  actionPlan: string[];
  confidenceLevel: number;
}

/**
 * Initialize a new CIS state for an analysis
 */
export async function initializeCisState(analysisId: number): Promise<CisState> {
  return db.createCisState({ analysisId });
}

/**
 * Get the current CIS state for an analysis
 */
export async function getCisState(analysisId: number): Promise<CisState | undefined> {
  return db.getCisStateByAnalysisId(analysisId);
}

/**
 * Update CIS state after Pass 1: Skills Extraction
 */
export async function updatePass1(
  analysisId: number,
  output: Pass1Output,
  rawOutput: string
): Promise<void> {
  await db.updateCisStatePass(analysisId, 1, output, rawOutput);
}

/**
 * Update CIS state after Pass 2: Experience Analysis
 */
export async function updatePass2(
  analysisId: number,
  output: Pass2Output,
  rawOutput: string
): Promise<void> {
  await db.updateCisStatePass(analysisId, 2, output, rawOutput);
}

/**
 * Update CIS state after Pass 3: AI-Readiness Assessment
 */
export async function updatePass3(
  analysisId: number,
  output: Pass3Output,
  rawOutput: string
): Promise<void> {
  await db.updateCisStatePass(analysisId, 3, output, rawOutput);
  
  // Also update the overall score in the analysis
  await db.updateAnalysisScore(analysisId, output.score);
}

/**
 * Update CIS state after Pass 4: Gap Analysis
 */
export async function updatePass4(
  analysisId: number,
  output: Pass4Output,
  rawOutput: string
): Promise<void> {
  await db.updateCisStatePass(analysisId, 4, output, rawOutput);
}

/**
 * Update CIS state after Pass 5: Industry Trends Alignment
 */
export async function updatePass5(
  analysisId: number,
  output: Pass5Output,
  rawOutput: string
): Promise<void> {
  await db.updateCisStatePass(analysisId, 5, output, rawOutput);
}

/**
 * Update CIS state after Pass 6: Career Recommendations
 */
export async function updatePass6(
  analysisId: number,
  output: Pass6Output,
  rawOutput: string
): Promise<void> {
  await db.updateCisStatePass(analysisId, 6, output, rawOutput);
}

/**
 * Update CIS state after Pass 7: Final Synthesis
 */
export async function updatePass7(
  analysisId: number,
  output: Pass7Output,
  rawOutput: string
): Promise<void> {
  await db.updateCisStatePass(analysisId, 7, output, rawOutput);
}

/**
 * Build context string for a specific pass based on previous passes
 * This allows each pass to access insights from earlier passes
 */
export function buildPassContext(cisState: CisState, passNumber: number): string {
  const contextParts: string[] = [];

  if (passNumber >= 2 && cisState.pass1Skills) {
    contextParts.push(`**Extracted Skills (Pass 1):**\n${JSON.stringify(cisState.pass1Skills, null, 2)}`);
  }

  if (passNumber >= 3 && cisState.pass2Experience) {
    contextParts.push(`**Experience Analysis (Pass 2):**\n${JSON.stringify(cisState.pass2Experience, null, 2)}`);
  }

  if (passNumber >= 4 && cisState.pass3AiReadiness) {
    contextParts.push(`**AI-Readiness Assessment (Pass 3):**\n${JSON.stringify(cisState.pass3AiReadiness, null, 2)}`);
  }

  if (passNumber >= 5 && cisState.pass4Gaps) {
    contextParts.push(`**Gap Analysis (Pass 4):**\n${JSON.stringify(cisState.pass4Gaps, null, 2)}`);
  }

  if (passNumber >= 6 && cisState.pass5Trends) {
    contextParts.push(`**Industry Trends (Pass 5):**\n${JSON.stringify(cisState.pass5Trends, null, 2)}`);
  }

  if (passNumber >= 7 && cisState.pass6Recommendations) {
    contextParts.push(`**Career Recommendations (Pass 6):**\n${JSON.stringify(cisState.pass6Recommendations, null, 2)}`);
  }

  return contextParts.length > 0
    ? `\n\n---\n**Context from Previous Passes:**\n\n${contextParts.join("\n\n")}\n---\n`
    : "";
}

/**
 * Get a summary of the CIS state for display
 */
export function getCisSummary(cisState: CisState): {
  completedPasses: number;
  hasSkills: boolean;
  hasExperience: boolean;
  hasAiReadiness: boolean;
  hasGaps: boolean;
  hasTrends: boolean;
  hasRecommendations: boolean;
  hasSynthesis: boolean;
} {
  return {
    completedPasses: [
      cisState.pass1Skills,
      cisState.pass2Experience,
      cisState.pass3AiReadiness,
      cisState.pass4Gaps,
      cisState.pass5Trends,
      cisState.pass6Recommendations,
      cisState.pass7Synthesis,
    ].filter(Boolean).length,
    hasSkills: !!cisState.pass1Skills,
    hasExperience: !!cisState.pass2Experience,
    hasAiReadiness: !!cisState.pass3AiReadiness,
    hasGaps: !!cisState.pass4Gaps,
    hasTrends: !!cisState.pass5Trends,
    hasRecommendations: !!cisState.pass6Recommendations,
    hasSynthesis: !!cisState.pass7Synthesis,
  };
}
