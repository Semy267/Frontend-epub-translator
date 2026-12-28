import {
  Bookmark,
  BookmarkCheck,
  Edit3,
  History,
  Loader2,
  Sparkles,
  Check,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Textarea from "@/components/ui/textarea";
import type { ReaderState } from "./use-reader-controller";

export function ReaderChunkActions({
  reader,
  chunk,
  displayTranslated,
  isSelected,
  isEditing,
  isRetrans,
  isBookmarked,
}: {
  reader: Pick<
    ReaderState,
    | "isEditMode"
    | "toggleBookmark"
    | "setEditingChunkId"
    | "editText"
    | "setEditText"
    | "editComment"
    | "setEditComment"
    | "retranslateNote"
    | "setRetranslateNote"
    | "setRetranslateChunkId"
    | "setHistoryChunkId"
    | "isRevising"
    | "isRetranslating"
    | "handleSaveInlineEdit"
    | "handleRetranslate"
  >;
  chunk: IChunkDetail;
  displayTranslated: string;
  isSelected: boolean;
  isEditing: boolean;
  isRetrans: boolean;
  isBookmarked: boolean;
}) {
  const {
    isEditMode,
    toggleBookmark,
    setEditingChunkId,
    editText,
    setEditText,
    editComment,
    setEditComment,
    retranslateNote,
    setRetranslateNote,
    setRetranslateChunkId,
    setHistoryChunkId,
    isRevising,
    isRetranslating,
    handleSaveInlineEdit,
    handleRetranslate,
  } = reader;
  return (
    <>
      {/* Floating/Inline Action Toolbar when clicked (Edit Mode only) */}
      {isEditMode && isSelected && !isEditing && !isRetrans && (
        <div className="mt-3 pt-2 border-t border-current/10 flex flex-wrap items-center gap-2 text-xs font-sans">
          <span className="font-mono opacity-60 mr-1">
            #{chunk.chunk_index + 1}
            {chunk.has_revisions && ` • Rev ${chunk.latest_revision_number}`}
          </span>
          <Button
            size="sm"
            variant="secondary"
            className="h-7 text-xs"
            onClick={() => {
              setEditingChunkId(chunk.id);
              setEditText(displayTranslated);
              setEditComment("");
            }}
          >
            <Edit3 className="h-3 w-3 mr-1" /> Edit
          </Button>
          <Button
            size="sm"
            variant="secondary"
            className="h-7 text-xs"
            onClick={() => {
              setRetranslateChunkId(chunk.id);
              setRetranslateNote("");
            }}
          >
            <Sparkles className="h-3 w-3 mr-1" /> AI Retranslate
          </Button>
          <Button
            size="sm"
            variant="secondary"
            className="h-7 text-xs"
            onClick={() => toggleBookmark(chunk)}
          >
            {isBookmarked ? (
              <>
                <BookmarkCheck className="h-3 w-3 mr-1 text-amber-500" />{" "}
                Bookmarked
              </>
            ) : (
              <>
                <Bookmark className="h-3 w-3 mr-1" /> Bookmark
              </>
            )}
          </Button>
          {chunk.has_revisions && (
            <Button
              size="sm"
              variant="ghost"
              className="h-7 text-xs"
              onClick={() => setHistoryChunkId(chunk.id)}
            >
              <History className="h-3 w-3 mr-1" /> History
            </Button>
          )}
        </div>
      )}

      {/* Inline Edit Form */}
      {isEditing && (
        <div className="mt-3 p-3 rounded-md border border-current/20 bg-black/5 dark:bg-white/5 space-y-2 font-sans text-sm">
          <Textarea
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            rows={4}
            className="w-full text-sm bg-background text-foreground"
          />
          <Input
            value={editComment}
            onChange={(e) => setEditComment(e.target.value)}
            placeholder="Revision note (optional)"
            className="h-8 text-xs bg-background text-foreground"
          />
          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setEditingChunkId(null)}
            >
              <X className="h-3.5 w-3.5 mr-1" /> Cancel
            </Button>
            <Button
              size="sm"
              disabled={isRevising}
              onClick={() => handleSaveInlineEdit(chunk.id)}
            >
              {isRevising ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
              ) : (
                <Check className="h-3.5 w-3.5 mr-1" />
              )}
              Save
            </Button>
          </div>
        </div>
      )}

      {/* Inline AI Retranslate Form */}
      {isRetrans && (
        <div className="mt-3 p-3 rounded-md border border-amber-500/40 bg-amber-500/5 space-y-2 font-sans text-sm">
          <div className="text-xs font-mono font-bold uppercase flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            AI Retranslate Segment #{chunk.chunk_index + 1}
          </div>
          <Input
            value={retranslateNote}
            onChange={(e) => setRetranslateNote(e.target.value)}
            placeholder="Optional instruction (e.g., 'Buat dialog lebih santai')"
            className="h-8 text-xs bg-background text-foreground"
          />
          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setRetranslateChunkId(null)}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              disabled={isRetranslating}
              onClick={() => handleRetranslate(chunk.id)}
            >
              {isRetranslating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 mr-1" />
              )}
              Retranslate
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
