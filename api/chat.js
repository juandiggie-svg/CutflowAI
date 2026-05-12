import { readJsonBody } from "./_body.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "ANTHROPIC_API_KEY is not set. Add it in Vercel → Project → Environment Variables.",
    });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return res.status(400).json({ error: "Invalid JSON body" });
  }

  const { system, messages, maxTokens = 1000 } = body;
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "messages (non-empty array) is required" });
  }

  const model = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-20250514";

  const upstream = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: Math.min(Math.max(Number(maxTokens) || 1000, 1), 8192),
      ...(system ? { system } : {}),
      messages,
    }),
  });

  const raw = await upstream.text();
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return res.status(502).json({ error: "Anthropic returned non-JSON", detail: raw.slice(0, 200) });
  }

  if (!upstream.ok) {
    return res.status(upstream.status).json({
      error: data.error?.message || data.message || `Anthropic error (${upstream.status})`,
    });
  }

  const text = data.content?.[0]?.text ?? "";
  return res.status(200).json({ text });
}
