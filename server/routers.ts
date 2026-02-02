import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import * as db from "./db";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
  }
  return next({ ctx });
});

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // ============= PROMPT REGISTRY =============
  prompts: router({
    list: adminProcedure.query(async () => {
      return db.getAllPrompts();
    }),

    getByPass: adminProcedure
      .input(z.object({ passNumber: z.number().min(1).max(7) }))
      .query(async ({ input }) => {
        return db.getPromptsByPass(input.passNumber);
      }),

    getProduction: protectedProcedure.query(async () => {
      return db.getProductionPrompts();
    }),

    create: adminProcedure
      .input(z.object({
        passNumber: z.number().min(1).max(7),
        passName: z.string(),
        systemPrompt: z.string(),
        userPromptTemplate: z.string(),
        description: z.string().optional(),
        version: z.number().default(1),
      }))
      .mutation(async ({ input, ctx }) => {
        return db.createPrompt({
          ...input,
          createdBy: ctx.user.id,
          status: "draft",
        });
      }),

    updateStatus: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["draft", "staging", "production"]),
      }))
      .mutation(async ({ input }) => {
        await db.updatePromptStatus(input.id, input.status);
        return { success: true };
      }),

    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const prompt = await db.getPromptById(input.id);
        if (!prompt) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Prompt not found' });
        }
        return prompt;
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        systemPrompt: z.string(),
        userPromptTemplate: z.string(),
        description: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.updatePrompt(input.id, {
          systemPrompt: input.systemPrompt,
          userPromptTemplate: input.userPromptTemplate,
          description: input.description,
        });
        return { success: true };
      }),
  }),

  // ============= RESUME MANAGEMENT =============
  resumes: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getResumesByUserId(ctx.user.id);
    }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input, ctx }) => {
        const resume = await db.getResumeById(input.id);
        if (!resume || resume.userId !== ctx.user.id) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Resume not found' });
        }
        return resume;
      }),

    create: protectedProcedure
      .input(z.object({
        filename: z.string(),
        fileUrl: z.string(),
        fileKey: z.string(),
        mimeType: z.string(),
        fileSize: z.number(),
        extractedText: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const resume = await db.createResume({
          ...input,
          userId: ctx.user.id,
        });

        // Automatically create and start analysis
        const analysis = await db.createAnalysis({
          userId: ctx.user.id,
          resumeId: resume.id,
          isPremium: false,
          paymentId: null,
          status: "processing",
          currentPass: 0,
        });

        await db.createCisState({
          analysisId: analysis.id,
        });

        // Trigger processing engine asynchronously (don't await)
        const { executeAnalysis } = await import('./processingEngine');
        executeAnalysis(analysis.id).catch((error: any) => {
          console.error(`[Analysis ${analysis.id}] Processing failed:`, error);
        });

        return { resume, analysis };
      }),
  }),

  // ============= ANALYSIS MANAGEMENT =============
  analyses: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getAnalysesByUserId(ctx.user.id);
    }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input, ctx }) => {
        const analysis = await db.getAnalysisById(input.id);
        if (!analysis || analysis.userId !== ctx.user.id) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Analysis not found' });
        }
        
        const cisState = await db.getCisStateByAnalysisId(analysis.id);
        const resume = await db.getResumeById(analysis.resumeId);
        
        return {
          analysis,
          cisState,
          resume,
        };
      }),

    create: protectedProcedure
      .input(z.object({
        resumeId: z.number(),
        isPremium: z.boolean().default(false),
        paymentId: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const resume = await db.getResumeById(input.resumeId);
        if (!resume || resume.userId !== ctx.user.id) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Resume not found' });
        }

        const analysis = await db.createAnalysis({
          userId: ctx.user.id,
          resumeId: input.resumeId,
          isPremium: input.isPremium,
          paymentId: input.paymentId,
          status: "pending",
          currentPass: 0,
        });

        await db.createCisState({
          analysisId: analysis.id,
        });

        return analysis;
      }),

    stats: adminProcedure.query(async () => {
      return {
        total: 0,
        completed: 0,
        pending: 0,
        failed: 0,
      };
    }),

    generatePDF: protectedProcedure
      .input(z.object({ analysisId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const analysis = await db.getAnalysisById(input.analysisId);
        if (!analysis || analysis.userId !== ctx.user.id) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Analysis not found' });
        }

        const resume = await db.getResumeById(analysis.resumeId);
        if (!resume) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Resume not found' });
        }

        const cisState = await db.getCisStateByAnalysisId(input.analysisId);
        const cisStates = cisState ? [cisState] : [];
        
        const { generateAnalysisReportPDF } = await import('./pdfGenerator');
        const pdfBytes = await generateAnalysisReportPDF({
          analysis,
          userName: ctx.user.name || ctx.user.email || 'User',
          resumeFileName: resume.filename,
          cisStates: cisStates.map((state: any) => ({
            passNumber: state.passNumber,
            passName: state.passName,
            output: state.output || '',
            metadata: state.metadata || {},
          })),
        });

        // Convert Uint8Array to base64 for transmission
        const base64 = Buffer.from(pdfBytes).toString('base64');
        return { pdfBase64: base64 };
      }),
  }),

  // ============= XANO INTEGRATION =============
  xano: router({
    list: adminProcedure.query(async () => {
      return db.getAllXanoConfigs();
    }),

    getActive: adminProcedure.query(async () => {
      return db.getActiveXanoConfig();
    }),

    create: adminProcedure
      .input(z.object({
        name: z.string(),
        apiBaseUrl: z.string().url(),
        apiKey: z.string(),
        isActive: z.boolean().default(true),
      }))
      .mutation(async ({ input }) => {
        return db.createXanoConfig(input);
      }),
  }),

  // ============= STRIPE PAYMENT =============
  payment: router({
    createCheckoutSession: protectedProcedure
      .input(z.object({
        analysisId: z.number(),
        priceId: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        const { createCheckoutSession } = await import("./stripeWebhook");
        const origin = ctx.req.headers.origin || "http://localhost:3000";
        
        const checkoutUrl = await createCheckoutSession(
          ctx.user.id,
          input.analysisId,
          input.priceId,
          `${origin}/analysis/${input.analysisId}?payment=success`,
          `${origin}/analysis/${input.analysisId}?payment=cancelled`
        );
        
        return { checkoutUrl };
      }),
  }),
});

export type AppRouter = typeof appRouter;
