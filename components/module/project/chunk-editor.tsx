"use client";

import { useState } from "react";
import {
  Edit3,
  History,
  Check,
  X,
  Hammer,
  Loader2,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Textarea from "@/components/ui/textarea";
import CDialog from "@/components/shared/custome/c-dialog";
import {
  useGetChapterChunks,
  useReviseChunk,
  useGetChunkRevisions,
  useRecompileProject,
} from "@/services/revisionService";
import { projectService } from "@/services/projectService";
import { toast } from "sonner";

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
  const { chunks, isLoading, refetch } = useGetChapterChunks(
    projectId,
    chapterId,
  );
  const reviseMutation = useReviseChunk(projectId, chapterId);
  const recompileMutation = useRecompileProject();

  const [editingChunkId, setEditingChunkId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [editComment, setEditComment] = useState("");

  const [historyChunkId, setHistoryChunkId] = useState<string | null>(null);
  const { revisions, isLoading: loadingRevisions } = useGetChunkRevisions(
    projectId,
    chapterId,
    historyChunkId,
  );

  const startEdit = (chunk: IChunkDetail) => {
    setEditingChunkId(chunk.id);
    setEditText(chunk.active_text || chunk.translated_text || "");
    setEditComment("");
  };

  const cancelEdit = () => {
    setEditingChunkId(null);
    setEditText("");
    setEditComment("");
  };

  const handleSaveRevision = async (chunkId: string) => {
    if (!editText.trim()) {
      toast.error("Translated text cannot be empty");
      return;
    }

    try {
      await reviseMutation.mutateAsync({
        chunkId,
        revisedText: editText.trim(),
        comment: editComment.trim() || undefined,
      });
      toast.success("Revision saved successfully!");
      setEditingChunkId(null);
      refetch();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Failed to save revision");
    }
  };

  const handleRecompile = async () => {
    try {
      toast.info("Recompiling EPUB with active human revisions...");
      await recompileMutation.mutateAsync(projectId);
      toast.success("EPUB successfully recompiled! Ready for download.");
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Failed to recompile EPUB");
    }
  };

  const handleDownload = () => {
    const url = projectService.getDownloadUrl(projectId);
    window.open(url, "_blank");
  };

  const getStatusBadge = (status: string, qualityStatus?: string) => {
    if (status === "REFUSED" || qualityStatus === "REFUSED") {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
          <ShieldAlert className="h-3 w-3" /> Refused (Source Kept)
        </span>
      );
    }
    if (qualityStatus === "FLAGGED") {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
          <AlertTriangle className="h-3 w-3" /> Flagged Quality
        </span>
      );
    }
    if (status === "COMPLETED") {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
          <CheckCircle2 className="h-3 w-3" /> Completed
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-secondary text-muted-foreground border border-border">
        {status}
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="py-20 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-border bg-card">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Bilingual Post-Editor & Audit Trail
          </h2>
          <p className="text-xs text-muted-foreground">
            Edit translated segments directly. AI baseline remains immutable
            while your revisions take precedence in EPUB output.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={handleRecompile}
            disabled={recompileMutation.isPending}
            className="gap-1.5 text-xs"
          >
            {recompileMutation.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Hammer className="h-3.5 w-3.5" />
            )}
            Recompile EPUB
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleDownload}
            className="gap-1.5 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Download
          </Button>
        </div>
      </div>

      {chunks.length === 0 ? (
        <div className="p-12 text-center border border-dashed border-border rounded-xl text-muted-foreground text-sm">
          No chunks found for this chapter. Chunks are generated automatically
          when translation starts.
        </div>
      ) : (
        <div className="space-y-4">
          {chunks.map((chunk) => {
            const isEditing = editingChunkId === chunk.id;
            const activeText = chunk.active_text || chunk.translated_text || "";

            return (
              <div
                key={chunk.id}
                className="rounded-xl border border-border bg-card p-5 space-y-4 shadow-2xs hover:border-primary/40 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 border-b border-border/50 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-secondary text-foreground">
                      Chunk #{chunk.chunk_index + 1}
                    </span>
                    {getStatusBadge(chunk.status, chunk.quality_status)}
                    {chunk.has_revisions && (
                      <span className="text-[11px] font-mono text-primary font-medium">
                        Rev v{chunk.latest_revision_number}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {chunk.has_revisions && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setHistoryChunkId(chunk.id)}
                        className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground gap-1"
                      >
                        <History className="h-3.5 w-3.5" />
                        Audit Trail
                      </Button>
                    )}
                    {!isEditing && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => startEdit(chunk)}
                        className="h-7 px-2.5 text-xs gap-1"
                      >
                        <Edit3 className="h-3 w-3" /> Edit
                      </Button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  {/* Source Column */}
                  <div className="space-y-1.5 p-3 rounded-lg bg-secondary/30 border border-border/40">
                    <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
                      Original Source
                    </span>
                    <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                      {chunk.source_text}
                    </p>
                  </div>

                  {/* Translated / Active Column */}
                  <div className="space-y-1.5 p-3 rounded-lg bg-secondary/20 border border-border/40">
                    <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
                      {chunk.has_revisions ? "Human Revised" : "Translation"}
                    </span>

                    {isEditing ? (
                      <div className="space-y-3 pt-1">
                        <Textarea
                          value={editText}
                          onChange={(e: any) => setEditText(e.target.value)}
                          rows={4}
                          className="w-full text-sm leading-relaxed"
                          placeholder="Enter revised Indonesian translation..."
                        />
                        <input
                          type="text"
                          value={editComment}
                          onChange={(e) => setEditComment(e.target.value)}
                          placeholder="Revision comment / rationale (optional)"
                          className="input text-xs h-8 w-full"
                        />
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={cancelEdit}
                            className="h-7 text-xs"
                          >
                            <X className="h-3.5 w-3.5 mr-1" /> Cancel
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleSaveRevision(chunk.id)}
                            disabled={reviseMutation.isPending}
                            className="h-7 text-xs"
                          >
                            {reviseMutation.isPending ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
                            ) : (
                              <Check className="h-3.5 w-3.5 mr-1" />
                            )}
                            Save Revision
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                        {activeText || (
                          <span className="text-muted-foreground italic text-xs">
                            No translation generated yet
                          </span>
                        )}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Revision History Modal */}
      <CDialog
        open={!!historyChunkId}
        onClose={() => setHistoryChunkId(null)}
        title="Revision Audit History"
      >
        <div className="space-y-4 pt-2">
          {loadingRevisions ? (
            <div className="py-8 flex justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : revisions.length === 0 ? (
            <p className="text-xs text-muted-foreground py-4 text-center">
              No historical revisions for this chunk.
            </p>
          ) : (
            <div className="divide-y divide-border space-y-3">
              {revisions.map((rev) => (
                <div key={rev.id} className="pt-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-primary font-mono">
                      Revision v{rev.revision_number} ({rev.editor_type})
                    </span>
                    <span className="text-muted-foreground">
                      {new Date(rev.created_at).toLocaleString()}
                    </span>
                  </div>
                  {rev.comment && (
                    <p className="text-xs italic text-muted-foreground">
                      Note: "{rev.comment}"
                    </p>
                  )}
                  <div className="p-2.5 rounded bg-secondary/40 border border-border text-xs text-foreground whitespace-pre-wrap">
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
