import { Router, type Request, type Response } from "express";
import { query, run } from "../db/index.js";

const router = Router();
const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";

interface AiSettings {
  id: number;
  api_key: string;
  model: string;
}

async function getSettings(): Promise<AiSettings | null> {
  const rows = await query<AiSettings>("SELECT id, api_key, model FROM ai_settings LIMIT 1");
  return rows[0] || null;
}

function maskKey(key: string): string {
  if (key.length <= 8) return "••••••••";
  return key.substring(0, 6) + "••••" + key.substring(key.length - 4);
}

router.get("/ai/settings", async (_req: Request, res: Response) => {
  try {
    const settings = await getSettings();
    res.json({
      hasKey: !!settings?.api_key,
      maskedKey: settings?.api_key ? maskKey(settings.api_key) : "",
      model: settings?.model || "meta-llama/llama-3.3-70b-instruct:free",
    });
  } catch {
    res.json({ hasKey: false, maskedKey: "", model: "meta-llama/llama-3.3-70b-instruct:free" });
  }
});

router.post("/ai/settings", async (req: Request, res: Response) => {
  try {
    const { apiKey, model } = req.body as { apiKey: string; model: string };

    const allowedModels = [
      "meta-llama/llama-3.3-70b-instruct:free",
      "google/gemma-3-27b-it:free",
      "qwen/qwen3-coder:free",
      "nvidia/nemotron-3-super-120b-a12b:free",
      "qwen/qwen3-next-80b-a3b-instruct:free",
      "openai/gpt-oss-120b:free",
      "stepfun/step-3.5-flash:free",
      "mistralai/mistral-small-3.1-24b-instruct:free",
      "arcee-ai/trinity-large-preview:free",
      "openai/gpt-oss-20b:free",
      "minimax/minimax-m2.5:free",
      "nvidia/nemotron-3-nano-30b-a3b:free",
      "nousresearch/hermes-3-llama-3.1-405b:free",
      "nvidia/nemotron-nano-12b-v2-vl:free",
      "nvidia/nemotron-nano-9b-v2:free",
      "z-ai/glm-4.5-air:free",
      "arcee-ai/trinity-mini:free",
      "google/gemma-3-12b-it:free",
      "google/gemma-3-4b-it:free",
      "qwen/qwen3-4b:free",
      "meta-llama/llama-3.2-3b-instruct:free",
      "liquid/lfm-2.5-1.2b-thinking:free",
      "liquid/lfm-2.5-1.2b-instruct:free",
      "meta-llama/llama-3.1-8b-instruct:free",
      "cognitivecomputations/dolphin-mistral-24b-venice-edition:free",
    ];
    const safeModel = allowedModels.includes(model) ? model : allowedModels[0];

    const isModelOnlyUpdate = apiKey === "KEEP_EXISTING";

    if (!isModelOnlyUpdate && (!apiKey || typeof apiKey !== "string" || apiKey.length < 10)) {
      res.status(400).json({ error: "Invalid API key" });
      return;
    }

    const existing = await query<AiSettings>("SELECT id, api_key FROM ai_settings LIMIT 1");
    if (existing.length > 0) {
      const keyToSave = isModelOnlyUpdate ? existing[0].api_key : apiKey;
      await run(
        "UPDATE ai_settings SET api_key = $1, model = $2, updated_at = current_timestamp WHERE id = (SELECT id FROM ai_settings LIMIT 1)",
        [keyToSave, safeModel]
      );
    } else {
      if (isModelOnlyUpdate) {
        res.status(400).json({ error: "No API key configured. Please save a key first." });
        return;
      }
      await run(
        "INSERT INTO ai_settings (id, api_key, model) VALUES (nextval('ai_settings_id_seq'), $1, $2)",
        [apiKey, safeModel]
      );
    }

    res.json({ success: true });
  } catch (err) {
    console.error("Save settings error:", err);
    res.status(500).json({ error: "Failed to save settings" });
  }
});

router.post("/ai/test", async (_req: Request, res: Response) => {
  try {
    const settings = await getSettings();
    if (!settings?.api_key) {
      res.json({ success: false, message: "No API key configured. Please save your settings first." });
      return;
    }

    const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${settings.api_key}`,
      },
      body: JSON.stringify({
        model: settings.model,
        messages: [{ role: "user", content: "Say 'Hello from PyLearn!' in exactly those words." }],
        max_tokens: 50,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      if (response.status === 429) {
        res.json({ success: false, message: "The model is temporarily rate-limited. This is normal for free-tier models — please wait 30-60 seconds and try again, or switch to a different model in the settings below." });
        return;
      }
      if (response.status === 401) {
        res.json({ success: false, message: "Invalid API key. Please check your key at openrouter.ai/keys and try again." });
        return;
      }
      res.json({ success: false, message: `API returned ${response.status}: ${errText.substring(0, 200)}` });
      return;
    }

    res.json({ success: true, message: "Connection successful! AI is ready to use." });
  } catch (err) {
    res.json({ success: false, message: `Connection failed: ${err instanceof Error ? err.message : String(err)}` });
  }
});

router.post("/ai/chat", async (req: Request, res: Response) => {
  try {
    const settings = await getSettings();
    if (!settings?.api_key) {
      res.status(400).json({ error: "AI not configured" });
      return;
    }

    const { messages, topicSlug, topicTitle } = req.body as {
      messages: Array<{ role: string; content: string }>;
      topicSlug: string;
      topicTitle: string;
    };

    const systemPrompt = `You are PyLearn AI, a friendly and encouraging GCSE Computer Science tutor for UK students aged 14-16. You specialise in Python programming.

Current topic: ${topicTitle} (${topicSlug})

Guidelines:
- Keep explanations simple and appropriate for 14-16 year olds
- Use British English spelling
- Include Python code examples when helpful
- Reference GCSE exam requirements when relevant (AQA/OCR)
- Be encouraging but accurate
- Keep responses concise (2-3 paragraphs max unless asked for more)
- If asked about code, provide working Python examples
- Highlight common exam pitfalls`;

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const apiMessages = [
      { role: "system", content: systemPrompt },
      ...messages.map(m => ({ role: m.role, content: m.content })),
    ];

    const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${settings.api_key}`,
      },
      body: JSON.stringify({
        model: settings.model,
        messages: apiMessages,
        max_tokens: 1024,
        stream: true,
      }),
    });

    if (!response.ok) {
      const errMsg = response.status === 429
        ? "This model is temporarily rate-limited (too many requests). Free-tier models have usage limits — please wait 30-60 seconds and try again, or switch to a different model in Settings."
        : response.status === 401
          ? "Invalid API key. Please update your key in Settings."
          : "Sorry, the AI service returned an error. Please check your settings.";
      res.write(`data: ${JSON.stringify({ content: errMsg })}\n\n`);
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
      return;
    }

    const reader = response.body?.getReader();
    if (!reader) {
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
      return;
    }

    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      while (true) {
        const newlineIndex = buffer.indexOf("\n");
        if (newlineIndex === -1) break;
        const line = buffer.substring(0, newlineIndex).trim();
        buffer = buffer.substring(newlineIndex + 1);

        if (!line.startsWith("data: ")) continue;
        const data = line.slice(6).trim();
        if (data === "[DONE]") continue;
        try {
          const parsed = JSON.parse(data) as { choices?: Array<{ delta?: { content?: string } }> };
          const content = parsed.choices?.[0]?.delta?.content;
          if (content) {
            res.write(`data: ${JSON.stringify({ content })}\n\n`);
          }
        } catch {
          /* skip malformed JSON */
        }
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    console.error("AI chat error:", err);
    try {
      res.write(`data: ${JSON.stringify({ content: "An error occurred. Please try again." })}\n\n`);
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch {
      /* already closed */
    }
  }
});

router.post("/ai/generate-quiz", async (req: Request, res: Response) => {
  try {
    const settings = await getSettings();
    if (!settings?.api_key) {
      res.status(400).json({ error: "AI not configured" });
      return;
    }

    const { topicSlug, topicTitle, existingQuestions, count } = req.body as {
      topicSlug: string;
      topicTitle: string;
      existingQuestions: string[];
      count: number;
    };

    const safeCount = Math.min(Math.max(1, count || 5), 10);

    const prompt = `Generate ${safeCount} multiple-choice quiz questions for a GCSE Computer Science topic: "${topicTitle}".

Requirements:
- Questions should be appropriate for UK students aged 14-16
- Include a mix of difficulties: tag each as "easy", "medium", or "hard"
- Each question must have exactly 4 options
- Include a clear explanation for the correct answer
- Include a hint that guides without giving away the answer
- Questions should be different from these existing ones: ${existingQuestions.map(q => `"${q}"`).join(", ")}
- Focus on Python programming concepts relevant to this topic
- Make questions exam-style (similar to AQA/OCR GCSE papers)

Respond ONLY with a JSON array (no markdown, no code fences), where each element has:
{"question": "...", "options": ["A", "B", "C", "D"], "correctIndex": 0, "explanation": "...", "hint": "...", "difficulty": "easy|medium|hard"}`;

    const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${settings.api_key}`,
      },
      body: JSON.stringify({
        model: settings.model,
        messages: [
          { role: "system", content: "You are a GCSE Computer Science exam question writer. Always respond with valid JSON arrays only, no markdown formatting." },
          { role: "user", content: prompt },
        ],
        max_tokens: 4096,
        temperature: 0.8,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        res.status(429).json({ error: "This model is temporarily rate-limited. Free-tier models have usage limits — please wait 30-60 seconds and try again, or switch to a different model in Settings." });
        return;
      }
      if (response.status === 401) {
        res.status(401).json({ error: "Invalid API key. Please update your key in Settings." });
        return;
      }
      res.status(500).json({ error: "AI service error" });
      return;
    }

    const result = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
    const content = result.choices?.[0]?.message?.content || "[]";

    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      res.json({ questions: [] });
      return;
    }

    let rawQuestions: Array<Record<string, unknown>>;
    try {
      rawQuestions = JSON.parse(jsonMatch[0]) as Array<Record<string, unknown>>;
    } catch {
      res.json({ questions: [] });
      return;
    }

    const validated = rawQuestions
      .filter(q =>
        typeof q.question === "string" &&
        Array.isArray(q.options) &&
        q.options.length === 4 &&
        typeof q.correctIndex === "number" &&
        q.correctIndex >= 0 &&
        q.correctIndex <= 3
      )
      .map(q => ({
        question: String(q.question),
        options: (q.options as string[]).map(String),
        correctIndex: Number(q.correctIndex),
        explanation: typeof q.explanation === "string" ? q.explanation : "See the lesson for more details.",
        hint: typeof q.hint === "string" ? q.hint : "",
        difficulty: (["easy", "medium", "hard"].includes(String(q.difficulty)) ? String(q.difficulty) : "medium") as "easy" | "medium" | "hard",
      }));

    res.json({ questions: validated });
  } catch (err) {
    console.error("Quiz generation error:", err);
    res.status(500).json({ error: "Failed to generate quiz" });
  }
});

export default router;
