import { useState, useEffect, useMemo, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useGetProject, useGetChapters } from "@/services/projectService";
import { useGetChapterChunks } from "@/services/revisionService";
import { useGetGlossary } from "@/services/glossaryService";
import {
  DEFAULT_READER_PREFS,
  useGetReaderState,
  useUpdateReaderState,
} from "@/services/readerService";
import { THEME_STYLES } from "./reader-styles";
import { useReaderEdits } from "./use-reader-edits";
import { useReaderPanels } from "./use-reader-panels";

export function useReaderController({
  projectId,
  prefetchedChapterId,
}: {
  projectId: string;
  prefetchedChapterId?: string;
}) {
  const searchParams = useSearchParams();
  const initialChapterId = searchParams.get("chapterId");
  const initialChunkParam = searchParams.get("chunkIndex");
  const initialDrawer = searchParams.get("drawer");

  const { project, isLoading: loadingProject } = useGetProject(projectId);
  const { chapters, isLoading: loadingChapters } = useGetChapters(
    project?.source_file_path ? projectId : "",
  );
  const { entries: glossary = [] } = useGetGlossary(projectId);
  const { readerState, isLoading: loadingState } = useGetReaderState(projectId);
  const { updateReaderState } = useUpdateReaderState(projectId);
  const [prefs, setPrefs] = useState<IReaderPreferences>({
    ...DEFAULT_READER_PREFS,
    ...readerState.preferences,
  });
  const [workspaceMode, setWorkspaceMode] = useState<"read" | "edit">("read");
  const [activeChapterId, setActiveChapterId] = useState(
    prefetchedChapterId ?? "",
  );
  const [highlightedChunkIndex, setHighlightedChunkIndex] = useState<
    number | null
  >(initialChunkParam ? Number(initialChunkParam) : null);
  // Sync preferences and initial chapter from backend reader state
  useEffect(() => {
    if (!loadingState && readerState) {
      setPrefs({ ...DEFAULT_READER_PREFS, ...readerState.preferences });
    }
  }, [loadingState, readerState]);

  useEffect(() => {
    if (!chapters.length) return;
    if (initialChapterId && chapters.some((c) => c.id === initialChapterId)) {
      setActiveChapterId(initialChapterId);
      return;
    }
    if (
      !activeChapterId &&
      readerState.last_chapter_id &&
      chapters.some((c) => c.id === readerState.last_chapter_id)
    ) {
      setActiveChapterId(readerState.last_chapter_id);
      return;
    }
    if (!activeChapterId) {
      setActiveChapterId(chapters[0].id);
    }
  }, [
    chapters,
    initialChapterId,
    activeChapterId,
    readerState.last_chapter_id,
  ]);

  const activeChapterIndex = useMemo(
    () => chapters.findIndex((c) => c.id === activeChapterId),
    [chapters, activeChapterId],
  );
  const activeChapter = chapters[activeChapterIndex] || null;

  const {
    chunks,
    isLoading: loadingChunks,
    refetch: refetchChunks,
  } = useGetChapterChunks(projectId, activeChapterId);
  const edits = useReaderEdits(projectId, activeChapterId, refetchChunks);
  const { setSelectedChunkId, setEditingChunkId, setRetranslateChunkId } =
    edits;
  const panels = useReaderPanels(
    projectId,
    activeChapterId,
    initialDrawer,
    refetchChunks,
  );
  const { drawer, setDrawer } = panels;
  // Persist reader state helper
  const persistState = useCallback(
    (patch: Partial<IReaderState>) => {
      const next: IReaderState = {
        ...readerState,
        preferences: prefs,
        ...patch,
      };
      updateReaderState(next).catch(() => {});
    },
    [readerState, prefs, updateReaderState],
  );

  const updatePrefs = (patch: Partial<IReaderPreferences>) => {
    const nextPrefs = { ...prefs, ...patch };
    setPrefs(nextPrefs);
    persistState({ preferences: nextPrefs });
  };

  const navigateToChapter = useCallback(
    (chapterId: string, chunkIdx: number | null = null) => {
      setActiveChapterId(chapterId);
      setHighlightedChunkIndex(chunkIdx);
      setSelectedChunkId(null);
      setEditingChunkId(null);
      setRetranslateChunkId(null);
      persistState({
        read_status:
          readerState.read_status === "UNREAD"
            ? "READING"
            : readerState.read_status,
        last_chapter_id: chapterId,
        last_chunk_index: chunkIdx,
      });
      const query = new URLSearchParams({ chapterId });
      if (chunkIdx !== null) query.set("chunkIndex", String(chunkIdx));
      window.history.replaceState(
        null,
        "",
        `/projects/${projectId}/read?${query}`,
      );
      if (chunkIdx === null && typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [
      persistState,
      projectId,
      readerState.read_status,
      setEditingChunkId,
      setRetranslateChunkId,
      setSelectedChunkId,
    ],
  );

  // Scroll to highlighted chunk when loaded
  useEffect(() => {
    if (highlightedChunkIndex === null || loadingChunks) return;
    const el = document.getElementById(`reader-chunk-${highlightedChunkIndex}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [highlightedChunkIndex, loadingChunks, chunks]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target;
      if (
        e.defaultPrevented ||
        (target instanceof Element &&
          target.closest(
            'input, textarea, select, [contenteditable="true"], [role="menu"], [role="dialog"]',
          ))
      )
        return;
      if (e.key === "Escape") {
        setDrawer(null);
        setEditingChunkId(null);
        setRetranslateChunkId(null);
      } else if (e.key === "ArrowLeft" && activeChapterIndex > 0) {
        navigateToChapter(chapters[activeChapterIndex - 1].id);
      } else if (
        e.key === "ArrowRight" &&
        activeChapterIndex >= 0 &&
        activeChapterIndex < chapters.length - 1
      ) {
        navigateToChapter(chapters[activeChapterIndex + 1].id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeChapterIndex, chapters, navigateToChapter]);

  const toggleBookmark = (chunk: IChunkDetail) => {
    const existing = readerState.bookmarks.find(
      (b) =>
        b.chapter_id === activeChapterId && b.chunk_index === chunk.chunk_index,
    );
    let nextBookmarks: IBookmarkItem[];
    if (existing) {
      nextBookmarks = readerState.bookmarks.filter((b) => b.id !== existing.id);
      toast.info("Bookmark removed");
    } else {
      const snippet = (
        chunk.active_text ||
        chunk.translated_text ||
        chunk.source_text
      ).slice(0, 120);
      nextBookmarks = [
        {
          id: `${activeChapterId}-${chunk.chunk_index}`,
          chapter_id: activeChapterId,
          chapter_title:
            activeChapter?.title || `Chapter ${activeChapter?.order ?? ""}`,
          chunk_index: chunk.chunk_index,
          snippet,
          created_at: new Date().toISOString(),
        },
        ...readerState.bookmarks,
      ];
      toast.success("Bookmarked segment");
    }
    persistState({ bookmarks: nextBookmarks });
  };
  const themeStyle = THEME_STYLES[prefs.theme];
  const isEditMode = workspaceMode === "edit";
  const isBilingual = isEditMode && prefs.mode === "bilingual";

  const handleWorkspaceModeChange = (nextMode: "read" | "edit") => {
    setWorkspaceMode(nextMode);
    if (nextMode === "read") {
      setSelectedChunkId(null);
      setEditingChunkId(null);
      setRetranslateChunkId(null);
      if (drawer === "replace" || drawer === "images" || drawer === "export") {
        setDrawer(null);
      }
    }
  };

  const chapterProgressPct = chapters.length
    ? Math.round(((activeChapterIndex + 1) / chapters.length) * 100)
    : 0;
  return {
    ...edits,
    ...panels,
    projectId,
    project,
    loadingProject,
    loadingChapters,
    chapters,
    glossary,
    readerState,
    prefs,
    themeStyle,
    activeChapter,
    activeChapterIndex,
    activeChapterId,
    highlightedChunkIndex,
    chunks,
    loadingChunks,
    isEditMode,
    isBilingual,
    persistState,
    updatePrefs,
    navigateToChapter,
    toggleBookmark,
    handleWorkspaceModeChange,
    chapterProgressPct,
    setWorkspaceMode,
  };
}

export type ReaderState = ReturnType<typeof useReaderController>;
export type OpenReaderState = ReaderState & { project: IProject };
