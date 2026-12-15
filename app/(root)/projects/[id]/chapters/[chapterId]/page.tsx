"use client";

import { use, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Eye,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useGetChapterPreview } from "@/services/projectService";
import { ChunkEditor } from "@/components/module/project/chunk-editor";
import { DemoBanner } from "@/components/shared/demo-banner";

export default function ChapterPreviewPage({
  params,
}: {
  params: Promise<{ id: string; chapterId: string }>;
}) {
  const resolvedParams = use(params);

  const { preview, isLoading, error } = useGetChapterPreview(
    resolvedParams.id,
    resolvedParams.chapterId,
  );

  const [activeTab, setActiveTab] = useState<"editor" | "visual">("editor");

  if (isLoading) {
    return (
      <div className="container py-24 flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          Loading Chapter Preview...
        </p>
      </div>
    );
  }

  if (error || !preview) {
    return (
      <div className="container py-20 text-center font-mono text-xs uppercase text-muted-foreground">
        Failed to load chapter preview.
      </div>
    );
  }

  return (
    <div className="pt-16 min-h-screen">
      <DemoBanner />
      <div className="container py-8 space-y-6">
        {/* Breadcrumb & Navigation */}
        <div>
          <Link
            href={`/projects/${resolvedParams.id}`}
            className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground hover:underline mb-3 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Project Details
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-foreground text-background border-2 border-border shadow-hard flex items-center justify-center shrink-0">
                <Eye className="h-5 w-5 text-background" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-foreground font-[family-name:var(--font-space-grotesk)]">
                  {preview.title || "Chapter Preview"}
                </h1>
                <p className="font-mono text-xs text-muted-foreground">
                  Post-edit segments, inspect revision audit trails, and review
                  formatted output.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href={`/projects/${resolvedParams.id}/read?chapterId=${resolvedParams.chapterId}`}
                className="px-3 py-2 text-xs font-mono font-bold uppercase border-2 border-border shadow-hard bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
              >
                Open Full Reader
              </Link>
              {/* Tab Selector */}
              <div className="inline-flex border-2 border-border shadow-hard bg-background divide-x-2 divide-border">
                <button
                  type="button"
                  onClick={() => setActiveTab("editor")}
                  className={cn(
                    "px-4 py-2 text-xs font-mono font-bold uppercase transition-colors",
                    activeTab === "editor"
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                  )}
                >
                  Chunk Editor
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("visual")}
                  className={cn(
                    "px-4 py-2 text-xs font-mono font-bold uppercase transition-colors",
                    activeTab === "visual"
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                  )}
                >
                  Visual Reader
                </button>
              </div>

              {preview.translation_available ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-bold uppercase bg-accent text-accent-foreground border-2 border-border shadow-hard">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Translated
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-bold uppercase bg-accent-yellow text-foreground border-2 border-border shadow-hard">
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
            <div className="border-2 border-border bg-card p-6 space-y-4 shadow-hard">
              <div className="pb-3 border-b-2 border-border font-mono font-bold text-xs uppercase text-foreground flex items-center justify-between">
                <span>Original Content</span>
                <span className="text-muted-foreground font-normal">
                  Source EPUB
                </span>
              </div>
              <div
                className="prose dark:prose-invert prose-sm max-w-none overflow-y-auto max-h-[650px] pr-2 custom-scrollbar font-mono"
                dangerouslySetInnerHTML={{
                  __html:
                    preview.original_html ||
                    "<p class='text-muted-foreground'>No content found.</p>",
                }}
              />
            </div>

            <div className="border-2 border-border bg-card p-6 space-y-4 shadow-hard">
              <div className="pb-3 border-b-2 border-border font-mono font-bold text-xs uppercase text-foreground flex items-center justify-between">
                <span>Translated Content</span>
                <span className="text-muted-foreground font-normal">
                  Output EPUB
                </span>
              </div>
              {preview.translation_available && preview.translated_html ? (
                <div
                  className="prose dark:prose-invert prose-sm max-w-none overflow-y-auto max-h-[650px] pr-2 custom-scrollbar font-mono"
                  dangerouslySetInnerHTML={{ __html: preview.translated_html }}
                />
              ) : (
                <div className="py-20 text-center font-mono text-xs uppercase tracking-wider text-muted-foreground space-y-2">
                  <p>
                    Translation has not been run or completed for this project.
                  </p>
                  <p className="text-muted-foreground/60">
                    Start translation from the project page to view translated
                    output here.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
