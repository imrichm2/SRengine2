/**
 * Processing Engine
 * 
 * Orchestrates the 7-pass Career Intelligence State (CIS) analysis pipeline.
 * Each pass builds upon previous passes to create a comprehensive career analysis.
 */

import { invokeLLM } from "./_core/llm";
import * as db from "./db";
import * as cisManager from "./cisStateManager";
import { Prompt } from "../drizzle/schema";

/**
 * Execute the complete 7-pass analysis for a resume
 */
export async function executeAnalysis(analysisId: number): Promise<void> {
  try {
    // Update status to processing
    await db.updateAnalysisProgress(analysisId, 0, "processing");

    // Get the analysis and resume
    const analysis = await db.getAnalysisById(analysisId);
    if (!analysis) {
      throw new Error("Analysis not found");
    }

    const resume = await db.getResumeById(analysis.resumeId);
    if (!resume || !resume.extractedText) {
      throw new Error("Resume not found or has no extracted text");
    }

    // Get production prompts for all 7 passes
    const prompts = await db.getProductionPrompts();
    if (prompts.length !== 7) {
      throw new Error(`Expected 7 production prompts, found ${prompts.length}`);
    }

    // Sort prompts by pass number
    const sortedPrompts = prompts.sort((a, b) => a.passNumber - b.passNumber);

    // Get or create CIS state
    let cisState = await cisManager.getCisState(analysisId);
    if (!cisState) {
      cisState = await cisManager.initializeCisState(analysisId);
    }

    // Execute each pass sequentially
    for (let i = 0; i < 7; i++) {
      const passNumber = i + 1;
      const prompt = sortedPrompts[i];

      if (!prompt) {
        throw new Error(`Missing prompt for pass ${passNumber}`);
      }

      console.log(`[ProcessingEngine] Starting pass ${passNumber}: ${prompt.passName}`);

      // Execute the pass
      await executePass(
        analysisId,
        passNumber,
        prompt,
        resume.extractedText,
        cisState
      );

      // Update progress
      await db.updateAnalysisProgress(analysisId, passNumber);

      // Refresh CIS state for next pass
      cisState = await cisManager.getCisState(analysisId);
      if (!cisState) {
        throw new Error("CIS state disappeared during processing");
      }

      console.log(`[ProcessingEngine] Completed pass ${passNumber}`);
    }

    // Mark analysis as completed
    await db.updateAnalysisProgress(analysisId, 7, "completed");
    console.log(`[ProcessingEngine] Analysis ${analysisId} completed successfully`);

  } catch (error) {
    console.error(`[ProcessingEngine] Analysis ${analysisId} failed:`, error);
    await db.updateAnalysisError(
      analysisId,
      error instanceof Error ? error.message : String(error)
    );
    throw error;
  }
}

/**
 * Execute a single pass of the analysis
 */
async function executePass(
  analysisId: number,
  passNumber: number,
  prompt: Prompt,
  resumeText: string,
  cisState: any
): Promise<void> {
  // Build context from previous passes
  const previousContext = cisManager.buildPassContext(cisState, passNumber);

  // Interpolate variables in the user prompt template
  const userPromptText = interpolatePrompt(prompt.userPromptTemplate, {
    resumeText,
    previousContext,
  });

  // Call LLM with structured output
  const response = await invokeLLM({
    messages: [
      { role: "system", content: prompt.systemPrompt },
      { role: "user", content: userPromptText },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: `pass_${passNumber}_output`,
        strict: true,
        schema: getPassSchema(passNumber),
      },
    },
  });

  const messageContent = response.choices[0]?.message?.content;
  const rawOutput = typeof messageContent === "string" ? messageContent : JSON.stringify(messageContent);
  const parsedOutput = JSON.parse(rawOutput);

  // Update CIS state based on pass number
  switch (passNumber) {
    case 1:
      await cisManager.updatePass1(analysisId, parsedOutput, rawOutput);
      break;
    case 2:
      await cisManager.updatePass2(analysisId, parsedOutput, rawOutput);
      break;
    case 3:
      await cisManager.updatePass3(analysisId, parsedOutput, rawOutput);
      break;
    case 4:
      await cisManager.updatePass4(analysisId, parsedOutput, rawOutput);
      break;
    case 5:
      await cisManager.updatePass5(analysisId, parsedOutput, rawOutput);
      break;
    case 6:
      await cisManager.updatePass6(analysisId, parsedOutput, rawOutput);
      break;
    case 7:
      await cisManager.updatePass7(analysisId, parsedOutput, rawOutput);
      break;
    default:
      throw new Error(`Invalid pass number: ${passNumber}`);
  }
}

/**
 * Interpolate variables in prompt template
 */
function interpolatePrompt(
  template: string,
  variables: Record<string, string>
): string {
  let result = template;
  for (const [key, value] of Object.entries(variables)) {
    result = result.replace(new RegExp(`{{${key}}}`, "g"), value);
  }
  return result;
}

/**
 * Get JSON schema for each pass's expected output
 */
function getPassSchema(passNumber: number): any {
  const schemas: Record<number, any> = {
    1: {
      type: "object",
      properties: {
        skills: {
          type: "array",
          items: { type: "string" },
          description: "List of extracted skills",
        },
      },
      required: ["skills"],
      additionalProperties: false,
    },
    2: {
      type: "object",
      properties: {
        years: { type: "number", description: "Years of experience" },
        roles: {
          type: "array",
          items: { type: "string" },
          description: "Job roles held",
        },
        industries: {
          type: "array",
          items: { type: "string" },
          description: "Industries worked in",
        },
      },
      required: ["years", "roles", "industries"],
      additionalProperties: false,
    },
    3: {
      type: "object",
      properties: {
        score: {
          type: "number",
          description: "AI-readiness score 0-100",
        },
        strengths: {
          type: "array",
          items: { type: "string" },
          description: "AI-related strengths",
        },
        weaknesses: {
          type: "array",
          items: { type: "string" },
          description: "AI-related weaknesses",
        },
      },
      required: ["score", "strengths", "weaknesses"],
      additionalProperties: false,
    },
    4: {
      type: "object",
      properties: {
        skillGaps: {
          type: "array",
          items: { type: "string" },
          description: "Missing skills",
        },
        experienceGaps: {
          type: "array",
          items: { type: "string" },
          description: "Missing experience",
        },
        certificationGaps: {
          type: "array",
          items: { type: "string" },
          description: "Recommended certifications",
        },
      },
      required: ["skillGaps", "experienceGaps", "certificationGaps"],
      additionalProperties: false,
    },
    5: {
      type: "object",
      properties: {
        alignedTrends: {
          type: "array",
          items: { type: "string" },
          description: "Industry trends aligned with profile",
        },
        emergingOpportunities: {
          type: "array",
          items: { type: "string" },
          description: "Emerging opportunities",
        },
        obsolescenceRisks: {
          type: "array",
          items: { type: "string" },
          description: "Skills at risk of obsolescence",
        },
      },
      required: ["alignedTrends", "emergingOpportunities", "obsolescenceRisks"],
      additionalProperties: false,
    },
    6: {
      type: "object",
      properties: {
        shortTerm: {
          type: "array",
          items: { type: "string" },
          description: "Short-term recommendations",
        },
        longTerm: {
          type: "array",
          items: { type: "string" },
          description: "Long-term recommendations",
        },
        learningPaths: {
          type: "array",
          items: { type: "string" },
          description: "Recommended learning paths",
        },
      },
      required: ["shortTerm", "longTerm", "learningPaths"],
      additionalProperties: false,
    },
    7: {
      type: "object",
      properties: {
        executiveSummary: {
          type: "string",
          description: "Executive summary of the analysis",
        },
        keyInsights: {
          type: "array",
          items: { type: "string" },
          description: "Key insights from all passes",
        },
        actionPlan: {
          type: "array",
          items: { type: "string" },
          description: "Prioritized action plan",
        },
        confidenceLevel: {
          type: "number",
          description: "Confidence level 0-100",
        },
      },
      required: ["executiveSummary", "keyInsights", "actionPlan", "confidenceLevel"],
      additionalProperties: false,
    },
  };

  return schemas[passNumber] || {};
}
