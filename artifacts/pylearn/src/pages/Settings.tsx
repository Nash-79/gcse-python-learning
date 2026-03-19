import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Settings as SettingsIcon, Key, Bot, Save, CheckCircle2, AlertCircle, Loader2, ExternalLink, Sparkles, Zap, Brain, Code2, Eye, Search, X, ChevronDown, Clock, AlertTriangle, ArrowDownUp, Hash, Server } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const API_BASE = `${import.meta.env.BASE_URL}api`.replace(/\/+/g, "/").replace(/\/$/, "");

interface FreeModel {
  id: string;
  name: string;
  provider: string;
  description: string;
  contextWindow: number;
  maxOutput: number | null;
  inputPrice: string;
  outputPrice: string;
  tags: string[];
  architecture: string;
  tokenizer: string;
  recommended?: boolean;
  deprecated?: string;
}

const freeModels: FreeModel[] = [
  {
    id: "meta-llama/llama-3.3-70b-instruct:free",
    name: "Llama 3.3 70B Instruct",
    provider: "Meta",
    description: "Meta's most capable free model. A 70 billion parameter multilingual LLM, pretrained and instruction-tuned for excellent code generation, reasoning, and instruction following. Best all-round choice for education and tutoring.",
    contextWindow: 65536,
    maxOutput: null,
    inputPrice: "$0.00",
    outputPrice: "$0.00",
    tags: ["Tools", "Best Quality"],
    architecture: "text → text",
    tokenizer: "Llama3",
    recommended: true,
  },
  {
    id: "google/gemma-3-27b-it:free",
    name: "Gemma 3 27B",
    provider: "Google",
    description: "Google's open-weight multimodal model supporting vision-language input and text output. Handles context windows up to 128K tokens. Strong at instruction following, text generation, and image understanding. Great for general tutoring.",
    contextWindow: 131072,
    maxOutput: 8192,
    inputPrice: "$0.00",
    outputPrice: "$0.00",
    tags: ["Vision", "Tools"],
    architecture: "text+image → text",
    tokenizer: "Gemini",
    recommended: true,
  },
  {
    id: "qwen/qwen3-coder:free",
    name: "Qwen3 Coder 480B",
    provider: "Qwen",
    description: "Qwen's Mixture-of-Experts code generation model with 480B total parameters (35B active). Optimised for coding tasks — generation, review, debugging, and explanation. Ideal for Python code review and learning assistance.",
    contextWindow: 262000,
    maxOutput: 262000,
    inputPrice: "$0.00",
    outputPrice: "$0.00",
    tags: ["Tools", "Code"],
    architecture: "text → text",
    tokenizer: "Qwen3",
  },
  {
    id: "nvidia/nemotron-3-super-120b-a12b:free",
    name: "Nemotron 3 Super 120B",
    provider: "NVIDIA",
    description: "NVIDIA's 120B-parameter open hybrid MoE model, activating just 12B parameters per inference for maximum efficiency. Strong reasoning capabilities for complex explanations and educational content generation.",
    contextWindow: 262144,
    maxOutput: 262144,
    inputPrice: "$0.00",
    outputPrice: "$0.00",
    tags: ["Tools", "Reasoning"],
    architecture: "text → text",
    tokenizer: "Other",
  },
  {
    id: "qwen/qwen3-next-80b-a3b-instruct:free",
    name: "Qwen3 Next 80B",
    provider: "Qwen",
    description: "Instruction-tuned chat model in the Qwen3-Next series optimised for fast, stable responses. 80B total parameters with 3B active. Strong at quiz generation and educational content creation.",
    contextWindow: 262144,
    maxOutput: null,
    inputPrice: "$0.00",
    outputPrice: "$0.00",
    tags: ["Tools"],
    architecture: "text → text",
    tokenizer: "Qwen3",
  },
  {
    id: "openai/gpt-oss-120b:free",
    name: "GPT-OSS 120B",
    provider: "OpenAI",
    description: "OpenAI's open-weight 117B-parameter Mixture-of-Experts language model designed for high-reasoning tasks. Released under the Apache 2.0 licence. Reliable for quiz generation and conversational AI tutoring.",
    contextWindow: 131072,
    maxOutput: 131072,
    inputPrice: "$0.00",
    outputPrice: "$0.00",
    tags: ["Tools"],
    architecture: "text → text",
    tokenizer: "GPT",
  },
  {
    id: "stepfun/step-3.5-flash:free",
    name: "Step 3.5 Flash",
    provider: "StepFun",
    description: "StepFun's most capable open-source foundation model. Built on a sparse Mixture of Experts architecture, optimised for speed and efficiency. Good for fast chat interactions and quiz generation.",
    contextWindow: 256000,
    maxOutput: 256000,
    inputPrice: "$0.00",
    outputPrice: "$0.00",
    tags: ["Tools"],
    architecture: "text → text",
    tokenizer: "Other",
  },
  {
    id: "mistralai/mistral-small-3.1-24b-instruct:free",
    name: "Mistral Small 3.1 24B",
    provider: "Mistral",
    description: "Mistral's 24 billion parameter model with vision support — can understand images and text. Fast responses with good instruction following. Suitable for chat, code review, and quick explanations.",
    contextWindow: 128000,
    maxOutput: null,
    inputPrice: "$0.00",
    outputPrice: "$0.00",
    tags: ["Vision", "Tools"],
    architecture: "text+image → text",
    tokenizer: "Mistral",
  },
  {
    id: "arcee-ai/trinity-large-preview:free",
    name: "Trinity Large Preview",
    provider: "Arcee AI",
    description: "Frontier-scale 400B-parameter sparse MoE model from Arcee. Reasoning-focused with strong structured output for quiz JSON generation, code analysis, and logical explanations.",
    contextWindow: 131000,
    maxOutput: null,
    inputPrice: "$0.00",
    outputPrice: "$0.00",
    tags: ["Tools", "Reasoning"],
    architecture: "text → text",
    tokenizer: "Other",
  },
  {
    id: "openai/gpt-oss-20b:free",
    name: "GPT-OSS 20B",
    provider: "OpenAI",
    description: "OpenAI's smaller 21B parameter open-weight MoE model (Apache 2.0). Faster responses than the 120B variant, suitable for quick chat interactions and simple quiz generation.",
    contextWindow: 131072,
    maxOutput: 131072,
    inputPrice: "$0.00",
    outputPrice: "$0.00",
    tags: ["Tools"],
    architecture: "text → text",
    tokenizer: "GPT",
  },
  {
    id: "minimax/minimax-m2.5:free",
    name: "MiniMax M2.5",
    provider: "MiniMax",
    description: "State-of-the-art large language model designed for real-world productivity. Trained on diverse complex tasks with a very large 197K context window for processing long code examples and conversations.",
    contextWindow: 196608,
    maxOutput: 196608,
    inputPrice: "$0.00",
    outputPrice: "$0.00",
    tags: ["Tools"],
    architecture: "text → text",
    tokenizer: "Other",
  },
  {
    id: "nvidia/nemotron-3-nano-30b-a3b:free",
    name: "Nemotron 3 Nano 30B",
    provider: "NVIDIA",
    description: "NVIDIA's efficient 30B MoE model with 3B active parameters. Compact but capable, with a massive 256K context window. Good for everyday tutoring and code explanations.",
    contextWindow: 256000,
    maxOutput: null,
    inputPrice: "$0.00",
    outputPrice: "$0.00",
    tags: ["Tools"],
    architecture: "text → text",
    tokenizer: "Other",
  },
  {
    id: "nousresearch/hermes-3-llama-3.1-405b:free",
    name: "Hermes 3 405B",
    provider: "Nous Research",
    description: "Massive 405B parameter generalist model with advanced agentic capabilities. The largest free model available — highest quality for complex explanations but may be slower. Built on Llama 3.1.",
    contextWindow: 131072,
    maxOutput: null,
    inputPrice: "$0.00",
    outputPrice: "$0.00",
    tags: [],
    architecture: "text → text",
    tokenizer: "Llama3",
  },
  {
    id: "nvidia/nemotron-nano-12b-v2-vl:free",
    name: "Nemotron Nano 12B VL",
    provider: "NVIDIA",
    description: "NVIDIA's multimodal vision-language model. Can understand images and video alongside text. 12B parameters with 128K context. Useful for tasks involving visual content and code screenshots.",
    contextWindow: 128000,
    maxOutput: 128000,
    inputPrice: "$0.00",
    outputPrice: "$0.00",
    tags: ["Vision", "Tools"],
    architecture: "text+image+video → text",
    tokenizer: "Other",
  },
  {
    id: "nvidia/nemotron-nano-9b-v2:free",
    name: "Nemotron Nano 9B",
    provider: "NVIDIA",
    description: "NVIDIA's 9B parameter LLM trained from scratch as a unified model for reasoning, coding, and chat. Fast and efficient for everyday interactions and lightweight tutoring tasks.",
    contextWindow: 128000,
    maxOutput: null,
    inputPrice: "$0.00",
    outputPrice: "$0.00",
    tags: ["Tools"],
    architecture: "text → text",
    tokenizer: "Other",
  },
  {
    id: "z-ai/glm-4.5-air:free",
    name: "GLM 4.5 Air",
    provider: "Z.ai",
    description: "Z.ai's efficient language model with 131K context and up to 96K output tokens. Good for generating longer responses like detailed explanations and full quiz sets.",
    contextWindow: 131072,
    maxOutput: 96000,
    inputPrice: "$0.00",
    outputPrice: "$0.00",
    tags: ["Tools"],
    architecture: "text → text",
    tokenizer: "Other",
  },
  {
    id: "arcee-ai/trinity-mini:free",
    name: "Trinity Mini",
    provider: "Arcee AI",
    description: "Arcee's compact model — smaller and faster sibling of Trinity Large. Good for quick responses and lightweight tasks. 131K context window.",
    contextWindow: 131072,
    maxOutput: null,
    inputPrice: "$0.00",
    outputPrice: "$0.00",
    tags: ["Tools"],
    architecture: "text → text",
    tokenizer: "Other",
  },
  {
    id: "google/gemma-3-12b-it:free",
    name: "Gemma 3 12B",
    provider: "Google",
    description: "Mid-size Google model with vision capabilities — understands images and text. Good balance of quality and speed for tutoring. 32K context with 8K max output.",
    contextWindow: 32768,
    maxOutput: 8192,
    inputPrice: "$0.00",
    outputPrice: "$0.00",
    tags: ["Vision"],
    architecture: "text+image → text",
    tokenizer: "Gemini",
  },
  {
    id: "google/gemma-3-4b-it:free",
    name: "Gemma 3 4B",
    provider: "Google",
    description: "Google's smallest Gemma 3 model with vision support. Ultra-fast responses for simple questions. Good as a lightweight assistant for basic Q&A.",
    contextWindow: 32768,
    maxOutput: 8192,
    inputPrice: "$0.00",
    outputPrice: "$0.00",
    tags: ["Vision"],
    architecture: "text+image → text",
    tokenizer: "Gemini",
  },
  {
    id: "qwen/qwen3-4b:free",
    name: "Qwen3 4B",
    provider: "Qwen",
    description: "4 billion parameter dense model from the Qwen3 series. Supports both general-purpose and coding tasks. Fast responses for quick chat and simple code explanations.",
    contextWindow: 40960,
    maxOutput: null,
    inputPrice: "$0.00",
    outputPrice: "$0.00",
    tags: ["Tools"],
    architecture: "text → text",
    tokenizer: "Qwen3",
  },
  {
    id: "meta-llama/llama-3.2-3b-instruct:free",
    name: "Llama 3.2 3B",
    provider: "Meta",
    description: "Meta's 3-billion-parameter multilingual LLM, optimised for natural language processing. Ultra-lightweight for the fastest possible responses. Best for simple Q&A.",
    contextWindow: 131072,
    maxOutput: null,
    inputPrice: "$0.00",
    outputPrice: "$0.00",
    tags: [],
    architecture: "text → text",
    tokenizer: "Llama3",
  },
  {
    id: "liquid/lfm-2.5-1.2b-thinking:free",
    name: "LFM 2.5 1.2B Thinking",
    provider: "LiquidAI",
    description: "LiquidAI's tiny reasoning model. Only 1.2B parameters but includes chain-of-thought reasoning. An experiment in small-model reasoning — may produce simpler answers.",
    contextWindow: 32768,
    maxOutput: null,
    inputPrice: "$0.00",
    outputPrice: "$0.00",
    tags: ["Reasoning"],
    architecture: "text → text",
    tokenizer: "Other",
  },
  {
    id: "liquid/lfm-2.5-1.2b-instruct:free",
    name: "LFM 2.5 1.2B Instruct",
    provider: "LiquidAI",
    description: "LiquidAI's tiny instruction-tuned model. Extremely fast but limited in capability due to small size. Suitable for very basic tasks only.",
    contextWindow: 32768,
    maxOutput: null,
    inputPrice: "$0.00",
    outputPrice: "$0.00",
    tags: [],
    architecture: "text → text",
    tokenizer: "Other",
    deprecated: "Limited capability — may be removed",
  },
  {
    id: "meta-llama/llama-3.1-8b-instruct:free",
    name: "Llama 3.1 8B",
    provider: "Meta",
    description: "Older 8B parameter model from Meta. Superseded by Llama 3.2 and 3.3 series. Still works for basic tasks but newer models are recommended.",
    contextWindow: 131072,
    maxOutput: null,
    inputPrice: "$0.00",
    outputPrice: "$0.00",
    tags: ["Tools"],
    architecture: "text → text",
    tokenizer: "Llama3",
    deprecated: "Superseded by Llama 3.3 70B",
  },
  {
    id: "cognitivecomputations/dolphin-mistral-24b-venice-edition:free",
    name: "Venice Uncensored 24B",
    provider: "Venice",
    description: "Uncensored variant of Mistral 24B via Venice. No content filtering — responses may not be appropriate for educational settings. Use with caution.",
    contextWindow: 32768,
    maxOutput: null,
    inputPrice: "$0.00",
    outputPrice: "$0.00",
    tags: [],
    architecture: "text → text",
    tokenizer: "Other",
    deprecated: "Not recommended for educational use",
  },
];

function formatContext(tokens: number): string {
  if (tokens >= 1000000) return `${(tokens / 1000000).toFixed(1)}M`;
  if (tokens >= 1000) return `${Math.round(tokens / 1000)}K`;
  return String(tokens);
}

function TagBadge({ tag, size = "sm" }: { tag: string; size?: "sm" | "md" }) {
  const config: Record<string, { icon: React.ReactNode; color: string }> = {
    "Tools": { icon: <Zap className={size === "md" ? "w-3 h-3" : "w-2.5 h-2.5"} />, color: "bg-blue-500/15 text-blue-400 border-blue-500/20" },
    "Reasoning": { icon: <Brain className={size === "md" ? "w-3 h-3" : "w-2.5 h-2.5"} />, color: "bg-purple-500/15 text-purple-400 border-purple-500/20" },
    "Vision": { icon: <Eye className={size === "md" ? "w-3 h-3" : "w-2.5 h-2.5"} />, color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20" },
    "Code": { icon: <Code2 className={size === "md" ? "w-3 h-3" : "w-2.5 h-2.5"} />, color: "bg-amber-500/15 text-amber-400 border-amber-500/20" },
    "Best Quality": { icon: <Sparkles className={size === "md" ? "w-3 h-3" : "w-2.5 h-2.5"} />, color: "bg-primary/15 text-primary border-primary/20" },
  };
  const c = config[tag] || { icon: null, color: "bg-muted text-muted-foreground border-border" };
  const sizeClasses = size === "md" ? "px-2 py-0.5 text-[11px]" : "px-1.5 py-0.5 text-[10px]";
  return (
    <span className={`inline-flex items-center gap-1 rounded font-medium border ${c.color} ${sizeClasses}`}>
      {c.icon}{tag}
    </span>
  );
}

const allTags = ["Tools", "Reasoning", "Vision", "Code", "Best Quality"] as const;
const allProviders = [...new Set(freeModels.map(m => m.provider))];

export default function Settings() {
  const [apiKey, setApiKey] = useState("");
  const [selectedModel, setSelectedModel] = useState("meta-llama/llama-3.3-70b-instruct:free");
  const [expandedModel, setExpandedModel] = useState<string | null>(null);
  const [maskedKey, setMaskedKey] = useState("");
  const [hasKey, setHasKey] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [statusMsg, setStatusMsg] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [modelSearch, setModelSearch] = useState("");
  const [activeTagFilter, setActiveTagFilter] = useState<string | null>(null);
  const [activeProviderFilter, setActiveProviderFilter] = useState<string | null>(null);

  const filteredModels = useMemo(() => {
    return freeModels.filter(m => {
      const q = modelSearch.toLowerCase();
      const matchesSearch = !q ||
        m.name.toLowerCase().includes(q) ||
        m.provider.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q) ||
        m.tags.some(t => t.toLowerCase().includes(q));
      const matchesTag = !activeTagFilter || m.tags.includes(activeTagFilter);
      const matchesProvider = !activeProviderFilter || m.provider === activeProviderFilter;
      return matchesSearch && matchesTag && matchesProvider;
    });
  }, [modelSearch, activeTagFilter, activeProviderFilter]);

  const hasActiveFilter = !!modelSearch || !!activeTagFilter || !!activeProviderFilter;

  useEffect(() => {
    fetch(`${API_BASE}/ai/settings`, { credentials: "include" })
      .then(r => r.json())
      .then((data: { hasKey: boolean; maskedKey: string; model: string }) => {
        setHasKey(data.hasKey);
        setMaskedKey(data.maskedKey || "");
        if (data.model) setSelectedModel(data.model);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  const saveSettings = async () => {
    setSaving(true);
    setStatus("idle");
    try {
      const res = await fetch(`${API_BASE}/ai/settings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ apiKey, model: selectedModel }),
      });
      if (!res.ok) throw new Error("Failed to save");
      setStatus("success");
      setStatusMsg("Settings saved successfully!");
      setHasKey(true);
      setMaskedKey(apiKey.length > 8 ? apiKey.substring(0, 6) + "····" + apiKey.substring(apiKey.length - 4) : "••••••••");
      setApiKey("");
    } catch {
      setStatus("error");
      setStatusMsg("Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  const testConnection = async () => {
    setTesting(true);
    setStatus("idle");
    try {
      const res = await fetch(`${API_BASE}/ai/test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      if (!res.ok) throw new Error("Test failed");
      const data = await res.json() as { success: boolean; message: string };
      setStatus(data.success ? "success" : "error");
      setStatusMsg(data.message);
    } catch {
      setStatus("error");
      setStatusMsg("Connection test failed. Check your API key and try again.");
    } finally {
      setTesting(false);
    }
  };

  const handleSelectModel = (m: FreeModel) => {
    setSelectedModel(m.id);
    setExpandedModel(m.id);
    if (hasKey) {
      fetch(`${API_BASE}/ai/settings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ apiKey: apiKey || "KEEP_EXISTING", model: m.id }),
      }).catch(() => {});
    }
  };

  const handleToggleExpand = (id: string) => {
    setExpandedModel(prev => prev === id ? null : id);
  };

  if (!loaded) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container max-w-4xl mx-auto px-4 py-8 pb-24">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-primary">
            <SettingsIcon className="w-5 h-5" />
          </div>
          <h1 className="text-3xl font-display font-extrabold tracking-tight">Settings</h1>
        </div>
        <p className="text-muted-foreground ml-[52px]">Configure AI features for quiz generation, code review, and learning assistance.</p>
      </motion.div>

      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="rounded-2xl border-border/50 overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-primary via-secondary to-accent"></div>
            <CardContent className="p-6 space-y-6">
              <div className="flex items-center gap-3 pb-2">
                <Key className="w-6 h-6 text-primary" />
                <div>
                  <h2 className="font-bold font-display text-lg">API Key</h2>
                  <p className="text-xs text-muted-foreground">
                    Sign up free at{" "}
                    <a href="https://openrouter.ai/keys" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center gap-0.5">
                      openrouter.ai/keys <ExternalLink className="w-3 h-3" />
                    </a>
                    {" "}— no credit card needed
                  </p>
                </div>
              </div>

              {hasKey && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-success/5 border border-success/20 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                  <span className="text-success">API key configured:</span>
                  <span className="font-mono text-muted-foreground">{maskedKey}</span>
                </div>
              )}

              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">
                  {hasKey ? "Update API Key" : "Enter API Key"}
                </label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-or-v1-..."
                  className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
                />
              </div>

              {status !== "idle" && (
                <div className={`flex items-center gap-2 p-3 rounded-xl text-sm ${
                  status === "success" ? "bg-success/10 text-success border border-success/20" : "bg-destructive/10 text-destructive border border-destructive/20"
                }`}>
                  {status === "success" ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                  {statusMsg}
                </div>
              )}

              <div className="flex gap-3">
                <Button onClick={saveSettings} disabled={saving || !apiKey} className="gap-2 bg-gradient-to-r from-primary to-primary/80">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {hasKey ? "Update Key" : "Save Key"}
                </Button>
                <Button onClick={testConnection} disabled={testing || !hasKey} variant="outline" className="gap-2">
                  {testing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Bot className="w-4 h-4" />}
                  Test Connection
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="rounded-2xl border-border/50 overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-secondary via-accent to-primary"></div>
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-3 pb-2">
                <Bot className="w-6 h-6 text-secondary" />
                <div>
                  <h2 className="font-bold font-display text-lg">AI Model</h2>
                  <p className="text-xs text-muted-foreground">All models below are free tier — $0.00 input and $0.00 output per token</p>
                </div>
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                <input
                  type="text"
                  value={modelSearch}
                  onChange={(e) => setModelSearch(e.target.value)}
                  placeholder="Search models by name, provider, or capability..."
                  className="w-full bg-background border border-border rounded-xl pl-9 pr-9 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
                />
                {modelSearch && (
                  <button type="button" onClick={() => setModelSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  <span className="text-[11px] text-muted-foreground self-center mr-1">Capability:</span>
                  {allTags.map(tag => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setActiveTagFilter(activeTagFilter === tag ? null : tag)}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium border transition-all ${
                        activeTagFilter === tag
                          ? "bg-primary/15 text-primary border-primary/30"
                          : "bg-background border-border/50 text-muted-foreground hover:border-border hover:text-foreground"
                      }`}
                    >
                      {tag === "Tools" && <Zap className="w-2.5 h-2.5" />}
                      {tag === "Reasoning" && <Brain className="w-2.5 h-2.5" />}
                      {tag === "Vision" && <Eye className="w-2.5 h-2.5" />}
                      {tag === "Code" && <Code2 className="w-2.5 h-2.5" />}
                      {tag === "Best Quality" && <Sparkles className="w-2.5 h-2.5" />}
                      {tag}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <span className="text-[11px] text-muted-foreground self-center mr-1">Provider:</span>
                  {allProviders.map(provider => (
                    <button
                      key={provider}
                      type="button"
                      onClick={() => setActiveProviderFilter(activeProviderFilter === provider ? null : provider)}
                      className={`px-2 py-1 rounded-lg text-[11px] font-medium border transition-all ${
                        activeProviderFilter === provider
                          ? "bg-secondary/15 text-secondary border-secondary/30"
                          : "bg-background border-border/50 text-muted-foreground hover:border-border hover:text-foreground"
                      }`}
                    >
                      {provider}
                    </button>
                  ))}
                </div>
                {hasActiveFilter && (
                  <button
                    type="button"
                    onClick={() => { setModelSearch(""); setActiveTagFilter(null); setActiveProviderFilter(null); }}
                    className="text-[11px] text-primary hover:underline flex items-center gap-1"
                  >
                    <X className="w-3 h-3" /> Clear all filters
                  </button>
                )}
              </div>

              <div className="space-y-1.5 max-h-[560px] overflow-y-auto pr-1">
                {filteredModels.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    No models match your filters. Try adjusting your search or clearing filters.
                  </div>
                ) : (
                  filteredModels.map(m => {
                    const isSelected = m.id === selectedModel;
                    const isExpanded = expandedModel === m.id;
                    return (
                      <div key={m.id} className={`rounded-xl border transition-all ${
                        isSelected
                          ? "bg-primary/5 border-primary/30 ring-1 ring-primary/20"
                          : m.deprecated
                            ? "bg-background/30 border-border/30 opacity-70"
                            : "bg-background/50 border-border/50 hover:border-border hover:bg-muted/20"
                      }`}>
                        <button
                          type="button"
                          onClick={() => handleSelectModel(m)}
                          className="w-full text-left p-3 pb-2"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${isSelected ? "bg-primary shadow-[0_0_6px] shadow-primary/50" : "bg-border"}`} />
                              <span className={`text-sm font-semibold ${isSelected ? "text-primary" : ""}`}>{m.name}</span>
                              <span className="text-[10px] font-mono text-muted-foreground bg-muted/50 px-1.5 py-0.5 rounded">{m.provider}</span>
                              {m.recommended && (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary/15 text-primary border border-primary/25 flex items-center gap-0.5">
                                  <Sparkles className="w-2.5 h-2.5" /> Recommended
                                </span>
                              )}
                              {m.deprecated && (
                                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-0.5">
                                  <AlertTriangle className="w-2.5 h-2.5" /> {m.deprecated}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 ml-[18px] mt-1 flex-wrap">
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-success/10 text-success border border-success/15">
                              FREE
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              In: {m.inputPrice} · Out: {m.outputPrice}
                            </span>
                            <span className="text-[10px] text-muted-foreground/60">|</span>
                            <span className="text-[10px] text-muted-foreground">{formatContext(m.contextWindow)} ctx</span>
                            {m.tags.map(t => <TagBadge key={t} tag={t} />)}
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleExpand(m.id)}
                          className="w-full flex items-center justify-center gap-1 py-1.5 text-[10px] text-muted-foreground hover:text-foreground transition-colors border-t border-border/30"
                        >
                          <ChevronDown className={`w-3 h-3 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                          {isExpanded ? "Less details" : "More details"}
                        </button>

                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="px-3 pb-3 pt-1 space-y-3 border-t border-border/30">
                                <p className="text-xs text-muted-foreground leading-relaxed">{m.description}</p>

                                <div className="grid grid-cols-2 gap-2">
                                  <div className="p-2 rounded-lg bg-muted/30 border border-border/30">
                                    <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground mb-1">
                                      <ArrowDownUp className="w-3 h-3" /> Input Price
                                    </div>
                                    <span className="text-sm font-bold text-success">{m.inputPrice}</span>
                                    <span className="text-[10px] text-muted-foreground ml-1">/ M tokens</span>
                                  </div>
                                  <div className="p-2 rounded-lg bg-muted/30 border border-border/30">
                                    <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground mb-1">
                                      <ArrowDownUp className="w-3 h-3" /> Output Price
                                    </div>
                                    <span className="text-sm font-bold text-success">{m.outputPrice}</span>
                                    <span className="text-[10px] text-muted-foreground ml-1">/ M tokens</span>
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                  <div className="p-2 rounded-lg bg-muted/30 border border-border/30">
                                    <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground mb-1">
                                      <Hash className="w-3 h-3" /> Context Window
                                    </div>
                                    <span className="text-sm font-semibold">{formatContext(m.contextWindow)}</span>
                                    <span className="text-[10px] text-muted-foreground ml-1">tokens</span>
                                  </div>
                                  <div className="p-2 rounded-lg bg-muted/30 border border-border/30">
                                    <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground mb-1">
                                      <Hash className="w-3 h-3" /> Max Output
                                    </div>
                                    <span className="text-sm font-semibold">{m.maxOutput ? formatContext(m.maxOutput) : "Unlimited"}</span>
                                    <span className="text-[10px] text-muted-foreground ml-1">tokens</span>
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                  <div className="p-2 rounded-lg bg-muted/30 border border-border/30">
                                    <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground mb-1">
                                      <Server className="w-3 h-3" /> Architecture
                                    </div>
                                    <span className="text-xs font-mono">{m.architecture}</span>
                                  </div>
                                  <div className="p-2 rounded-lg bg-muted/30 border border-border/30">
                                    <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground mb-1">
                                      <Clock className="w-3 h-3" /> Tokenizer
                                    </div>
                                    <span className="text-xs font-mono">{m.tokenizer}</span>
                                  </div>
                                </div>

                                {m.tags.length > 0 && (
                                  <div>
                                    <span className="text-[10px] text-muted-foreground block mb-1.5">Capabilities</span>
                                    <div className="flex flex-wrap gap-1.5">
                                      {m.tags.map(t => <TagBadge key={t} tag={t} size="md" />)}
                                    </div>
                                  </div>
                                )}

                                <div className="text-[10px] font-mono text-muted-foreground/60 break-all">
                                  Model ID: {m.id}
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })
                )}
              </div>

              <p className="text-[11px] text-muted-foreground text-center pt-1">
                Showing {filteredModels.length} of {freeModels.length} free models. All are $0.00 input / $0.00 output. See{" "}
                <a href="https://openrouter.ai/models?q=free" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  openrouter.ai/models
                </a>{" "}
                for the latest.
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <Card className="rounded-2xl bg-secondary/5 border-secondary/20">
            <CardContent className="p-6">
              <h3 className="font-bold font-display mb-3 text-secondary">What can the AI do?</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-secondary mt-0.5">→</span>
                  <span><strong className="text-foreground">Generate Quiz Questions:</strong> Create new easy, medium, and hard questions for any topic.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-secondary mt-0.5">→</span>
                  <span><strong className="text-foreground">Learning Assistant:</strong> Chat about any topic — get explanations, examples, and exam tips.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-secondary mt-0.5">→</span>
                  <span><strong className="text-foreground">Code Review:</strong> Get AI feedback on your practice solutions.</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
