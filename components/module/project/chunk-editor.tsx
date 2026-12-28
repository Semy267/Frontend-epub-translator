"use client";

import { ChunkEditorRow } from "./chunk-editor-row";
import { useChunkEditor } from "./use-chunk-editor";

import { Hammer, Loader2, Download, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import CDialog from "@/components/shared/custome/c-dialog";

interface ChunkEditorProps {
  projectId: string;
  chapterId: string;
  chapterTitle?: string | null;
}

export function ChunkEditor({
  projectId,
  chapterId,
  chapterTitle,
}: ChunkEditorProps) {
  const editor = useChunkEditor(projectId, chapterId);
  const {
    chunks,
    isLoading,
    isRecompiling,
    handleRecompile,
    handleDownload,
    historyChunkId,
    setHistoryChunkId,
    revisions,
    loadingRevisions,
  } = editor;
  if (isLoading) {
    return (
      <div className="py-20 flex justify-center font-mono text-xs uppercase tracking-widest text-muted-foreground">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 border-2 border-border bg-card shadow-hard">
        <div>
          <h2 className="font-extrabold text-lg uppercase tracking-tight text-foreground font-[family-name:var(--font-space-grotesk)]">
            Bilingual Post-Editor & Audit Trail
          </h2>
          <p className="font-mono text-xs text-muted-foreground mt-0.5">
            Non-destructive segment editing. AI baseline remains immutable while
            revisions take precedence.
          </p>
        </div>
        <div className="flex items-center gap-2.5 font-mono">
          <Button
            size="sm"
            variant="default"
            onClick={handleRecompile}
            disabled={isRecompiling}
            className="gap-1.5 text-xs font-bold uppercase border-2 border-border shadow-hard"
          >
            {isRecompiling ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Hammer className="h-3.5 w-3.5" />
            )}
            Recompile EPUB <ArrowRight className="h-3 w-3" />
          </Button>
          <Button
            size="sm"
            variant="lime"
            onClick={handleDownload}
            className="gap-1.5 text-xs font-bold uppercase border-2 border-border shadow-hard"
          >
            <Download className="h-3.5 w-3.5" />
            Download
          </Button>
        </div>
      </div>

      {chunks.length === 0 ? (
        <div className="p-12 text-center border-2 border-dashed border-border bg-card font-mono text-xs text-muted-foreground uppercase tracking-widest shadow-hard">
          No chunks found for this chapter. Chunks are generated automatically
          when translation starts.
        </div>
      ) : (
        /* Side-by-side editorial panel with 2px borders, 6px hard shadow */
        <div className="border-2 border-border bg-card shadow-hard-lg overflow-hidden">
          {/* Column Header */}
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y-2 md:divide-y-0 md:divide-x-2 divide-border border-b-2 border-border bg-secondary font-mono text-xs font-bold uppercase tracking-wider text-foreground">
            <div className="p-3">SOURCE / ENGLISH</div>
            <div className="p-3">TRANSLATION / INDONESIAN</div>
          </div>

          {/* Chunk Rows */}
          <div className="divide-y-2 divide-border">
            {chunks.map((chunk) => (
              <ChunkEditorRow key={chunk.id} chunk={chunk} editor={editor} />
            ))}
          </div>
        </div>
      )}

      {/* Revision History Modal */}
      <CDialog
        open={!!historyChunkId}
        onClose={() => setHistoryChunkId(null)}
        title="REVISION AUDIT HISTORY"
        classNameTitle="font-mono text-sm font-bold uppercase tracking-tight"
      >
        <div className="space-y-4 pt-2">
          {loadingRevisions ? (
            <div className="py-8 flex justify-center font-mono text-xs uppercase tracking-widest text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : revisions.length === 0 ? (
            <p className="font-mono text-xs text-muted-foreground py-4 text-center uppercase">
              No historical revisions for this chunk.
            </p>
          ) : (
            <div className="space-y-3">
              {revisions.map((rev) => (
                <div
                  key={rev.id}
                  className="p-3.5 border-2 border-border bg-card shadow-hard space-y-2"
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-bold text-foreground uppercase">
                      Revision v{rev.revision_number} ({rev.editor_type})
                    </span>
                    <span className="text-muted-foreground">
                      {new Date(rev.created_at).toLocaleString()}
                    </span>
                  </div>
                  {rev.comment && (
                    <p className="font-mono text-xs italic text-muted-foreground">
                      Note: &quot;{rev.comment}&quot;
                    </p>
                  )}
                  <div className="p-2.5 bg-secondary/40 border-2 border-border font-mono text-xs text-foreground whitespace-pre-wrap">
                    {rev.revised_text}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </CDialog>
    </div>
  );
}
