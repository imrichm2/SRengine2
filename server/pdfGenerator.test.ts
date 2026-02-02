import { describe, expect, it } from "vitest";
import { generateAnalysisReportPDF } from "./pdfGenerator";

describe("PDF Report Generation", () => {
  it("generates a valid PDF with complete analysis data", async () => {
    const mockData = {
      analysis: {
        id: 1,
        userId: 1,
        resumeId: 1,
        status: "completed" as const,
        currentPass: 7,
        overallScore: 75,
        isPremium: false,
        paymentId: null,
        startedAt: new Date("2026-02-01"),
        completedAt: new Date("2026-02-01"),
        errorMessage: null,
      },
      userName: "John Doe",
      resumeFileName: "john-doe-resume.pdf",
      cisStates: [
        {
          passNumber: 1,
          passName: "Skills Extraction",
          output: "## Technical Skills\n\nThe candidate demonstrates strong proficiency in modern web development technologies including React, TypeScript, and Node.js.\n\n## Behavioral Traits\n\nShows high adaptive capacity through career transitions and continuous learning patterns.",
          metadata: { skillsCount: 15 },
        },
        {
          passNumber: 2,
          passName: "Experience Analysis",
          output: "## Career Trajectory\n\nProgression from junior developer to senior engineer over 5 years shows consistent growth and increasing responsibility.\n\n## Task Composition\n\nPrimarily focused on full-stack development with emphasis on user-facing features and API design.",
          metadata: { yearsExperience: 5 },
        },
        {
          passNumber: 3,
          passName: "AI-Readiness Assessment",
          output: "## AI-Readiness Score: 75/100\n\nYour current skill set positions you well for the AI-augmented workplace. Strong foundation in programming and problem-solving provides resilience against automation.\n\n## Value Shifts\n\nWhile routine coding tasks may be automated, your experience in system design and architectural decisions remains highly valuable.",
          metadata: { aiReadinessScore: 75 },
        },
        {
          passNumber: 4,
          passName: "Gap Analysis",
          output: "## Skills Gaps\n\nConsider developing expertise in machine learning fundamentals and AI tool integration to enhance your AI-readiness.\n\n## Career Pivot Opportunities\n\nYour current skills align well with roles in AI product management, developer relations, or technical architecture.",
          metadata: { gapsIdentified: 3 },
        },
        {
          passNumber: 5,
          passName: "Industry Trends",
          output: "## Emerging Opportunities\n\nThe software development industry is rapidly integrating AI assistants. Developers who can effectively leverage these tools will have significant advantages.\n\n## Positioning\n\nYour full-stack experience positions you well to bridge traditional development and AI-augmented workflows.",
          metadata: {},
        },
        {
          passNumber: 6,
          passName: "Career Recommendations",
          output: "## Short-term Actions (0-6 months)\n\n1. Complete an online course on prompt engineering and AI tool integration\n2. Build a side project using AI APIs to demonstrate practical experience\n3. Contribute to open-source projects involving AI/ML components\n\n## Long-term Strategy (6-24 months)\n\nPosition yourself as an expert in AI-augmented development by speaking at conferences and writing technical content.",
          metadata: { recommendationsCount: 5 },
        },
        {
          passNumber: 7,
          passName: "Final Synthesis",
          output: "## Executive Summary\n\nYou have a strong foundation for thriving in the AI age. Your technical skills, combined with demonstrated learning capacity, position you well for continued career growth.\n\n## Key Insights\n\n- AI-Readiness Score of 75/100 indicates good preparation\n- Focus on AI tool integration and prompt engineering\n- Consider pivot opportunities in technical leadership\n\n## Confidence Level: High\n\nThis analysis is based on comprehensive evaluation of your skills, experience, and market trends.",
          metadata: { confidenceLevel: "high" },
        },
      ],
    };

    const pdfBytes = await generateAnalysisReportPDF(mockData);

    // Verify PDF was generated
    expect(pdfBytes).toBeInstanceOf(Uint8Array);
    expect(pdfBytes.length).toBeGreaterThan(1000); // PDF should be substantial

    // Verify PDF header (starts with %PDF-)
    const header = String.fromCharCode(...pdfBytes.slice(0, 5));
    expect(header).toBe("%PDF-");
  });

  it("handles minimal analysis data gracefully", async () => {
    const minimalData = {
      analysis: {
        id: 1,
        userId: 1,
        resumeId: 1,
        status: "completed" as const,
        currentPass: 7,
        overallScore: null,
        isPremium: false,
        paymentId: null,
        startedAt: new Date(),
        completedAt: new Date(),
        errorMessage: null,
      },
      userName: "Test User",
      resumeFileName: "test-resume.pdf",
      cisStates: [],
    };

    const pdfBytes = await generateAnalysisReportPDF(minimalData);

    expect(pdfBytes).toBeInstanceOf(Uint8Array);
    expect(pdfBytes.length).toBeGreaterThan(500); // Should still generate basic PDF
  });
});
