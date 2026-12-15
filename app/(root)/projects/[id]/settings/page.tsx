"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Settings, Send, Database } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Textarea from "@/components/ui/textarea";
import { CSwitch } from "@/components/shared/custome/c-switcher";
import { useGetProject, useUpdateProject } from "@/services/projectService";
import { DemoBanner } from "@/components/shared/demo-banner";
import { toast } from "sonner";

export default function ProjectSettingsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { updateProject, isLoading: saving } = useUpdateProject();

  const { project, isLoading } = useGetProject(resolvedParams.id);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sourceLang, setSourceLang] = useState("English");
  const [targetLang, setTargetLang] = useState("Indonesian");
  const [submitKind, setSubmitKind] = useState("REPLACE");
  const [customInstructions, setCustomInstructions] = useState("");

  // Telegram Notifications
  const [telegramEnabled, setTelegramEnabled] = useState(false);
  const [telegramBotToken, setTelegramBotToken] = useState("");
  const [telegramChatId, setTelegramChatId] = useState("");

  // Global TM
  const [globalTmEnabled, setGlobalTmEnabled] = useState(false);
  const [storyContext, setStoryContext] = useState("");

  useEffect(() => {
    if (project) {
      setName(project.name);
      setDescription(project.description || "");
      setSourceLang(project.source_language);
      setTargetLang(project.target_language);
      setSubmitKind(project.submit_kind);
      setCustomInstructions(project.custom_instructions || "");
      setStoryContext(project.story_context || "");

      setTelegramEnabled(project.telegram_notifications_enabled || false);
      setTelegramBotToken(project.telegram_bot_token || "");
      setTelegramChatId(project.telegram_chat_id || "");

      setGlobalTmEnabled(project.global_tm_enabled || false);
    }
  }, [project]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const payload: any = {
        name: name.trim(),
        description: description.trim() || undefined,
        source_language: sourceLang,
        target_language: targetLang,
        submit_kind: submitKind as any,
        custom_instructions: customInstructions.trim() || undefined,
        story_context: storyContext.trim() || undefined,
        telegram_notifications_enabled: telegramEnabled,
        telegram_bot_token: telegramBotToken.trim() || undefined,
        telegram_chat_id: telegramChatId.trim() || undefined,
        global_tm_enabled: globalTmEnabled,
      };

      await updateProject({
        id: resolvedParams.id,
        data: payload,
      });

      router.push(`/projects/${resolvedParams.id}`);
    } catch {
      // Error handled globally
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

          {/* Section 2: Telegram Notifications */}
          <div className="border-2 border-border bg-card p-6 space-y-4 shadow-hard">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Send className="h-4 w-4 text-primary" />
                <div>
                  <h3 className="font-mono text-xs font-bold text-foreground uppercase tracking-wider">
                    [02] Telegram Notifications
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

          {/* Section 3: Global TM */}
          <div className="border-2 border-border bg-card p-6 space-y-4 shadow-hard">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-primary" />
                <div>
                  <h3 className="font-mono text-xs font-bold text-foreground uppercase tracking-wider">
                    [03] Global Translation Memory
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

          {/* Section 4: Custom Style Instructions */}
          <div className="border-2 border-border bg-card p-6 space-y-3 shadow-hard">
            <label className="font-mono text-xs font-bold text-foreground uppercase tracking-wider block">
              [04] Custom Style & Tone Instructions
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

          {/* Section 5: Story Context (Story Bible) */}
          <div className="border-2 border-border bg-card p-6 space-y-2 shadow-hard">
            <label className="font-mono text-xs font-bold text-foreground uppercase tracking-wider block">
              [05] Story Bible &amp; Character Context
            </label>
            <p className="font-mono text-[11px] text-muted-foreground">
              Automatically generated by AI before translation begins (or
              customize it manually) so tone, pronouns, and plot stay consistent
              across chapters.
            </p>
            <Textarea
              value={storyContext}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                setStoryContext(e.target.value)
              }
              rows={5}
              placeholder="Leave blank to let AI analyze the first chapters automatically when translation starts..."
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
