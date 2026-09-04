"use client";

import { use, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  ArrowLeft,
  Eye,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { projectService } from "@/services/projectService";
import { ChunkEditor } from "@/components/module/project/chunk-editor";

export default function ChapterPreviewPage({
  params,
}: {
  params: Promise<{ id: string; chapterId: string }>;
}) {
  const resolvedParams = use(params);

  const {
    data: preview,
    isLoading,
    error,
  } = useQuery<IChapterPreview>({
    queryKey: ["chapterPreview", resolvedParams.id, resolvedParams.chapterId],
    queryFn: () =>
      projectService.previewChapter(
        resolvedParams.id,
        resolvedParams.chapterId,
      ),
  });

  const [activeTab, setActiveTab] = useState<"editor" | "visual">("editor");

  if (isLoading) {
    return (
      <div className="container py-20 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !preview) {
    return (
      <div className="container py-20 text-center text-muted-foreground">
        Failed to load chapter preview.
      </div>
    );
  }

  return (
    <div className="container py-8 pt-20 space-y-6 max-w-6xl">
      <div>
        <Link
          href={`/projects/${resolvedParams.id}`}
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-3 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to project details
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Eye className="h-6 w-6 text-primary shrink-0" />
            <div>
              <h1 className="text-xl font-bold text-foreground tracking-tight">
                {preview.title || "Chapter Preview"}
              </h1>
              <p className="text-xs text-muted-foreground">
                Post-edit segments, inspect revision audit trails, and review
                formatted output.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-lg border border-border bg-secondary/40 p-1">
              <button
                type="button"
                onClick={() => setActiveTab("editor")}
                className={cn(
                  "px-3 py-1 text-xs font-medium rounded-md transition-colors",
                  activeTab === "editor"
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                Chunk Editor
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("visual")}
                className={cn(
                  "px-3 py-1 text-xs font-medium rounded-md transition-colors",
                  activeTab === "visual"
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                Visual Reader
              </button>
            </div>

            {preview.translation_available ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <CheckCircle2 className="h-3.5 w-3.5" /> Translated
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-600 dark:text-amber-400 border border-amber-500/20">
                <AlertCircle className="h-3.5 w-3.5" /> Untranslated
              </span>
            )}
          </div>
        </div>
      </div>

      {activeTab === "editor" ? (
        <ChunkEditor
          projectId={resolvedParams.id}
          chapterId={resolvedParams.chapterId}
          chapterTitle={preview.title}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-border bg-card p-6 space-y-3">
            <div className="pb-3 border-b border-border font-semibold text-sm text-foreground flex items-center justify-between">
              <span>Original Content</span>
              <span className="text-xs font-normal text-muted-foreground">
                Source EPUB
              </span>
            </div>
            <div
              className="prose dark:prose-invert prose-sm max-w-none overflow-y-auto max-h-[650px] pr-2 custom-scrollbar"
              dangerouslySetInnerHTML={{
                __html:
                  preview.original_html ||
                  "<p class='text-muted-foreground'>No content found.</p>",
              }}
            />
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 space-y-3">
            <div className="pb-3 border-b border-border font-semibold text-sm text-foreground flex items-center justify-between">
              <span>Translated Content</span>
              <span className="text-xs font-normal text-muted-foreground">
                Output EPUB
              </span>
            </div>
            {preview.translation_available && preview.translated_html ? (
              <div
                className="prose dark:prose-invert prose-sm max-w-none overflow-y-auto max-h-[650px] pr-2 custom-scrollbar"
                dangerouslySetInnerHTML={{ __html: preview.translated_html }}
              />
            ) : (
              <div className="py-20 text-center text-muted-foreground text-xs space-y-2">
                <p>
                  Translation has not been run or completed for this project.
                </p>
                <p className="text-muted-foreground/60">
                  Start the translation from the project page to view translated
                  output here.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
