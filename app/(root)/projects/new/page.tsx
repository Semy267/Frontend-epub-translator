"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, BookPlus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Textarea from "@/components/ui/textarea";
import { projectService } from "@/services/projectService";
import { toast } from "sonner";

export default function NewProjectPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sourceLang, setSourceLang] = useState("English");
  const [targetLang, setTargetLang] = useState("Indonesian");
  const [submitKind, setSubmitKind] = useState("REPLACE");
  const [customInstructions, setCustomInstructions] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Project name is required");
      return;
    }

    setLoading(true);
    try {
      const project = await projectService.createProject({
        name: name.trim(),
        description: description.trim() || undefined,
        source_language: sourceLang,
        target_language: targetLang,
        submit_kind: submitKind,
        custom_instructions: customInstructions.trim() || undefined,
      });

      toast.success("Project created! Now upload your EPUB.");
      router.push(`/projects/${project.id}`);
    } catch (err: any) {
      toast.error("Failed to create project");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container max-w-2xl py-8 pt-20 space-y-6">
      <div>
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-3 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to projects
        </Link>
        <div className="flex items-center gap-2.5">
          <BookPlus className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold text-foreground tracking-tight">
            Create Translation Project
          </h1>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-border bg-card p-6 space-y-5"
      >
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">
            Project Name <span className="text-rose-500">*</span>
          </label>
          <Input
            placeholder="e.g. Harry Potter and the Sorcerer's Stone"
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
            placeholder="Optional project notes or summary..."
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
            Custom Translation Instructions
          </label>
          <Textarea
            placeholder="e.g. Translate naturally into literary Indonesian. Maintain character tone."
            value={customInstructions}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              setCustomInstructions(e.target.value)
            }
            rows={3}
          />
        </div>

        <div className="pt-2 flex justify-end gap-3">
          <Link href="/projects">
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </Link>
          <Button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create & Next"}
          </Button>
        </div>
      </form>
    </div>
  );
}
