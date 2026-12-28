import { ReaderChunk } from "./reader-chunk";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { OpenReaderState } from "./use-reader-controller";
import { WIDTH_CLASSES, FONT_CLASSES } from "./reader-styles";
import { InlineChapterImage } from "./inline-chapter-image";

export function ReaderChapter({
  reader,
}: {
  reader: Pick<
    OpenReaderState,
    | "projectId"
    | "project"
    | "chapters"
    | "readerState"
    | "prefs"
    | "themeStyle"
    | "activeChapter"
    | "activeChapterIndex"
    | "chunks"
    | "loadingChunks"
    | "isBilingual"
    | "persistState"
    | "navigateToChapter"
    | "chapterImages"
    | "setPromptImage"
    | "imageRenderVersion"
    | "glossary"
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
}) {
  const {
    projectId,
    project,
    chapters,
    readerState,
    prefs,
    themeStyle,
    activeChapter,
    activeChapterIndex,
    chunks,
    loadingChunks,
    isBilingual,
    persistState,
    navigateToChapter,
    chapterImages,
    setPromptImage,
    imageRenderVersion,
  } = reader;
  return (
    <main
      className={cn(
        "mx-auto w-full min-w-0 px-4 sm:px-8 py-10 pb-28 transition-all [overflow-wrap:anywhere]",
        isBilingual ? "max-w-6xl" : WIDTH_CLASSES[prefs.maxWidth],
      )}
    >
      {/* Chapter Header */}
      <div className="mb-8 pb-4 border-b border-current/15 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p
            className={cn(
              "text-xs font-mono uppercase tracking-wider",
              themeStyle.muted,
            )}
          >
            Chapter {activeChapter?.order} of {chapters.length}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1">
            {activeChapter?.title || `Chapter ${activeChapter?.order}`}
          </h1>
        </div>
        <select
          value={readerState.read_status}
          onChange={(e) =>
            persistState({
              read_status: e.target.value as IReaderState["read_status"],
            })
          }
          className="text-xs font-mono px-2.5 py-1.5 rounded border bg-transparent"
          aria-label="Reading status"
        >
          <option value="UNREAD" className="text-black">
            Unread
          </option>
          <option value="READING" className="text-black">
            Reading
          </option>
          <option value="FINISHED" className="text-black">
            Finished
          </option>
        </select>
      </div>

      {/* Bilingual Column Headers */}
      {isBilingual && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4 text-xs font-mono uppercase tracking-wider opacity-60">
          <div>Original ({project.source_language})</div>
          <div>Translation ({project.target_language})</div>
        </div>
      )}

      {/* Chunks / Paragraphs & Inline Illustrations */}
      {loadingChunks ? (
        <div className="py-20 flex justify-center">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : chunks.length === 0 && chapterImages.length === 0 ? (
        <div className="py-20 text-center opacity-60 font-mono text-sm">
          No segments found for this chapter.
        </div>
      ) : (
        <>
          {chunks.length > 0 && (
            <div
              className={cn(
                "space-y-5",
                FONT_CLASSES[prefs.fontFamily],
                prefs.textAlign === "justify" ? "text-justify" : "text-left",
              )}
              style={{
                fontSize: `${prefs.fontSize}px`,
                lineHeight: prefs.lineHeight,
              }}
            >
              {chunks.map((chunk) => (
                <ReaderChunk key={chunk.id} chunk={chunk} reader={reader} />
              ))}
            </div>
          )}

          {chapterImages.length > 0 && (
            <div className="space-y-6 mt-6">
              {chapterImages.map((img) => (
                <InlineChapterImage
                  key={img.path}
                  projectId={projectId}
                  image={img}
                  version={imageRenderVersion}
                  onClick={() => setPromptImage(img)}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Bottom Chapter Navigation */}
      <div className="mt-14 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 border-t border-current/15 pt-6 sm:gap-4">
        <Button
          variant="outline"
          disabled={activeChapterIndex <= 0}
          onClick={() =>
            activeChapterIndex > 0 &&
            navigateToChapter(chapters[activeChapterIndex - 1].id)
          }
          aria-label="Previous Chapter"
          className="min-h-11 justify-self-start px-2 text-foreground sm:px-4"
        >
          <ChevronLeft aria-hidden="true" className="h-4 w-4" /> Previous
          <span className="hidden sm:inline">Chapter</span>
        </Button>
        <span className={cn("text-xs font-mono", themeStyle.muted)}>
          {activeChapterIndex + 1} / {chapters.length}
        </span>
        <Button
          variant="outline"
          disabled={activeChapterIndex >= chapters.length - 1}
          onClick={() =>
            activeChapterIndex < chapters.length - 1 &&
            navigateToChapter(chapters[activeChapterIndex + 1].id)
          }
          aria-label="Next Chapter"
          className="min-h-11 justify-self-end px-2 text-foreground sm:px-4"
        >
          Next<span className="hidden sm:inline">Chapter</span>{" "}
          <ChevronRight aria-hidden="true" className="h-4 w-4" />
        </Button>
      </div>
    </main>
  );
}
