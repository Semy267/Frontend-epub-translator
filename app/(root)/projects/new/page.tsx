"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, BookPlus, ArrowRight, ImageIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Textarea from "@/components/ui/textarea";
import { CSwitch } from "@/components/shared/custome/c-switcher";
import { useCreateProject } from "@/services/projectService";
import { DemoBanner } from "@/components/shared/demo-banner";
import { toast } from "sonner";

export default function NewProjectPage() {
  const router = useRouter();
  const { createProject, isLoading: loading } = useCreateProject();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sourceLang, setSourceLang] = useState("English");
  const [targetLang, setTargetLang] = useState("Indonesian");
  const [submitKind, setSubmitKind] = useState("REPLACE");
  const [customInstructions, setCustomInstructions] = useState("");
  const [translateIllustrations, setTranslateIllustrations] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Project name is required");
      return;
    }

    try {
      const project = await createProject({
        name: name.trim(),
        description: description.trim() || undefined,
        source_language: sourceLang,
        target_language: targetLang,
        submit_kind: submitKind,
        custom_instructions: customInstructions.trim() || undefined,
        translate_illustrations: translateIllustrations,
      });

      router.push(`/projects/${project.id}`);
    } catch {
      // Error handled globally
    }
  };

  return (
    <div className="pt-16 min-h-screen">
      <DemoBanner />
      <div className="container max-w-2xl py-8 space-y-6">
        <div>
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground hover:underline mb-3 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Projects
          </Link>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-foreground text-background border-2 border-border shadow-hard flex items-center justify-center shrink-0">
              <BookPlus className="h-5 w-5 text-background" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-foreground font-[family-name:var(--font-space-grotesk)]">
              Create Translation Project
            </h1>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="border-2 border-border bg-card p-6 space-y-5 shadow-hard"
        >
          <div className="space-y-1.5">
            <label className="font-mono text-[11px] font-bold uppercase text-foreground">
              Project Name <span className="text-accent-coral">*</span>
            </label>
            <Input
              placeholder="e.g. Harry Potter and the Sorcerer's Stone"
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
              placeholder="Optional project notes or summary..."
              value={description}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                setDescription(e.target.value)
              }
              rows={2}
              className="text-xs font-mono border-2 border-border rounded-none shadow-hard"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

          <div className="space-y-1.5">
            <label className="font-mono text-[11px] font-bold uppercase text-foreground">
              Custom Translation Instructions
            </label>
            <Textarea
              placeholder="e.g. Translate naturally into literary Indonesian. Maintain character tone."
              value={customInstructions}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                setCustomInstructions(e.target.value)
              }
              rows={3}
              className="text-xs font-mono border-2 border-border rounded-none shadow-hard"
            />
          </div>

          <div className="flex items-center justify-between gap-4 p-4 border-2 border-border bg-secondary/40">
            <div className="flex items-start gap-2.5">
              <ImageIcon className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="font-mono text-xs font-bold uppercase text-foreground">
                  Translate Novel Illustrations
                </p>
                <p className="font-mono text-[11px] text-muted-foreground mt-0.5">
                  Detect and translate text inside illustrations using Vision AI
                  (you can also translate individual images anytime in the
                  reader).
                </p>
              </div>
            </div>
            <CSwitch
              checked={translateIllustrations}
              onChange={(v) => setTranslateIllustrations(v)}
            />
          </div>

          <div className="pt-2 flex justify-end gap-3 font-mono">
            <Button
              asChild
              type="button"
              variant="outline"
              className="text-xs font-bold uppercase border-2 border-border"
            >
              <Link href="/projects">Cancel</Link>
            </Button>
            <Button
              type="submit"
              disabled={loading}
              variant="default"
              className="text-xs font-bold uppercase gap-2 border-2 border-border shadow-hard"
            >
              {loading ? "Creating..." : "Create & Next"}{" "}
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
