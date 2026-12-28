"use client";

import Link from "next/link";
import { BookOpen, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ReaderToolbar } from "./reader-toolbar";
import { ReaderChapter } from "./reader-chapter";
import { ReaderPanels } from "./reader-panels";
import { ReaderRevisionDialog } from "./reader-revision-dialog";
import { ReaderIllustrationDialog } from "./reader-illustration-dialog";
import { useReaderController } from "./use-reader-controller";

export function NovelReader({
  projectId,
  prefetchedChapterId,
}: {
  projectId: string;
  prefetchedChapterId?: string;
}) {
  const reader = useReaderController({ projectId, prefetchedChapterId });
  const { project, chapters, loadingProject, loadingChapters } = reader;
  if (loadingProject || loadingChapters) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          Opening Novel Reader...
        </p>
      </div>
    );
  }

  if (!project || !chapters.length) {
    return (
      <div className="container py-24 text-center space-y-4">
        <BookOpen className="h-10 w-10 mx-auto text-muted-foreground" />
        <h2 className="text-xl font-bold">No readable chapters yet</h2>
        <p className="text-sm text-muted-foreground">
          Upload an EPUB in this project first to open the novel reader.
        </p>
        <Button asChild>
          <Link href={`/projects/${projectId}`}>Back to Project</Link>
        </Button>
      </div>
    );
  }

  const openReader = { ...reader, project };
  return (
    <div
      className={cn(
        "min-h-screen pt-16 transition-colors duration-200",
        reader.themeStyle.bg,
      )}
    >
      <ReaderToolbar reader={openReader} />
      <ReaderChapter reader={openReader} />
      <ReaderPanels reader={openReader} />
      <ReaderRevisionDialog reader={openReader} />
      <ReaderIllustrationDialog reader={openReader} />
    </div>
  );
}
