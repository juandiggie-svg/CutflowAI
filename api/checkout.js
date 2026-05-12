import Stripe from "stripe";
import { readJsonBody } from "./_body.js";

function getOrigin(req) {
  const proto = req.headers["x-forwarded-proto"] || "https";
  const host = req.headers["x-forwarded-host"] || req.headers.host || "";
  if (req.headers.origin) return String(req.headers.origin).replace(/\/$/, "");
  if (host) return `${proto}://${host}`.replace(/\/$/, "");
  return "";
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) {
    return res.status(503).json({
      error:
        "STRIPE_SECRET_KEY is not set. Add it in Vercel → Environment Variables and create Stripe Prices.",
    });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return res.status(400).json({ error: "Invalid JSON body" });
  }

  const planKey = String(body.planKey || "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");
  if (!planKey) {
    return res.status(400).json({ error: "planKey is required (starter, growth, scale)" });
  }

  const envName = `STRIPE_PRICE_${planKey.toUpperCase()}`;
  const priceId = process.env[envName];
  if (!priceId) {
    return res.status(400).json({
      error: `Missing env ${envName}. Create recurring Prices in Stripe Dashboard and paste their price_… IDs.`,
    });
  }

  const origin = getOrigin(req);
  if (!origin) {
    return res.status(400).json({ error: "Could not determine request origin for redirect URLs" });
  }

  const stripe = new Stripe(secret);

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${origin}/?checkout=success`,
      cancel_url: `${origin}/?view=pricing&checkout=canceled`,
      allow_promotion_codes: true,
    });
    return res.status(200).json({ url: session.url });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Stripe error";
    return res.status(502).json({ error: msg });
  }
}
