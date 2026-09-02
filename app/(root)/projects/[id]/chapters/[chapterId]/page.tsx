"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  ArrowLeft,
  Eye,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { projectService } from "@/services/projectService";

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
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Eye className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold text-foreground tracking-tight">
              {preview.title || "Chapter Preview"}
            </h1>
          </div>
          {preview.translation_available ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-500 border border-emerald-500/20">
              <CheckCircle2 className="h-3.5 w-3.5" /> Translation Available
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-500 border border-amber-500/20">
              <AlertCircle className="h-3.5 w-3.5" /> Original Only (Not
              Translated Yet)
            </span>
          )}
        </div>
      </div>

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
              <p>Translation has not been run or completed for this project.</p>
              <p className="text-muted-foreground/60">
                Start the translation from the project page to view translated
                output here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
