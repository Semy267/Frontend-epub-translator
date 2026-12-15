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
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Textarea from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import CDialog from "@/components/shared/custome/c-dialog";
import {
  useGetChapterChunks,
  useReviseChunk,
  useGetChunkRevisions,
  useRecompileProject,
} from "@/services/revisionService";
import { useRetranslateChunk } from "@/services/readerService";
import { downloadProjectEpub } from "@/services/projectService";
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
  const { reviseChunk, isLoading: isRevising } = useReviseChunk(
    projectId,
    chapterId,
  );
  const { retranslateChunk, isRetranslating } = useRetranslateChunk(
    projectId,
    chapterId,
  );
  const { recompileProject, isLoading: isRecompiling } = useRecompileProject();

  const [editingChunkId, setEditingChunkId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [editComment, setEditComment] = useState("");
  const [retranslateChunkId, setRetranslateChunkId] = useState<string | null>(
    null,
  );
  const [retranslateNote, setRetranslateNote] = useState("");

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
      await reviseChunk({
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
      await recompileProject(projectId);
      toast.success("EPUB successfully recompiled! Ready for download.");
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Failed to recompile EPUB");
    }
  };

  const handleDownload = async () => {
    try {
      await downloadProjectEpub(projectId);
    } catch {
      toast.error("Failed to download translated EPUB");
    }
  };

  const getStatusBadge = (status: string, qualityStatus?: string) => {
    if (status === "REFUSED" || qualityStatus === "REFUSED") {
      return (
        <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase px-2 py-0.5 bg-accent-coral text-white border border-border">
          <ShieldAlert className="h-3 w-3" /> Refused (Source Kept)
        </span>
      );
    }
    if (qualityStatus === "FLAGGED") {
      return (
        <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase px-2 py-0.5 bg-destructive text-destructive-foreground border border-border">
          <AlertTriangle className="h-3 w-3" /> Flagged
        </span>
      );
    }
    if (status === "COMPLETED") {
      return (
        <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase px-2 py-0.5 bg-accent text-accent-foreground border border-border">
          <CheckCircle2 className="h-3 w-3" /> Done
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase px-2 py-0.5 bg-secondary text-muted-foreground border border-border">
        {status}
      </span>
    );
  };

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
            {chunks.map((chunk) => {
              const isEditing = editingChunkId === chunk.id;
              const activeText =
                chunk.active_text || chunk.translated_text || "";

              return (
                <div
                  key={chunk.id}
                  className="grid grid-cols-1 md:grid-cols-2 divide-y-2 md:divide-y-0 md:divide-x-2 divide-border transition-colors hover:bg-secondary/20"
                >
                  {/* Left Column: Source */}
                  <div className="p-4 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 bg-foreground text-background border border-border">
                        #{String(chunk.chunk_index + 1).padStart(3, "0")}
                      </span>
                      {getStatusBadge(chunk.status, chunk.quality_status)}
                    </div>
                    <p className="text-foreground text-sm leading-relaxed whitespace-pre-wrap pt-1 font-mono">
                      {chunk.source_text}
                    </p>
                  </div>

                  {/* Right Column: Translation */}
                  <div
                    className={`p-4 space-y-3 transition-colors ${
                      isEditing ? "bg-accent-yellow/20" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-border/40 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-bold uppercase text-muted-foreground">
                          {chunk.has_revisions
                            ? "HUMAN REVISED"
                            : "AI TRANSLATION"}
                        </span>
                        {chunk.has_revisions && (
                          <span className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.2 bg-primary text-primary-foreground border border-border">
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
                            className="h-7 px-2 text-xs font-mono font-bold uppercase text-muted-foreground hover:text-foreground gap-1"
                          >
                            <History className="h-3 w-3" /> History
                          </Button>
                        )}
                        {!isEditing && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setRetranslateChunkId(
                                  retranslateChunkId === chunk.id
                                    ? null
                                    : chunk.id,
                                );
                                setRetranslateNote("");
                              }}
                              className="h-7 px-2.5 text-xs font-mono font-bold uppercase gap-1 border-2 border-border shadow-hard"
                            >
                              <Sparkles className="h-3 w-3 text-primary" /> AI
                              Retranslate
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => startEdit(chunk)}
                              className="h-7 px-2.5 text-xs font-mono font-bold uppercase gap-1 border-2 border-border shadow-hard"
                            >
                              <Edit3 className="h-3 w-3 text-primary" /> Edit
                            </Button>
                          </>
                        )}
                      </div>
                    </div>

                    {retranslateChunkId === chunk.id && !isEditing && (
                      <div className="p-3 border-2 border-border bg-secondary/40 space-y-2">
                        <Input
                          value={retranslateNote}
                          onChange={(e) => setRetranslateNote(e.target.value)}
                          placeholder="Optional instruction (e.g., 'Buat dialog lebih natural')"
                          className="h-8 text-xs font-mono"
                        />
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setRetranslateChunkId(null)}
                            className="h-7 text-xs font-mono uppercase"
                          >
                            Cancel
                          </Button>
                          <Button
                            size="sm"
                            disabled={isRetranslating}
                            onClick={async () => {
                              try {
                                const res = await retranslateChunk({
                                  chunkId: chunk.id,
                                  note: retranslateNote.trim() || undefined,
                                });
                                toast.success(
                                  `Retranslated (Rev #${res.revision_number})`,
                                );
                                setRetranslateChunkId(null);
                                setRetranslateNote("");
                                refetch();
                              } catch (err: any) {
                                toast.error(
                                  err?.response?.data?.detail ||
                                    "AI retranslation failed",
                                );
                              }
                            }}
                            className="h-7 text-xs font-mono uppercase gap-1"
                          >
                            {isRetranslating ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Sparkles className="h-3 w-3" />
                            )}
                            Run AI
                          </Button>
                        </div>
                      </div>
                    )}

                    {isEditing ? (
                      <div className="space-y-3 pt-1">
                        <Textarea
                          value={editText}
                          onChange={(e: any) => setEditText(e.target.value)}
                          rows={4}
                          className="w-full text-sm font-mono leading-relaxed border-2 border-border shadow-hard rounded-none"
                          placeholder="Enter revised Indonesian translation..."
                        />
                        <div className="space-y-1">
                          <label className="font-mono text-[10px] uppercase font-bold text-muted-foreground">
                            Comment / Rationale
                          </label>
                          <Input
                            type="text"
                            value={editComment}
                            onChange={(e) => setEditComment(e.target.value)}
                            placeholder="Reason for revision (e.g. grammar, dialogue nuance)..."
                            className="text-xs h-9 w-full font-mono border-2 border-border shadow-hard rounded-none"
                          />
                        </div>
                        <div className="flex items-center justify-end gap-2 pt-1">
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={cancelEdit}
                            className="h-8 text-xs font-mono font-bold uppercase border-2 border-border shadow-hard"
                          >
                            <X className="h-3.5 w-3.5 mr-1" /> Cancel
                          </Button>
                          <Button
                            size="sm"
                            variant="lime"
                            onClick={() => handleSaveRevision(chunk.id)}
                            disabled={isRevising}
                            className="h-8 text-xs font-mono font-bold uppercase border-2 border-border shadow-hard"
                          >
                            {isRevising ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
                            ) : (
                              <Check className="h-3.5 w-3.5 mr-1" />
                            )}
                            Save Revision
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-foreground text-sm leading-relaxed whitespace-pre-wrap font-mono">
                        {activeText || (
                          <span className="text-muted-foreground italic text-xs">
                            No translation generated yet
                          </span>
                        )}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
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
