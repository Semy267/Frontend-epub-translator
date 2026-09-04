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
  Server,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Textarea from "@/components/ui/textarea";
import { CSwitch } from "@/components/shared/custome/c-switcher";
import { projectService } from "@/services/projectService";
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
      <div className="container py-20 text-center text-muted-foreground text-sm">
        Loading settings...
      </div>
    );
  }

  return (
    <div className="container max-w-2xl py-8 pt-20 space-y-6">
      <div>
        <Link
          href={`/projects/${resolvedParams.id}`}
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-3 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to project
        </Link>
        <div className="flex items-center gap-2.5">
          <Settings className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold text-foreground tracking-tight">
            Translation & Engine Settings
          </h1>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Basic Settings */}
        <div className="rounded-2xl border border-border bg-card p-6 space-y-4 shadow-xs">
          <h3 className="font-semibold text-sm text-foreground uppercase tracking-wider">
            Project Information
          </h3>

          <div className="space-y-2">
            <label className="text-xs font-medium text-foreground">
              Project Name
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-foreground">
              Description
            </label>
            <Textarea
              value={description}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                setDescription(e.target.value)
              }
              rows={2}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-medium text-foreground">
                Source Language
              </label>
              <Input
                value={sourceLang}
                onChange={(e) => setSourceLang(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-foreground">
                Target Language
              </label>
              <Input
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-foreground">
              Translation Output Mode
            </label>
            <select
              className="input w-full"
              value={submitKind}
              onChange={(e) => setSubmitKind(e.target.value)}
            >
              <option value="REPLACE">
                Target Language Only (Replace original text)
              </option>
              <option value="APPEND_TEXT">
                Inline Dual Language (Append translated text)
              </option>
              <option value="APPEND_BLOCK">
                Bilingual Paragraph (Original paragraph + Target paragraph)
              </option>
            </select>
          </div>
        </div>

        {/* AI Model & BYOK Provider */}
        <div className="rounded-2xl border border-border bg-card p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-primary" />
            <h3 className="font-semibold text-sm text-foreground uppercase tracking-wider">
              AI Provider & BYOK Credentials
            </h3>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-foreground">
              LLM Provider
            </label>
            <select
              className="input w-full"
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
            <div className="space-y-2">
              <label className="text-xs font-medium text-foreground">
                Model Name
              </label>
              <Input
                value={llmModel}
                onChange={(e) => setLlmModel(e.target.value)}
                placeholder="e.g. gpt-4o-mini, qwen2.5:7b"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-foreground">
                Custom Endpoint / Base URL
              </label>
              <Input
                value={customApiBase}
                onChange={(e) => setCustomApiBase(e.target.value)}
                placeholder="Leave blank for cloud defaults"
              />
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-foreground flex items-center gap-1">
                <Lock className="h-3.5 w-3.5 text-primary" /> Custom API Key
                (BYOK)
              </label>
              {project?.has_custom_api_key && (
                <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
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
            />
            <p className="text-[11px] text-muted-foreground">
              Keys are encrypted symmetrically at rest and never leak into logs
              or task arguments.
            </p>
          </div>
        </div>

        {/* Telegram Notifications */}
        <div className="rounded-2xl border border-border bg-card p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Send className="h-5 w-5 text-sky-500" />
              <div>
                <h3 className="font-semibold text-sm text-foreground uppercase tracking-wider">
                  Telegram Notifications
                </h3>
                <p className="text-xs text-muted-foreground">
                  Receive job completion and error alerts directly in Telegram.
                </p>
              </div>
            </div>
            <CSwitch
              checked={telegramEnabled}
              onChange={(v) => setTelegramEnabled(v)}
            />
          </div>

          {telegramEnabled && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-2">
                <label className="text-xs font-medium text-foreground">
                  Bot Token
                </label>
                <Input
                  value={telegramBotToken}
                  onChange={(e) => setTelegramBotToken(e.target.value)}
                  placeholder="e.g. 123456:ABC-DEF1234..."
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-foreground">
                  Chat ID
                </label>
                <Input
                  value={telegramChatId}
                  onChange={(e) => setTelegramChatId(e.target.value)}
                  placeholder="e.g. 987654321"
                />
              </div>
            </div>
          )}
        </div>

        {/* Global Translation Memory & Sharing */}
        <div className="rounded-2xl border border-border bg-card p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5 text-purple-500" />
              <div>
                <h3 className="font-semibold text-sm text-foreground uppercase tracking-wider">
                  Global Translation Memory
                </h3>
                <p className="text-xs text-muted-foreground">
                  Allow this project to read and contribute verified segments to
                  the global cross-project TM.
                </p>
              </div>
            </div>
            <CSwitch
              checked={globalTmEnabled}
              onChange={(v) => setGlobalTmEnabled(v)}
            />
          </div>
        </div>

        {/* Custom Instructions */}
        <div className="rounded-2xl border border-border bg-card p-6 space-y-3 shadow-xs">
          <label className="text-xs font-semibold text-foreground uppercase tracking-wider block">
            Custom Style & Tone Instructions
          </label>
          <Textarea
            value={customInstructions}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              setCustomInstructions(e.target.value)
            }
            rows={3}
            placeholder="e.g. Gunakan gaya bahasa novel fantasi yang santai, terjemahkan kata ganti sesuai hierarki..."
          />
        </div>

        <div className="pt-2 flex justify-end gap-3">
          <Link href={`/projects/${resolvedParams.id}`}>
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </Link>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save All Settings"}
          </Button>
        </div>
      </form>
    </div>
  );
}
