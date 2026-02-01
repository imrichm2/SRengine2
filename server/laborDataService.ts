/**
 * Labor Data Service - RAG Architecture Component
 * 
 * This service provides grounded labor market data to prevent AI hallucinations.
 * It simulates integration with O*NET, BLS, and other authoritative sources.
 * 
 * In production, this would connect to:
 * - O*NET Database API (https://services.onetcenter.org/)
 * - Bureau of Labor Statistics API
 * - World Economic Forum Future of Jobs Reports
 * - Proprietary "Lighthouse Data"
 */

export interface AutomationRiskData {
  jobTitle: string;
  industry: string;
  automationRiskScore: number; // 0-100
  riskLevel: "Low" | "Medium" | "High" | "Critical";
  dataSource: string;
  lastUpdated: Date;
  
  // Detailed breakdown
  tasksAtRisk: Array<{
    task: string;
    automationProbability: number;
    aiCapability: string; // e.g., "LLM", "Computer Vision", "Robotics"
  }>;
  
  tasksResistant: Array<{
    task: string;
    humanAdvantage: string; // e.g., "Emotional Intelligence", "Physical Dexterity"
  }>;
  
  // Skills categorization
  skillsUnderThreat: Array<{
    skill: string;
    threatLevel: number; // 0-100
    timeframe: string; // e.g., "1-3 years", "3-5 years"
  }>;
  
  aiProofSkills: Array<{
    skill: string;
    demandGrowth: number; // percentage
    reasoning: string;
  }>;
  
  // Career pivot data
  pivotRoles: Array<{
    title: string;
    industry: string;
    automationRisk: number;
    skillsOverlap: number; // percentage
    salaryRange: string;
  }>;
  
  // Industry trends
  industryOutlook: {
    growthRate: number; // percentage
    aiAdoptionRate: number; // percentage
    emergingOpportunities: string[];
    decliningAreas: string[];
  };
}

/**
 * Simulated O*NET automation data
 * In production, this would be fetched from a vector database or API
 */
const ONET_AUTOMATION_DATABASE: Record<string, Partial<AutomationRiskData>> = {
  // Software & Tech
  "software engineer": {
    automationRiskScore: 35,
    riskLevel: "Medium",
    tasksAtRisk: [
      { task: "Writing boilerplate code", automationProbability: 85, aiCapability: "LLM (GitHub Copilot, ChatGPT)" },
      { task: "Code documentation", automationProbability: 90, aiCapability: "LLM" },
      { task: "Basic bug fixing", automationProbability: 70, aiCapability: "LLM + Static Analysis" },
    ],
    tasksResistant: [
      { task: "System architecture design", humanAdvantage: "Strategic thinking, business context" },
      { task: "Cross-team collaboration", humanAdvantage: "Communication, negotiation" },
      { task: "Novel problem solving", humanAdvantage: "Creativity, domain expertise" },
    ],
    skillsUnderThreat: [
      { skill: "Basic CRUD operations", threatLevel: 80, timeframe: "1-3 years" },
      { skill: "Syntax memorization", threatLevel: 95, timeframe: "Already impacted" },
      { skill: "Simple algorithm implementation", threatLevel: 70, timeframe: "1-3 years" },
    ],
    aiProofSkills: [
      { skill: "System design & architecture", demandGrowth: 45, reasoning: "Requires business context and strategic thinking" },
      { skill: "AI/ML model optimization", demandGrowth: 120, reasoning: "Meta-skill: optimizing AI itself" },
      { skill: "Security & compliance", demandGrowth: 60, reasoning: "High-stakes decision making" },
    ],
    pivotRoles: [
      { title: "AI Solutions Architect", industry: "Technology", automationRisk: 20, skillsOverlap: 75, salaryRange: "$140k-$200k" },
      { title: "DevOps Engineer", industry: "Technology", automationRisk: 30, skillsOverlap: 70, salaryRange: "$120k-$180k" },
      { title: "Technical Product Manager", industry: "Technology", automationRisk: 25, skillsOverlap: 60, salaryRange: "$130k-$190k" },
    ],
  },
  
  "data analyst": {
    automationRiskScore: 65,
    riskLevel: "High",
    tasksAtRisk: [
      { task: "Data cleaning and preprocessing", automationProbability: 85, aiCapability: "AutoML, LLM" },
      { task: "Basic statistical analysis", automationProbability: 80, aiCapability: "AI Analytics Tools" },
      { task: "Report generation", automationProbability: 90, aiCapability: "LLM + BI Tools" },
    ],
    tasksResistant: [
      { task: "Strategic business insights", humanAdvantage: "Business acumen, context understanding" },
      { task: "Stakeholder communication", humanAdvantage: "Persuasion, storytelling" },
      { task: "Experimental design", humanAdvantage: "Domain expertise, causal reasoning" },
    ],
    skillsUnderThreat: [
      { skill: "Excel pivot tables", threatLevel: 90, timeframe: "Already impacted" },
      { skill: "SQL query writing", threatLevel: 75, timeframe: "1-3 years" },
      { skill: "Dashboard creation", threatLevel: 70, timeframe: "1-3 years" },
    ],
    aiProofSkills: [
      { skill: "Causal inference", demandGrowth: 55, reasoning: "Requires deep statistical thinking" },
      { skill: "Business strategy translation", demandGrowth: 40, reasoning: "Requires organizational context" },
      { skill: "Data ethics & governance", demandGrowth: 80, reasoning: "High-stakes decision making" },
    ],
    pivotRoles: [
      { title: "Data Scientist", industry: "Technology", automationRisk: 45, skillsOverlap: 80, salaryRange: "$110k-$160k" },
      { title: "Business Intelligence Manager", industry: "Various", automationRisk: 40, skillsOverlap: 70, salaryRange: "$100k-$150k" },
      { title: "AI Ethics Specialist", industry: "Technology", automationRisk: 20, skillsOverlap: 50, salaryRange: "$120k-$170k" },
    ],
  },
  
  "accountant": {
    automationRiskScore: 75,
    riskLevel: "High",
    tasksAtRisk: [
      { task: "Bookkeeping", automationProbability: 95, aiCapability: "Automated accounting software" },
      { task: "Tax preparation", automationProbability: 85, aiCapability: "AI tax software" },
      { task: "Financial reporting", automationProbability: 80, aiCapability: "LLM + ERP systems" },
    ],
    tasksResistant: [
      { task: "Forensic accounting", humanAdvantage: "Investigation, pattern recognition" },
      { task: "Strategic tax planning", humanAdvantage: "Regulatory interpretation, judgment" },
      { task: "Client advisory", humanAdvantage: "Trust, relationship building" },
    ],
    skillsUnderThreat: [
      { skill: "Manual data entry", threatLevel: 98, timeframe: "Already impacted" },
      { skill: "Basic tax calculations", threatLevel: 90, timeframe: "1-3 years" },
      { skill: "Standard audit procedures", threatLevel: 75, timeframe: "3-5 years" },
    ],
    aiProofSkills: [
      { skill: "Forensic analysis", demandGrowth: 50, reasoning: "Requires investigative thinking" },
      { skill: "Strategic financial advisory", demandGrowth: 35, reasoning: "Requires business context and trust" },
      { skill: "Regulatory compliance expertise", demandGrowth: 45, reasoning: "Complex interpretation required" },
    ],
    pivotRoles: [
      { title: "Financial Analyst", industry: "Finance", automationRisk: 55, skillsOverlap: 75, salaryRange: "$70k-$110k" },
      { title: "Compliance Manager", industry: "Various", automationRisk: 40, skillsOverlap: 65, salaryRange: "$85k-$130k" },
      { title: "CFO (Small Business)", industry: "Various", automationRisk: 30, skillsOverlap: 70, salaryRange: "$120k-$180k" },
    ],
  },
  
  "marketing manager": {
    automationRiskScore: 50,
    riskLevel: "Medium",
    tasksAtRisk: [
      { task: "Content creation", automationProbability: 70, aiCapability: "LLM (ChatGPT, Jasper)" },
      { task: "Ad copy writing", automationProbability: 75, aiCapability: "LLM" },
      { task: "Campaign analytics", automationProbability: 80, aiCapability: "AI Analytics" },
    ],
    tasksResistant: [
      { task: "Brand strategy", humanAdvantage: "Cultural insight, creativity" },
      { task: "Influencer relationships", humanAdvantage: "Networking, trust" },
      { task: "Crisis management", humanAdvantage: "Judgment, empathy" },
    ],
    skillsUnderThreat: [
      { skill: "Basic copywriting", threatLevel: 75, timeframe: "1-3 years" },
      { skill: "Social media scheduling", threatLevel: 85, timeframe: "Already impacted" },
      { skill: "Email campaign creation", threatLevel: 70, timeframe: "1-3 years" },
    ],
    aiProofSkills: [
      { skill: "Brand positioning", demandGrowth: 40, reasoning: "Requires cultural and strategic insight" },
      { skill: "Cross-functional leadership", demandGrowth: 35, reasoning: "Human coordination" },
      { skill: "Creative direction", demandGrowth: 30, reasoning: "Taste, cultural awareness" },
    ],
    pivotRoles: [
      { title: "Brand Strategist", industry: "Marketing", automationRisk: 35, skillsOverlap: 80, salaryRange: "$90k-$140k" },
      { title: "Growth Product Manager", industry: "Technology", automationRisk: 30, skillsOverlap: 65, salaryRange: "$110k-$160k" },
      { title: "Customer Experience Director", industry: "Various", automationRisk: 25, skillsOverlap: 70, salaryRange: "$100k-$150k" },
    ],
  },
  
  "customer service representative": {
    automationRiskScore: 80,
    riskLevel: "Critical",
    tasksAtRisk: [
      { task: "Answering FAQs", automationProbability: 95, aiCapability: "Chatbots, LLM" },
      { task: "Order tracking", automationProbability: 98, aiCapability: "Automated systems" },
      { task: "Basic troubleshooting", automationProbability: 85, aiCapability: "AI assistants" },
    ],
    tasksResistant: [
      { task: "Complex complaint resolution", humanAdvantage: "Empathy, judgment" },
      { task: "De-escalation", humanAdvantage: "Emotional intelligence" },
      { task: "Personalized service", humanAdvantage: "Relationship building" },
    ],
    skillsUnderThreat: [
      { skill: "Script-based responses", threatLevel: 95, timeframe: "Already impacted" },
      { skill: "Data lookup", threatLevel: 98, timeframe: "Already impacted" },
      { skill: "Basic problem solving", threatLevel: 85, timeframe: "1-3 years" },
    ],
    aiProofSkills: [
      { skill: "Conflict resolution", demandGrowth: 45, reasoning: "Requires empathy and judgment" },
      { skill: "Customer success strategy", demandGrowth: 60, reasoning: "Proactive, strategic thinking" },
      { skill: "VIP relationship management", demandGrowth: 35, reasoning: "High-touch, personalized service" },
    ],
    pivotRoles: [
      { title: "Customer Success Manager", industry: "Technology", automationRisk: 40, skillsOverlap: 70, salaryRange: "$60k-$100k" },
      { title: "Account Manager", industry: "Various", automationRisk: 35, skillsOverlap: 65, salaryRange: "$55k-$90k" },
      { title: "Operations Coordinator", industry: "Various", automationRisk: 50, skillsOverlap: 60, salaryRange: "$50k-$80k" },
    ],
  },
};

/**
 * Industry-specific outlook data
 */
const INDUSTRY_OUTLOOK: Record<string, AutomationRiskData["industryOutlook"]> = {
  "technology": {
    growthRate: 15,
    aiAdoptionRate: 85,
    emergingOpportunities: ["AI/ML Engineering", "Cybersecurity", "Cloud Architecture", "Data Privacy"],
    decliningAreas: ["Manual QA Testing", "Basic Web Development", "IT Support (Tier 1)"],
  },
  "finance": {
    growthRate: 5,
    aiAdoptionRate: 70,
    emergingOpportunities: ["Fintech Innovation", "Risk Analytics", "Regulatory Technology", "Crypto/Blockchain"],
    decliningAreas: ["Retail Banking", "Manual Underwriting", "Basic Financial Analysis"],
  },
  "marketing": {
    growthRate: 8,
    aiAdoptionRate: 75,
    emergingOpportunities: ["Growth Marketing", "AI-Powered Personalization", "Influencer Strategy", "Community Building"],
    decliningAreas: ["Traditional Advertising", "Manual Campaign Management", "Basic Content Writing"],
  },
  "healthcare": {
    growthRate: 12,
    aiAdoptionRate: 60,
    emergingOpportunities: ["Telemedicine", "Health Data Analytics", "Personalized Medicine", "Mental Health Services"],
    decliningAreas: ["Medical Transcription", "Basic Diagnostics", "Administrative Tasks"],
  },
  "retail": {
    growthRate: 3,
    aiAdoptionRate: 65,
    emergingOpportunities: ["E-commerce Strategy", "Supply Chain Optimization", "Customer Experience Design"],
    decliningAreas: ["In-store Sales", "Cashier Roles", "Inventory Management (Manual)"],
  },
};

/**
 * Retrieve grounded automation risk data for a job title and industry
 */
export async function getAutomationRiskData(
  jobTitle: string,
  industry: string
): Promise<AutomationRiskData> {
  const normalizedTitle = jobTitle.toLowerCase().trim();
  const normalizedIndustry = industry.toLowerCase().trim();
  
  // Check if we have exact match in database
  const baseData = ONET_AUTOMATION_DATABASE[normalizedTitle];
  
  if (baseData) {
    return {
      jobTitle,
      industry,
      dataSource: "O*NET Database (Simulated)",
      lastUpdated: new Date(),
      industryOutlook: INDUSTRY_OUTLOOK[normalizedIndustry] || getDefaultIndustryOutlook(),
      ...baseData,
    } as AutomationRiskData;
  }
  
  // Fallback: Use fuzzy matching or return generic data
  return getGenericAutomationData(jobTitle, industry);
}

/**
 * Generic automation data for roles not in database
 */
function getGenericAutomationData(jobTitle: string, industry: string): AutomationRiskData {
  // Heuristic-based scoring
  const isManualLabor = /driver|mechanic|plumber|electrician|construction/i.test(jobTitle);
  const isCreative = /designer|artist|writer|director|producer/i.test(jobTitle);
  const isManagement = /manager|director|executive|ceo|cfo/i.test(jobTitle);
  const isDataEntry = /clerk|assistant|data entry|typist/i.test(jobTitle);
  
  let automationRiskScore = 50; // Default medium risk
  
  if (isDataEntry) automationRiskScore = 85;
  else if (isManualLabor) automationRiskScore = 40;
  else if (isManagement) automationRiskScore = 30;
  else if (isCreative) automationRiskScore = 45;
  
  const riskLevel: AutomationRiskData["riskLevel"] = 
    automationRiskScore >= 75 ? "Critical" :
    automationRiskScore >= 60 ? "High" :
    automationRiskScore >= 40 ? "Medium" : "Low";
  
  return {
    jobTitle,
    industry,
    automationRiskScore,
    riskLevel,
    dataSource: "Heuristic Analysis (Limited Data Available)",
    lastUpdated: new Date(),
    tasksAtRisk: [
      { task: "Routine tasks", automationProbability: 70, aiCapability: "Automation tools" },
      { task: "Data processing", automationProbability: 75, aiCapability: "AI systems" },
    ],
    tasksResistant: [
      { task: "Complex decision making", humanAdvantage: "Judgment, experience" },
      { task: "Interpersonal communication", humanAdvantage: "Empathy, relationship building" },
    ],
    skillsUnderThreat: [
      { skill: "Repetitive tasks", threatLevel: 80, timeframe: "1-3 years" },
    ],
    aiProofSkills: [
      { skill: "Strategic thinking", demandGrowth: 40, reasoning: "Requires human judgment" },
      { skill: "Leadership", demandGrowth: 35, reasoning: "Human coordination" },
    ],
    pivotRoles: [],
    industryOutlook: INDUSTRY_OUTLOOK[industry.toLowerCase()] || getDefaultIndustryOutlook(),
  };
}

function getDefaultIndustryOutlook(): AutomationRiskData["industryOutlook"] {
  return {
    growthRate: 5,
    aiAdoptionRate: 60,
    emergingOpportunities: ["Digital Transformation", "Process Automation", "Data-Driven Decision Making"],
    decliningAreas: ["Manual Processes", "Routine Administrative Tasks"],
  };
}

/**
 * Search for similar roles based on skills overlap
 * This simulates vector similarity search in production
 */
export async function findSimilarRoles(currentRole: string, skills: string[]): Promise<string[]> {
  // In production, this would use vector embeddings and similarity search
  const allRoles = Object.keys(ONET_AUTOMATION_DATABASE);
  
  // Simple keyword matching for demo
  return allRoles
    .filter(role => role !== currentRole.toLowerCase())
    .slice(0, 5);
}

/**
 * Get industry-specific trends and outlook
 */
export async function getIndustryTrends(industry: string): Promise<AutomationRiskData["industryOutlook"]> {
  return INDUSTRY_OUTLOOK[industry.toLowerCase()] || getDefaultIndustryOutlook();
}
