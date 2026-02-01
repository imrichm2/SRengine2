import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@example.com",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return { ctx };
}

function createUserContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 2,
    openId: "regular-user",
    email: "user@example.com",
    name: "Regular User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return { ctx };
}

describe("Prompt Registry", () => {
  it("should allow admin to list prompts", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const prompts = await caller.prompts.list();
    expect(Array.isArray(prompts)).toBe(true);
  });

  it("should prevent non-admin from listing prompts", async () => {
    const { ctx } = createUserContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.prompts.list()).rejects.toThrow("Admin access required");
  });

  it("should allow admin to get production prompts", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const prompts = await caller.prompts.getProduction();
    expect(Array.isArray(prompts)).toBe(true);
  });

  it("should allow regular user to get production prompts", async () => {
    const { ctx } = createUserContext();
    const caller = appRouter.createCaller(ctx);

    const prompts = await caller.prompts.getProduction();
    expect(Array.isArray(prompts)).toBe(true);
  });
});

describe("Resume Management", () => {
  it("should allow authenticated user to list their resumes", async () => {
    const { ctx } = createUserContext();
    const caller = appRouter.createCaller(ctx);

    const resumes = await caller.resumes.list();
    expect(Array.isArray(resumes)).toBe(true);
  });

  it("should allow authenticated user to create resume", async () => {
    const { ctx } = createUserContext();
    const caller = appRouter.createCaller(ctx);

    const resume = await caller.resumes.create({
      filename: "test-resume.pdf",
      fileUrl: "https://storage.example.com/test.pdf",
      fileKey: "resumes/2/test.pdf",
      mimeType: "application/pdf",
      fileSize: 1024,
    });

    expect(resume).toBeDefined();
    expect(resume.filename).toBe("test-resume.pdf");
    expect(resume.userId).toBe(2);
  });
});

describe("Analysis Management", () => {
  it("should allow authenticated user to list their analyses", async () => {
    const { ctx } = createUserContext();
    const caller = appRouter.createCaller(ctx);

    const analyses = await caller.analyses.list();
    expect(Array.isArray(analyses)).toBe(true);
  });
});
