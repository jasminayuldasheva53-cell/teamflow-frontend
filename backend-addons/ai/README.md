# FlowAI backend moduli
1. `npm i express` (sizda bor). Node 18+ (global fetch).
2. `.env` ga qo'shing: `ANTHROPIC_API_KEY=...` (faqat serverda!), ixtiyoriy `AI_MODEL`, `AI_MAX_TOKENS`.
3. `app.use("/api/ai", createAiRouter({ requireAuth: <sizning auth middleware> }))`
Endpoint: `POST /api/ai/chat` { messages:[{role,content}], lang:"uz|ru|en" } -> { reply, truncated }
Himoya: JWT talab qilinadi, foydalanuvchiga daqiqasiga 10 so'rov, xabar soni va uzunligi cheklangan.
