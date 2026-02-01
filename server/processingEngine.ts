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
import { getAutomationRiskData, getIndustryTrends } from "./laborDataService";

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

  // RAG: Retrieve grounded labor market data for relevant passes
  let groundedData = "";
  if (passNumber === 2 || passNumber === 3 || passNumber === 4 || passNumber === 5) {
    groundedData = await retrieveGroundedData(cisState, passNumber);
  }

  // Interpolate variables in the user prompt template
  const userPromptText = interpolatePrompt(prompt.userPromptTemplate, {
    resumeText,
    previousContext,
    groundedData,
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

/**
 * Retrieve grounded labor market data from external sources (RAG architecture)
 * This prevents AI hallucinations by providing real data
 */
async function retrieveGroundedData(cisState: any, passNumber: number): Promise<string> {
  try {
    // Extract job title and industry from pass 1 and 2 data
    const pass1Data = cisState.pass1Data ? JSON.parse(cisState.pass1Data) : null;
    const pass2Data = cisState.pass2Data ? JSON.parse(cisState.pass2Data) : null;
    
    // Determine current role and industry
    let currentRole = "Unknown";
    let currentIndustry = "General";
    
    if (pass2Data?.roles && pass2Data.roles.length > 0) {
      currentRole = pass2Data.roles[0]; // Most recent role
    }
    
    if (pass2Data?.industries && pass2Data.industries.length > 0) {
      currentIndustry = pass2Data.industries[0]; // Primary industry
    }
    
    // Fetch grounded automation risk data
    const automationData = await getAutomationRiskData(currentRole, currentIndustry);
    const industryTrends = await getIndustryTrends(currentIndustry);
    
    // Format data based on pass number
    switch (passNumber) {
      case 2: // Experience Analysis
        return formatExperienceGroundedData(automationData);
      
      case 3: // AI-Readiness Assessment
        return formatAIReadinessGroundedData(automationData, industryTrends);
      
      case 4: // Gap Analysis
        return formatGapAnalysisGroundedData(automationData);
      
      case 5: // Industry Trends
        return formatIndustryTrendsGroundedData(automationData, industryTrends);
      
      default:
        return "";
    }
  } catch (error) {
    console.error(`[RAG] Failed to retrieve grounded data for pass ${passNumber}:`, error);
    return "[Note: External labor market data unavailable for this analysis]";
  }
}

/**
 * Format grounded data for Experience Analysis (Pass 2)
 */
function formatExperienceGroundedData(data: any): string {
  return `
## GROUNDED LABOR MARKET DATA (Source: ${data.dataSource})
**Last Updated:** ${new Date(data.lastUpdated).toLocaleDateString()}

**Role:** ${data.jobTitle}
**Industry:** ${data.industry}
**Automation Risk Score:** ${data.automationRiskScore}% (${data.riskLevel})

**Tasks Most Vulnerable to Automation:**
${data.tasksAtRisk.map((t: any) => `- ${t.task} (${t.automationProbability}% probability via ${t.aiCapability})`).join('\n')}

**Tasks Resistant to Automation:**
${data.tasksResistant.map((t: any) => `- ${t.task} (Human advantage: ${t.humanAdvantage})`).join('\n')}

**IMPORTANT:** Use this data as factual grounding. Do not invent statistics.
`;
}

/**
 * Format grounded data for AI-Readiness Assessment (Pass 3)
 */
function formatAIReadinessGroundedData(data: any, trends: any): string {
  return `
## GROUNDED AI AUTOMATION RISK DATA (Source: ${data.dataSource})

**Automation Risk Score:** ${data.automationRiskScore}% (${data.riskLevel})
**Industry AI Adoption Rate:** ${trends.aiAdoptionRate}%

**Skills Under Threat (Next 1-5 Years):**
${data.skillsUnderThreat.map((s: any) => `- ${s.skill}: ${s.threatLevel}% threat level (${s.timeframe})`).join('\n')}

**AI-Proof Skills (Growing Demand):**
${data.aiProofSkills.map((s: any) => `- ${s.skill}: +${s.demandGrowth}% demand growth (${s.reasoning})`).join('\n')}

**Calculate the AI-Readiness Score (0-100) based on:**
1. Proportion of AI-proof skills possessed (from Pass 1)
2. Current role's automation risk (${data.automationRiskScore}%)
3. Industry AI adoption rate (${trends.aiAdoptionRate}%)

**Formula Guidance:** Higher scores = more prepared for AI era
`;
}

/**
 * Format grounded data for Gap Analysis (Pass 4)
 */
function formatGapAnalysisGroundedData(data: any): string {
  return `
## GROUNDED CAREER PIVOT DATA

**Reachable Pivot Roles (Lower Automation Risk):**
${data.pivotRoles.map((r: any) => 
  `- ${r.title} (${r.industry})\n  * Automation Risk: ${r.automationRisk}% (vs current ${data.automationRiskScore}%)\n  * Skills Overlap: ${r.skillsOverlap}%\n  * Salary Range: ${r.salaryRange}`
).join('\n\n')}

**Skills to Develop for Pivot:**
Identify gaps between user's current skills (Pass 1) and requirements for these pivot roles.
`;
}

/**
 * Format grounded data for Industry Trends (Pass 5)
 */
function formatIndustryTrendsGroundedData(data: any, trends: any): string {
  return `
## GROUNDED INDUSTRY OUTLOOK (${data.industry})

**Industry Growth Rate:** ${trends.growthRate}% annually
**AI Adoption Rate:** ${trends.aiAdoptionRate}%

**Emerging Opportunities:**
${trends.emergingOpportunities.map((o: string) => `- ${o}`).join('\n')}

**Declining Areas:**
${trends.decliningAreas.map((d: string) => `- ${d}`).join('\n')}

**Automation Impact on Current Role:**
- Current Risk: ${data.automationRiskScore}% (${data.riskLevel})
- Skills Under Threat: ${data.skillsUnderThreat.map((s: any) => s.skill).join(', ')}

**Use this data to ground your trend analysis. Do not speculate beyond provided data.**
`;
}
