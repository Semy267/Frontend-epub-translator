"use client";

import { use, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Settings,
  Bot,
  Send,
  Database,
  Lock,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Textarea from "@/components/ui/textarea";
import { CSwitch } from "@/components/shared/custome/c-switcher";
import { projectService } from "@/services/projectService";
import { DemoBanner } from "@/components/shared/demo-banner";
import { toast } from "sonner";

export default function ProjectSettingsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const { data: project, isLoading } = useQuery<IProject>({
    queryKey: ["project", resolvedParams.id],
    queryFn: () => projectService.getProject(resolvedParams.id),
  });

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sourceLang, setSourceLang] = useState("English");
  const [targetLang, setTargetLang] = useState("Indonesian");
  const [submitKind, setSubmitKind] = useState("REPLACE");
  const [customInstructions, setCustomInstructions] = useState("");

  // AI Provider & BYOK
  const [llmProvider, setLlmProvider] = useState("gemini");
  const [llmModel, setLlmModel] = useState("");
  const [customApiBase, setCustomApiBase] = useState("");
  const [apiKey, setApiKey] = useState("");

  // Telegram Notifications
  const [telegramEnabled, setTelegramEnabled] = useState(false);
  const [telegramBotToken, setTelegramBotToken] = useState("");
  const [telegramChatId, setTelegramChatId] = useState("");

  // Global TM
  const [globalTmEnabled, setGlobalTmEnabled] = useState(false);

  useEffect(() => {
    if (project) {
      setName(project.name);
      setDescription(project.description || "");
      setSourceLang(project.source_language);
      setTargetLang(project.target_language);
      setSubmitKind(project.submit_kind);
      setCustomInstructions(project.custom_instructions || "");

      setLlmProvider(project.llm_provider || "gemini");
      setLlmModel(project.llm_model || "");
      setCustomApiBase(project.custom_api_base || "");

      setTelegramEnabled(project.telegram_notifications_enabled || false);
      setTelegramBotToken(project.telegram_bot_token || "");
      setTelegramChatId(project.telegram_chat_id || "");

      setGlobalTmEnabled(project.global_tm_enabled || false);
    }
  }, [project]);

  const handleProviderChange = (newProvider: string) => {
    setLlmProvider(newProvider);
    if (newProvider === "ollama") {
      setCustomApiBase("http://localhost:11434/v1");
      setLlmModel("qwen2.5:7b");
    } else if (newProvider === "vllm") {
      setCustomApiBase("http://localhost:8000/v1");
      setLlmModel("Qwen/Qwen2.5-7B-Instruct");
    } else if (newProvider === "openai") {
      setCustomApiBase("");
      setLlmModel("gpt-4o-mini");
    } else if (newProvider === "anthropic") {
      setCustomApiBase("");
      setLlmModel("claude-3-5-sonnet-20241022");
    } else if (newProvider === "deepseek") {
      setCustomApiBase("https://api.deepseek.com/v1");
      setLlmModel("deepseek-chat");
    } else {
      setCustomApiBase("");
      setLlmModel("gemini-2.0-flash");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload: any = {
        name: name.trim(),
        description: description.trim() || undefined,
        source_language: sourceLang,
        target_language: targetLang,
        submit_kind: submitKind as any,
        custom_instructions: customInstructions.trim() || undefined,
        llm_provider: llmProvider,
        llm_model: llmModel.trim() || undefined,
        custom_api_base: customApiBase.trim() || undefined,
        telegram_notifications_enabled: telegramEnabled,
        telegram_bot_token: telegramBotToken.trim() || undefined,
        telegram_chat_id: telegramChatId.trim() || undefined,
        global_tm_enabled: globalTmEnabled,
      };

      if (apiKey.trim()) {
        payload.api_key = apiKey.trim();
      }

      await projectService.updateProject(resolvedParams.id, payload);

      toast.success("Settings saved successfully!");
      router.push(`/projects/${resolvedParams.id}`);
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container py-24 flex flex-col items-center justify-center gap-3">
        <div className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          Loading Settings...
        </div>
      </div>
    );
  }

  return (
    <div className="pt-16 min-h-screen">
      <DemoBanner />
      <div className="container max-w-2xl py-8 space-y-6">
        <div>
          <Link
            href={`/projects/${resolvedParams.id}`}
            className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground hover:underline mb-3 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Project
          </Link>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-foreground text-background border-2 border-border shadow-hard flex items-center justify-center shrink-0">
              <Settings className="h-5 w-5 text-background" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-foreground font-[family-name:var(--font-space-grotesk)]">
              Project Settings
            </h1>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          {/* Section 1: Project Info */}
          <div className="border-2 border-border bg-card p-6 space-y-4 shadow-hard">
            <h3 className="font-mono text-xs font-bold text-foreground uppercase tracking-wider">
              [01] Project Information
            </h3>

            <div className="space-y-1.5">
              <label className="font-mono text-[11px] font-bold uppercase text-foreground">
                Project Name
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="h-10 text-xs font-mono border-2 border-border rounded-none shadow-hard"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-[11px] font-bold uppercase text-foreground">
                Description
              </label>
              <Textarea
                value={description}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                  setDescription(e.target.value)
                }
                rows={2}
                className="text-xs font-mono border-2 border-border rounded-none shadow-hard"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="font-mono text-[11px] font-bold uppercase text-foreground">
                  Source Language
                </label>
                <Input
                  value={sourceLang}
                  onChange={(e) => setSourceLang(e.target.value)}
                  className="h-10 text-xs font-mono border-2 border-border rounded-none shadow-hard"
                />
              </div>
              <div className="space-y-1.5">
                <label className="font-mono text-[11px] font-bold uppercase text-foreground">
                  Target Language
                </label>
                <Input
                  value={targetLang}
                  onChange={(e) => setTargetLang(e.target.value)}
                  className="h-10 text-xs font-mono border-2 border-border rounded-none shadow-hard"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-[11px] font-bold uppercase text-foreground">
                Translation Output Mode
              </label>
              <select
                className="input h-10 w-full font-mono text-xs border-2 border-border bg-input px-3 rounded-none shadow-hard"
                value={submitKind}
                onChange={(e) => setSubmitKind(e.target.value)}
              >
                <option value="REPLACE">
                  TARGET LANGUAGE ONLY (Replace Original Text)
                </option>
                <option value="APPEND_TEXT">
                  INLINE DUAL LANGUAGE (Append Translated Text)
                </option>
                <option value="APPEND_BLOCK">
                  BILINGUAL PARAGRAPH (Original + Target Paragraph)
                </option>
              </select>
            </div>
          </div>

          {/* Section 2: AI Provider & BYOK */}
          <div className="border-2 border-border bg-card p-6 space-y-4 shadow-hard">
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-primary" />
              <h3 className="font-mono text-xs font-bold text-foreground uppercase tracking-wider">
                [02] AI Provider & BYOK Credentials
              </h3>
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-[11px] font-bold uppercase text-foreground">
                LLM Provider
              </label>
              <select
                className="input h-10 w-full font-mono text-xs border-2 border-border bg-input px-3 rounded-none shadow-hard"
                value={llmProvider}
                onChange={(e) => handleProviderChange(e.target.value)}
              >
                <option value="gemini">Google Gemini (Default)</option>
                <option value="openai">
                  OpenAI (GPT-4o / GPT-4o-mini / o3-mini)
                </option>
                <option value="anthropic">
                  Anthropic Claude (3.5 Sonnet / Haiku)
                </option>
                <option value="deepseek">DeepSeek (V3 / R1)</option>
                <option value="ollama">Ollama (100% Local & Free)</option>
                <option value="vllm">
                  vLLM (Local High-Throughput Inference)
                </option>
                <option value="qwen_nvidia">NVIDIA NIM (Qwen 72B)</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="font-mono text-[11px] font-bold uppercase text-foreground">
                  Model Name
                </label>
                <Input
                  value={llmModel}
                  onChange={(e) => setLlmModel(e.target.value)}
                  placeholder="e.g. gpt-4o-mini, qwen2.5:7b"
                  className="h-10 text-xs font-mono border-2 border-border rounded-none shadow-hard"
                />
              </div>
              <div className="space-y-1.5">
                <label className="font-mono text-[11px] font-bold uppercase text-foreground">
                  Custom Base URL
                </label>
                <Input
                  value={customApiBase}
                  onChange={(e) => setCustomApiBase(e.target.value)}
                  placeholder="Leave blank for cloud defaults"
                  className="h-10 text-xs font-mono border-2 border-border rounded-none shadow-hard"
                />
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between">
                <label className="font-mono text-[11px] font-bold uppercase text-foreground flex items-center gap-1">
                  <Lock className="h-3.5 w-3.5 text-primary" /> Custom API Key
                  (BYOK)
                </label>
                {project?.has_custom_api_key && (
                  <span className="font-mono text-[10px] text-accent-foreground dark:text-accent font-bold">
                    Encrypted: {project.masked_api_key}
                  </span>
                )}
              </div>
              <Input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={
                  project?.has_custom_api_key
                    ? "Enter new key to overwrite encrypted key..."
                    : "Enter provider API key (Encrypted with Fernet)..."
                }
                className="h-10 text-xs font-mono border-2 border-border rounded-none shadow-hard"
              />
              <p className="font-mono text-[10px] text-muted-foreground">
                Keys are encrypted symmetrically at rest and never leak into
                logs or task arguments.
              </p>
            </div>
          </div>

          {/* Section 3: Telegram Notifications */}
          <div className="border-2 border-border bg-card p-6 space-y-4 shadow-hard">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Send className="h-4 w-4 text-primary" />
                <div>
                  <h3 className="font-mono text-xs font-bold text-foreground uppercase tracking-wider">
                    [03] Telegram Notifications
                  </h3>
                  <p className="font-mono text-xs text-muted-foreground">
                    Receive job completion and error alerts directly in
                    Telegram.
                  </p>
                </div>
              </div>
              <CSwitch
                checked={telegramEnabled}
                onChange={(v) => setTelegramEnabled(v)}
              />
            </div>

            {telegramEnabled && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t-2 border-border">
                <div className="space-y-1.5">
                  <label className="font-mono text-[11px] font-bold uppercase text-foreground">
                    Bot Token
                  </label>
                  <Input
                    value={telegramBotToken}
                    onChange={(e) => setTelegramBotToken(e.target.value)}
                    placeholder="e.g. 123456:ABC-DEF1234..."
                    className="h-10 text-xs font-mono border-2 border-border rounded-none shadow-hard"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-mono text-[11px] font-bold uppercase text-foreground">
                    Chat ID
                  </label>
                  <Input
                    value={telegramChatId}
                    onChange={(e) => setTelegramChatId(e.target.value)}
                    placeholder="e.g. 987654321"
                    className="h-10 text-xs font-mono border-2 border-border rounded-none shadow-hard"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Section 4: Global TM */}
          <div className="border-2 border-border bg-card p-6 space-y-4 shadow-hard">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-primary" />
                <div>
                  <h3 className="font-mono text-xs font-bold text-foreground uppercase tracking-wider">
                    [04] Global Translation Memory
                  </h3>
                  <p className="font-mono text-xs text-muted-foreground">
                    Share and recall verified segments across all projects.
                  </p>
                </div>
              </div>
              <CSwitch
                checked={globalTmEnabled}
                onChange={(v) => setGlobalTmEnabled(v)}
              />
            </div>
          </div>

          {/* Section 5: Custom Style Instructions */}
          <div className="border-2 border-border bg-card p-6 space-y-3 shadow-hard">
            <label className="font-mono text-xs font-bold text-foreground uppercase tracking-wider block">
              [05] Custom Style & Tone Instructions
            </label>
            <Textarea
              value={customInstructions}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                setCustomInstructions(e.target.value)
              }
              rows={3}
              placeholder="e.g. Gunakan gaya bahasa novel fantasi yang santai, terjemahkan kata ganti sesuai hierarki..."
              className="text-xs font-mono border-2 border-border rounded-none shadow-hard"
            />
          </div>

          {/* Buttons */}
          <div className="pt-2 flex justify-end gap-3 font-mono">
            <Button
              asChild
              type="button"
              variant="outline"
              className="text-xs font-bold uppercase border-2 border-border"
            >
              <Link href={`/projects/${resolvedParams.id}`}>Cancel</Link>
            </Button>
            <Button
              type="submit"
              disabled={saving}
              variant="default"
              className="text-xs font-bold uppercase gap-2 border-2 border-border shadow-hard"
            >
              {saving ? "Saving..." : "Save Settings ->"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
