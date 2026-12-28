import { ReaderChunkActions } from "./reader-chunk-actions";
import { cn } from "@/lib/utils";
import type { ReaderState } from "./use-reader-controller";
import { HighlightedText } from "./highlighted-text";

export function ReaderChunk({
  reader,
  chunk,
}: {
  reader: Pick<
    ReaderState,
    | "glossary"
    | "readerState"
    | "prefs"
    | "themeStyle"
    | "activeChapterId"
    | "highlightedChunkIndex"
    | "isEditMode"
    | "selectedChunkId"
    | "setSelectedChunkId"
    | "editingChunkId"
    | "retranslateChunkId"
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
}) {
  const {
    glossary,
    readerState,
    prefs,
    themeStyle,
    activeChapterId,
    highlightedChunkIndex,
    isEditMode,
    selectedChunkId,
    setSelectedChunkId,
    editingChunkId,
    retranslateChunkId,
  } = reader;
  const displayTranslated = chunk.active_text || chunk.translated_text || "";
  const isSelected = selectedChunkId === chunk.id;
  const isEditing = editingChunkId === chunk.id;
  const isRetrans = retranslateChunkId === chunk.id;
  const isBookmarked = readerState.bookmarks.some(
    (b) =>
      b.chapter_id === activeChapterId && b.chunk_index === chunk.chunk_index,
  );
  const isSearchHighlight = highlightedChunkIndex === chunk.chunk_index;
  return (
    <div
      id={`reader-chunk-${chunk.chunk_index}`}
      className={cn(
        "group relative rounded-lg transition-colors",
        isEditMode ? "px-3 py-2 -mx-3" : "py-0.5",
        isEditMode && isSelected && "bg-amber-500/10 ring-1 ring-amber-500/40",
        isSearchHighlight &&
          !isSelected &&
          "bg-yellow-400/20 ring-1 ring-yellow-500/50",
      )}
    >
      {/* Paragraph Content */}
      <div
        onClick={
          isEditMode
            ? () => setSelectedChunkId(isSelected ? null : chunk.id)
            : undefined
        }
        className={cn(isEditMode && "cursor-pointer")}
      >
        {(!isEditMode || prefs.mode === "translated") && (
          <p className="whitespace-pre-wrap">
            {displayTranslated ? (
              <HighlightedText
                text={displayTranslated}
                glossary={glossary}
                enabled={isEditMode && prefs.highlightGlossary}
              />
            ) : (
              <span className="opacity-50 italic">
                {isEditMode
                  ? `[Untranslated] ${chunk.source_text}`
                  : chunk.source_text}
              </span>
            )}
          </p>
        )}

        {isEditMode && prefs.mode === "original" && (
          <p className="whitespace-pre-wrap">{chunk.source_text}</p>
        )}

        {isEditMode && prefs.mode === "interleaved" && (
          <div className="space-y-1.5">
            <p
              className={cn(
                "text-[0.82em] whitespace-pre-wrap",
                themeStyle.muted,
              )}
            >
              {chunk.source_text}
            </p>
            <p className="whitespace-pre-wrap">
              <HighlightedText
                text={displayTranslated || "[Untranslated]"}
                glossary={glossary}
                enabled={prefs.highlightGlossary}
              />
            </p>
          </div>
        )}

        {isEditMode && prefs.mode === "bilingual" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <p
              className={cn(
                "whitespace-pre-wrap text-[0.92em]",
                themeStyle.muted,
              )}
            >
              {chunk.source_text}
            </p>
            <p className="whitespace-pre-wrap">
              {displayTranslated ? (
                <HighlightedText
                  text={displayTranslated}
                  glossary={glossary}
                  enabled={prefs.highlightGlossary}
                />
              ) : (
                <span className="opacity-50 italic">[Untranslated]</span>
              )}
            </p>
          </div>
        )}
      </div>

      <ReaderChunkActions
        reader={reader}
        chunk={chunk}
        displayTranslated={displayTranslated}
        isSelected={isSelected}
        isEditing={isEditing}
        isRetrans={isRetrans}
        isBookmarked={isBookmarked}
      />
    </div>
  );
}
