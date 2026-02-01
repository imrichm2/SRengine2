# RAG Architecture Implementation

## Overview

This document describes the Retrieval-Augmented Generation (RAG) architecture implemented in the Resume AI Analyzer to prevent AI hallucinations and ensure analysis is grounded in real labor market data.

## Problem Statement

Without RAG, the AI analysis faces two critical risks:

1. **Hallucination**: The LLM may invent fake automation statistics, job market trends, or salary data that don't exist in its training data
2. **Outdated Information**: Even if the LLM has relevant data, it may be outdated or not reflect current market conditions

## Solution: RAG Architecture

### Architecture Components

```
┌─────────────────┐
│  User Resume    │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────────┐
│  Processing Engine (7-Pass)         │
│  ┌───────────────────────────────┐  │
│  │ Pass 1: Skills Extraction     │  │
│  └───────────────────────────────┘  │
│  ┌───────────────────────────────┐  │
│  │ Pass 2: Experience Analysis   │◄─┼─── Labor Data Service
│  │ + RAG: Automation Risk Data   │  │     (O*NET, BLS)
│  └───────────────────────────────┘  │
│  ┌───────────────────────────────┐  │
│  │ Pass 3: AI-Readiness Score    │◄─┼─── Industry Trends
│  │ + RAG: Skills Threat Data     │  │     (WEF, Lighthouse)
│  └───────────────────────────────┘  │
│  ┌───────────────────────────────┐  │
│  │ Pass 4: Gap Analysis          │◄─┼─── Pivot Roles Data
│  │ + RAG: Career Pivot Options   │  │
│  └───────────────────────────────┘  │
│  ┌───────────────────────────────┐  │
│  │ Pass 5: Industry Trends       │◄─┼─── Market Outlook
│  │ + RAG: Growth & Decline Data  │  │
│  └───────────────────────────────┘  │
│  ┌───────────────────────────────┐  │
│  │ Pass 6: Recommendations       │  │
│  └───────────────────────────────┘  │
│  ┌───────────────────────────────┐  │
│  │ Pass 7: Final Synthesis       │  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
         │
         ▼
┌─────────────────┐
│  Analysis       │
│  Results        │
└─────────────────┘
```

## Implementation Details

### 1. Labor Data Service (`server/laborDataService.ts`)

This service provides grounded labor market data from authoritative sources:

**Data Sources (Simulated in MVP, Real in Production):**
- **O*NET Database**: Occupation-specific automation probabilities
- **Bureau of Labor Statistics (BLS)**: Employment trends and projections
- **World Economic Forum**: Future of Jobs reports
- **Proprietary "Lighthouse Data"**: Custom automation risk assessments

**Key Functions:**

```typescript
getAutomationRiskData(jobTitle: string, industry: string): AutomationRiskData
```
Returns comprehensive automation risk data including:
- Automation risk score (0-100%)
- Tasks at risk vs. resistant to automation
- Skills under threat vs. AI-proof skills
- Career pivot options with lower risk
- Industry outlook and trends

### 2. RAG Integration in Processing Engine

**Modified Flow:**

1. **Pass 1** (Skills Extraction): No RAG needed - pure extraction from resume
2. **Pass 2** (Experience Analysis): 
   - RAG retrieves automation data for current role
   - Injects task-level automation probabilities
3. **Pass 3** (AI-Readiness Assessment):
   - RAG provides skills threat levels and AI-proof skills
   - Grounds the 0-100 readiness score in real data
4. **Pass 4** (Gap Analysis):
   - RAG provides career pivot options with actual salary ranges
   - Shows skills overlap percentages
5. **Pass 5** (Industry Trends):
   - RAG injects industry growth rates and AI adoption rates
   - Lists emerging opportunities and declining areas
6. **Pass 6-7**: Use accumulated grounded data from previous passes

**Code Example:**

```typescript
// Before RAG (Hallucination Risk)
const prompt = `Analyze automation risk for ${jobTitle}`;

// After RAG (Grounded)
const automationData = await getAutomationRiskData(jobTitle, industry);
const prompt = `
Analyze automation risk for ${jobTitle}.

GROUNDED DATA (Source: O*NET Database):
Automation Risk Score: ${automationData.automationRiskScore}%
Tasks at Risk: ${automationData.tasksAtRisk}
AI-Proof Skills: ${automationData.aiProofSkills}

Use ONLY this data. Do not invent statistics.
`;
```

### 3. Data Grounding Format

Each pass receives grounded data in a structured format:

**Example for Pass 3 (AI-Readiness):**

```markdown
## GROUNDED AI AUTOMATION RISK DATA (Source: O*NET Database)

**Automation Risk Score:** 65% (High)
**Industry AI Adoption Rate:** 75%

**Skills Under Threat (Next 1-5 Years):**
- Excel pivot tables: 90% threat level (Already impacted)
- SQL query writing: 75% threat level (1-3 years)
- Dashboard creation: 70% threat level (1-3 years)

**AI-Proof Skills (Growing Demand):**
- Causal inference: +55% demand growth (Requires deep statistical thinking)
- Business strategy translation: +40% demand growth (Requires organizational context)

**Calculate the AI-Readiness Score (0-100) based on:**
1. Proportion of AI-proof skills possessed
2. Current role's automation risk (65%)
3. Industry AI adoption rate (75%)
```

## Benefits

### 1. Prevents Hallucinations
- AI cannot invent fake statistics
- All risk scores are grounded in authoritative data
- Salary ranges come from real market data

### 2. Ensures Accuracy
- Data is regularly updated from external sources
- Industry trends reflect current market conditions
- Career pivot suggestions are based on actual job market data

### 3. Builds Trust
- Users see data sources (e.g., "Source: O*NET Database")
- Transparency about data freshness (last updated date)
- Consistent, reproducible results

### 4. Improves Quality
- AI focuses on interpretation, not fact generation
- Reduces need for fact-checking
- More actionable recommendations

## Production Deployment Considerations

### Data Sources Integration

**O*NET API Integration:**
```typescript
// Production implementation
async function getAutomationRiskData(jobTitle: string) {
  const response = await fetch(
    `https://services.onetcenter.org/ws/online/occupations/${onetCode}/summary`,
    { headers: { 'Authorization': `Basic ${ONET_API_KEY}` } }
  );
  return response.json();
}
```

**Vector Database for Similarity Search:**
- Use vector embeddings to match user's role to closest O*NET occupation
- Store embeddings in a vector database (e.g., Pinecone, Weaviate)
- Retrieve top-k similar roles for comprehensive analysis

### Caching Strategy

**Cache grounded data by job title + industry:**
```typescript
const cacheKey = `automation:${jobTitle}:${industry}`;
const cached = await redis.get(cacheKey);
if (cached) return JSON.parse(cached);

const data = await fetchFromONET(jobTitle);
await redis.setex(cacheKey, 86400, JSON.stringify(data)); // 24hr cache
return data;
```

### Data Freshness

**Update Schedule:**
- O*NET data: Monthly refresh
- BLS projections: Quarterly refresh
- Industry trends: Weekly refresh from news/reports

**Stale Data Handling:**
```typescript
if (data.lastUpdated < Date.now() - 30 * 24 * 60 * 60 * 1000) {
  console.warn('Data is over 30 days old, triggering refresh');
  triggerBackgroundRefresh(jobTitle);
}
```

## Testing RAG Implementation

### Unit Tests

```typescript
describe('RAG Integration', () => {
  it('should retrieve grounded data for known roles', async () => {
    const data = await getAutomationRiskData('Software Engineer', 'Technology');
    expect(data.automationRiskScore).toBeGreaterThan(0);
    expect(data.dataSource).toContain('O*NET');
  });

  it('should handle unknown roles gracefully', async () => {
    const data = await getAutomationRiskData('Unicorn Wrangler', 'Fantasy');
    expect(data.dataSource).toContain('Heuristic');
  });
});
```

### Integration Tests

```typescript
describe('Processing Engine with RAG', () => {
  it('should inject grounded data into Pass 3', async () => {
    const analysisId = await createTestAnalysis();
    await executeAnalysis(analysisId);
    
    const cisState = await getCisState(analysisId);
    const pass3Data = JSON.parse(cisState.pass3Data);
    
    // Verify AI-Readiness score is grounded
    expect(pass3Data.aiReadinessScore).toBeDefined();
    expect(pass3Data.dataSource).toBeDefined();
  });
});
```

## Monitoring & Observability

### Key Metrics

1. **RAG Hit Rate**: % of analyses that successfully retrieve grounded data
2. **Data Freshness**: Average age of grounded data used
3. **Fallback Rate**: % of analyses using heuristic data (no exact match)
4. **API Latency**: Time to retrieve external data

### Logging

```typescript
console.log(`[RAG] Retrieved data for ${jobTitle}:`, {
  source: data.dataSource,
  riskScore: data.automationRiskScore,
  lastUpdated: data.lastUpdated,
  cacheHit: cached !== null,
});
```

## Future Enhancements

1. **Real-time Data Integration**: Connect to live job boards for salary data
2. **Machine Learning**: Train models on historical analysis outcomes
3. **User Feedback Loop**: Improve data quality based on user ratings
4. **Multi-source Fusion**: Combine data from multiple sources for higher confidence
5. **Personalized Weighting**: Adjust risk scores based on user's specific context

## References

- [O*NET Database](https://www.onetonline.org/)
- [Bureau of Labor Statistics](https://www.bls.gov/)
- [World Economic Forum - Future of Jobs Report](https://www.weforum.org/reports/the-future-of-jobs-report-2023)
- [RAG Architecture Best Practices](https://arxiv.org/abs/2005.11401)
