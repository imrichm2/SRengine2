/**
 * Stripe Product and Price Configuration
 * Define all products and prices here for centralized management
 */

export const PRODUCTS = {
  PREMIUM_ANALYSIS: {
    name: "Premium Resume Analysis",
    description: "Comprehensive 7-pass AI analysis with detailed career recommendations and AI-readiness assessment",
    priceId: process.env.NODE_ENV === "production" 
      ? "price_premium_prod" // Replace with actual production price ID
      : "price_premium_test", // Replace with actual test price ID
    amount: 2999, // $29.99 in cents
    currency: "usd",
  },
  BASIC_ANALYSIS: {
    name: "Basic Resume Analysis",
    description: "Essential resume analysis with skills extraction and basic recommendations",
    priceId: process.env.NODE_ENV === "production"
      ? "price_basic_prod"
      : "price_basic_test",
    amount: 999, // $9.99 in cents
    currency: "usd",
  },
} as const;

export type ProductType = keyof typeof PRODUCTS;
