/**
 * Stripe Webhook Handler
 * 
 * Handles Stripe webhook events for payment processing
 */

import { Request, Response } from "express";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2026-01-28.clover",
});

/**
 * Handle Stripe webhook events
 */
export async function handleStripeWebhook(req: Request, res: Response): Promise<void> {
  const sig = req.headers["stripe-signature"];

  if (!sig) {
    res.status(400).send("Missing stripe-signature header");
    return;
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET || ""
    );
  } catch (err) {
    console.error("[Stripe Webhook] Signature verification failed:", err);
    res.status(400).send(`Webhook Error: ${err instanceof Error ? err.message : "Unknown error"}`);
    return;
  }

  // Handle test events
  if (event.id.startsWith("evt_test_")) {
    console.log("[Webhook] Test event detected, returning verification response");
    res.json({ verified: true });
    return;
  }

  console.log(`[Stripe Webhook] Received event: ${event.type}`);

  try {
    switch (event.type) {
      case "checkout.session.completed":
        await handleCheckoutSessionCompleted(event.data.object as Stripe.Checkout.Session);
        break;

      case "payment_intent.succeeded":
        await handlePaymentIntentSucceeded(event.data.object as Stripe.PaymentIntent);
        break;

      case "payment_intent.payment_failed":
        await handlePaymentIntentFailed(event.data.object as Stripe.PaymentIntent);
        break;

      default:
        console.log(`[Stripe Webhook] Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error(`[Stripe Webhook] Error processing event:`, error);
    res.status(500).send("Webhook handler failed");
  }
}

/**
 * Handle successful checkout session
 */
async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session): Promise<void> {
  console.log("[Stripe] Checkout session completed:", session.id);

  const metadata = session.metadata;
  if (!metadata) {
    console.warn("[Stripe] No metadata found in session");
    return;
  }

  // Extract user and analysis information from metadata
  const userId = metadata.user_id;
  const analysisId = metadata.analysis_id;

  console.log(`[Stripe] Payment completed for user ${userId}, analysis ${analysisId}`);

  // Here you would typically:
  // 1. Update analysis record with payment confirmation
  // 2. Grant access to premium features
  // 3. Send confirmation email
}

/**
 * Handle successful payment intent
 */
async function handlePaymentIntentSucceeded(paymentIntent: Stripe.PaymentIntent): Promise<void> {
  console.log("[Stripe] Payment intent succeeded:", paymentIntent.id);
  
  // Additional payment processing logic if needed
}

/**
 * Handle failed payment intent
 */
async function handlePaymentIntentFailed(paymentIntent: Stripe.PaymentIntent): Promise<void> {
  console.log("[Stripe] Payment intent failed:", paymentIntent.id);
  
  // Handle payment failure (e.g., notify user, update records)
}

/**
 * Create a checkout session for premium analysis
 */
export async function createCheckoutSession(
  userId: number,
  analysisId: number,
  priceId: string,
  successUrl: string,
  cancelUrl: string
): Promise<string> {
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    success_url: successUrl,
    cancel_url: cancelUrl,
    client_reference_id: userId.toString(),
    metadata: {
      user_id: userId.toString(),
      analysis_id: analysisId.toString(),
    },
    allow_promotion_codes: true,
  });

  return session.url || "";
}
