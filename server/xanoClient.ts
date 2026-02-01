/**
 * Xano Client
 * 
 * Helper for integrating with Xano external database API
 */

import axios, { AxiosInstance } from "axios";
import * as db from "./db";

let xanoClient: AxiosInstance | null = null;

/**
 * Initialize Xano client with active configuration
 */
export async function initializeXanoClient(): Promise<AxiosInstance | null> {
  const config = await db.getActiveXanoConfig();
  
  if (!config) {
    console.warn("[Xano] No active configuration found");
    return null;
  }

  xanoClient = axios.create({
    baseURL: config.apiBaseUrl,
    headers: {
      "Authorization": `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    timeout: 30000,
  });

  console.log("[Xano] Client initialized with base URL:", config.apiBaseUrl);
  return xanoClient;
}

/**
 * Get the Xano client instance
 */
export async function getXanoClient(): Promise<AxiosInstance | null> {
  if (!xanoClient) {
    return await initializeXanoClient();
  }
  return xanoClient;
}

/**
 * Test Xano connection
 */
export async function testXanoConnection(): Promise<boolean> {
  try {
    const client = await getXanoClient();
    if (!client) {
      return false;
    }

    // Attempt a simple request to verify connection
    // This endpoint should be configured in Xano
    await client.get("/health");
    return true;
  } catch (error) {
    console.error("[Xano] Connection test failed:", error);
    return false;
  }
}

/**
 * Store analysis result in Xano
 */
export async function storeAnalysisInXano(
  analysisId: number,
  userId: number,
  data: any
): Promise<void> {
  try {
    const client = await getXanoClient();
    if (!client) {
      console.warn("[Xano] Client not available, skipping storage");
      return;
    }

    await client.post("/analyses", {
      analysisId,
      userId,
      data,
      timestamp: new Date().toISOString(),
    });

    console.log(`[Xano] Stored analysis ${analysisId} successfully`);
  } catch (error) {
    console.error(`[Xano] Failed to store analysis ${analysisId}:`, error);
    // Don't throw - Xano storage is optional
  }
}

/**
 * Retrieve data from Xano
 */
export async function retrieveFromXano(
  endpoint: string,
  params?: Record<string, any>
): Promise<any> {
  const client = await getXanoClient();
  if (!client) {
    throw new Error("Xano client not available");
  }

  const response = await client.get(endpoint, { params });
  return response.data;
}

/**
 * Post data to Xano
 */
export async function postToXano(
  endpoint: string,
  data: any
): Promise<any> {
  const client = await getXanoClient();
  if (!client) {
    throw new Error("Xano client not available");
  }

  const response = await client.post(endpoint, data);
  return response.data;
}
