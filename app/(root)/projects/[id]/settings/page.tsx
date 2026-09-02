"use client";

import { use, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Textarea from "@/components/ui/textarea";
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

  useEffect(() => {
    if (project) {
      setName(project.name);
      setDescription(project.description || "");
      setSourceLang(project.source_language);
      setTargetLang(project.target_language);
      setSubmitKind(project.submit_kind);
      setCustomInstructions(project.custom_instructions || "");
    }
  }, [project]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      await projectService.updateProject(resolvedParams.id, {
        name: name.trim(),
        description: description.trim() || undefined,
        source_language: sourceLang,
        target_language: targetLang,
        submit_kind: submitKind as any,
        custom_instructions: customInstructions.trim() || undefined,
      });

      toast.success("Settings saved!");
      router.push(`/projects/${resolvedParams.id}`);
    } catch (err) {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container py-20 text-center">Loading settings...</div>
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
            Translation Settings
          </h1>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-border bg-card p-6 space-y-5"
      >
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">
            Project Name
          </label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Source Language
            </label>
            <Input
              value={sourceLang}
              onChange={(e) => setSourceLang(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Target Language
            </label>
            <Input
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">
            Translation Output Mode
          </label>
          <select
            className="input w-full"
            value={submitKind}
            onChange={(e) => setSubmitKind(e.target.value)}
          >
            <option value="REPLACE">
              Indonesian Only (Replace original text)
            </option>
            <option value="APPEND_TEXT">
              Inline Dual Language (Append translated text)
            </option>
            <option value="APPEND_BLOCK">
              Bilingual Paragraph (Original paragraph + Indonesian paragraph)
            </option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">
            Custom Instructions
          </label>
          <Textarea
            value={customInstructions}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              setCustomInstructions(e.target.value)
            }
            rows={3}
          />
        </div>

        <div className="pt-2 flex justify-end gap-3">
          <Link href={`/projects/${resolvedParams.id}`}>
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </Link>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Settings"}
          </Button>
        </div>
      </form>
    </div>
  );
}
