"use client";

import { ProjectIntegrationSettings } from "./project-integration-settings";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Textarea from "@/components/ui/textarea";
import { useGetProject, useUpdateProject } from "@/services/projectService";
import { DemoBanner } from "@/components/shared/demo-banner";

export default function ProjectSettings({ projectId }: { projectId: string }) {
  const router = useRouter();
  const { updateProject, isLoading: saving } = useUpdateProject();

  const { project, isLoading } = useGetProject(projectId);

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
        id: projectId,
        data: payload,
      });

      router.push(`/projects/${projectId}`);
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
            href={`/projects/${projectId}`}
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

          <ProjectIntegrationSettings
            telegramEnabled={telegramEnabled}
            setTelegramEnabled={setTelegramEnabled}
            telegramBotToken={telegramBotToken}
            setTelegramBotToken={setTelegramBotToken}
            telegramChatId={telegramChatId}
            setTelegramChatId={setTelegramChatId}
            globalTmEnabled={globalTmEnabled}
            setGlobalTmEnabled={setGlobalTmEnabled}
          />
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
              <Link href={`/projects/${projectId}`}>Cancel</Link>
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
