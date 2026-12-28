"use client";

import {
  Edit3,
  History,
  Check,
  X,
  Loader2,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Textarea from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import type { useChunkEditor } from "./use-chunk-editor";

export function ChunkEditorRow({
  chunk,
  editor,
}: {
  chunk: IChunkDetail;
  editor: Pick<
    ReturnType<typeof useChunkEditor>,
    | "refetch"
    | "retranslateChunk"
    | "isRetranslating"
    | "editingChunkId"
    | "editText"
    | "setEditText"
    | "editComment"
    | "setEditComment"
    | "retranslateChunkId"
    | "setRetranslateChunkId"
    | "retranslateNote"
    | "setRetranslateNote"
    | "setHistoryChunkId"
    | "revisions"
    | "startEdit"
    | "cancelEdit"
    | "handleSaveRevision"
    | "isRevising"
  >;
}) {
  const {
    refetch,
    retranslateChunk,
    isRetranslating,
    editingChunkId,
    editText,
    setEditText,
    editComment,
    setEditComment,
    retranslateChunkId,
    setRetranslateChunkId,
    retranslateNote,
    setRetranslateNote,
    setHistoryChunkId,
    revisions,
    startEdit,
    cancelEdit,
    handleSaveRevision,
    isRevising,
  } = editor;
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
  const isEditing = editingChunkId === chunk.id;
  const activeText = chunk.active_text || chunk.translated_text || "";
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 divide-y-2 md:divide-y-0 md:divide-x-2 divide-border transition-colors hover:bg-secondary/20">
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
              {chunk.has_revisions ? "HUMAN REVISED" : "AI TRANSLATION"}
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
                      retranslateChunkId === chunk.id ? null : chunk.id,
                    );
                    setRetranslateNote("");
                  }}
                  className="h-7 px-2.5 text-xs font-mono font-bold uppercase gap-1 border-2 border-border shadow-hard"
                >
                  <Sparkles className="h-3 w-3 text-primary" /> AI Retranslate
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
                    toast.success(`Retranslated (Rev #${res.revision_number})`);
                    setRetranslateChunkId(null);
                    setRetranslateNote("");
                    refetch();
                  } catch (err: any) {
                    toast.error(
                      err?.response?.data?.detail || "AI retranslation failed",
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
}
