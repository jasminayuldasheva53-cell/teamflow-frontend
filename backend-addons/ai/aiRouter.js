import express, { Router } from "express";

/**
 * FlowAI: jamoa a'zosi sifatida ishlaydigan AI.
 * Ulash (server.js yoki app.js ichida, mavjud auth middleware bilan):
 *   import { createAiRouter } from "../backend-addons/ai/aiRouter.js";
 *   app.use("/api/ai", createAiRouter({ requireAuth: authenticate }));
 * .env: ANTHROPIC_API_KEY=...   AI_MODEL=claude-sonnet-5-5   AI_MAX_TOKENS=8000
 */
const LIMIT = { perMinute: 10, maxMessages: 20, maxChars: 8000 };
const LANGS = { uz: "Uzbek", ru: "Russian", en: "English" };

const systemPrompt = (lang) => `You are FlowAI, an AI teammate inside the FlowTeam workspace. Team members assign you work.
Reply in ${LANGS[lang] || "the user's language"}. Be concise and practical.
When asked to build a web page, UI, component, game or small tool, give a one-sentence summary, then ONE complete self-contained HTML file (inline CSS and JS; the only allowed external scripts come from cdnjs.cloudflare.com) inside a single \`\`\`html code fence.
When changing earlier code, return the full updated file, not a diff.
Never include secrets or API keys. Do not claim you have executed or tested code.`;

const hits = new Map();
const limited = (id) => {
  const now = Date.now();
  const arr = (hits.get(id) || []).filter((t) => now - t < 60_000);
  arr.push(now);
  hits.set(id, arr);
  return arr.length > LIMIT.perMinute;
};

function validate(body) {
  const { messages } = body || {};
  if (!Array.isArray(messages) || !messages.length) return "messages bo'sh";
  if (messages.length > LIMIT.maxMessages) return `Xabarlar soni ${LIMIT.maxMessages} dan oshmasligi kerak`;
  if (messages[0].role !== "user") return "Birinchi xabar user bo'lishi kerak";
  for (const m of messages) {
    if (!["user", "assistant"].includes(m?.role) || typeof m.content !== "string" || !m.content.trim()) return "Xabar formati noto'g'ri";
    if (m.content.length > LIMIT.maxChars * 4) return "Xabar juda uzun";
  }
  if (messages.at(-1).role !== "user") return "Oxirgi xabar user bo'lishi kerak";
  return null;
}

export function createAiRouter({ requireAuth }) {
  if (typeof requireAuth !== "function") throw new Error("createAiRouter: requireAuth middleware kerak");
  const router = Router();
  router.use(express.json({ limit: "200kb" }));

  router.post("/chat", requireAuth, async (req, res) => {
    const key = process.env.ANTHROPIC_API_KEY;
    if (!key) return res.status(503).json({ message: "AI sozlanmagan: serverda ANTHROPIC_API_KEY yo'q" });
    if (limited(req.user?.id || req.ip)) return res.status(429).json({ message: "Juda ko'p so'rov. Bir daqiqadan keyin urinib ko'ring" });

    const bad = validate(req.body);
    if (bad) return res.status(400).json({ message: bad });

    try {
      const upstream = await fetch(process.env.ANTHROPIC_API_URL || "https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
        body: JSON.stringify({
          model: process.env.AI_MODEL || "claude-sonnet-5-5",
          max_tokens: Number(process.env.AI_MAX_TOKENS) || 8000,
          system: systemPrompt(req.body.lang),
          messages: req.body.messages.map(({ role, content }) => ({ role, content }))
        }),
        signal: AbortSignal.timeout(110_000)
      });
      const data = await upstream.json().catch(() => ({}));
      if (!upstream.ok) {
        console.error("[ai] upstream", upstream.status, data?.error?.type);
        return res.status(502).json({ message: "AI xizmati xatolik qaytardi. Keyinroq urinib ko'ring" });
      }
      const reply = (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join("\n");
      res.json({ reply, truncated: data.stop_reason === "max_tokens" });
    } catch (e) {
      console.error("[ai]", e.name);
      res.status(e.name === "TimeoutError" ? 504 : 502).json({ message: "AI javob bermadi. Keyinroq urinib ko'ring" });
    }
  });

  return router;
}
