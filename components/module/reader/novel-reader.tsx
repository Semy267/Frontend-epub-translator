"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  History,
  List,
  Loader2,
  Replace,
  Search,
  Settings2,
  Sparkles,
  Check,
  X,
  Hammer,
  Trash2,
  ImageIcon,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Textarea from "@/components/ui/textarea";
import {
  useGetProject,
  useGetChapters,
  downloadProjectEpub,
} from "@/services/projectService";
import {
  useGetChapterChunks,
  useReviseChunk,
  useGetChunkRevisions,
  useRecompileProject,
} from "@/services/revisionService";
import { useGetGlossary } from "@/services/glossaryService";
import {
  DEFAULT_READER_PREFS,
  useGetReaderState,
  useUpdateReaderState,
  useSearchProject,
  useReplaceTerms,
  useRetranslateChunk,
  useListProjectImages,
  useTranslateImage,
} from "@/services/readerService";
import { Apis } from "@/services/core";
import { Http } from "@/configs/http/http-method";
import CDialog from "@/components/shared/custome/c-dialog";
import { ImageTranslatorPanel } from "./image-translator-drawer";

interface NovelReaderProps {
  projectId: string;
}

const THEME_STYLES: Record<
  IReaderPreferences["theme"],
  { bg: string; surface: string; text: string; muted: string; border: string }
> = {
  light: {
    bg: "bg-white text-zinc-900",
    surface: "bg-zinc-50 border-zinc-200",
    text: "text-zinc-900",
    muted: "text-zinc-500",
    border: "border-zinc-200",
  },
  sepia: {
    bg: "bg-[#f6efe2] text-[#2b2218]",
    surface: "bg-[#ede2cf] border-[#d6c7ae]",
    text: "text-[#2b2218]",
    muted: "text-[#6e5d49]",
    border: "border-[#d6c7ae]",
  },
  dark: {
    bg: "bg-zinc-900 text-zinc-100",
    surface: "bg-zinc-800 border-zinc-700",
    text: "text-zinc-100",
    muted: "text-zinc-400",
    border: "border-zinc-700",
  },
  night: {
    bg: "bg-black text-zinc-200",
    surface: "bg-zinc-950 border-zinc-800",
    text: "text-zinc-200",
    muted: "text-zinc-500",
    border: "border-zinc-800",
  },
};

const WIDTH_CLASSES: Record<IReaderPreferences["maxWidth"], string> = {
  narrow: "max-w-2xl",
  medium: "max-w-3xl",
  wide: "max-w-5xl",
};

const FONT_CLASSES: Record<IReaderPreferences["fontFamily"], string> = {
  serif: "font-serif",
  sans: "font-sans",
  mono: "font-mono",
};

function InlineChapterImage({
  projectId,
  image,
  version,
  onClick,
}: {
  projectId: string;
  image: IProjectImageItem;
  version: number;
  onClick: () => void;
}) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const variant = image.has_translated ? "translated" : "original";

  useEffect(() => {
    let cancelled = false;
    let createdUrl: string | null = null;
    const url = `/api/projects/${projectId}/images/file?path=${encodeURIComponent(image.path)}&variant=${variant}&v=${version}`;

    Http.getBlob(url)
      .then((blob) => {
        if (cancelled || !blob) return;
        createdUrl = URL.createObjectURL(blob);
        setBlobUrl(createdUrl);
      })
      .catch(() => {
        if (!cancelled) setBlobUrl(null);
      });

    return () => {
      cancelled = true;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [projectId, image.path, variant, version]);

  return (
    <figure className="my-6 flex flex-col items-center">
      <button
        type="button"
        onClick={onClick}
        className="group relative rounded-lg overflow-hidden border border-current/15 hover:border-amber-500/70 transition-all focus:outline-none focus:ring-2 focus:ring-amber-500"
        title="Click to translate or edit illustration"
      >
        {blobUrl ? (
          <img
            src={blobUrl}
            alt={image.filename}
            className="max-h-[82vh] w-auto object-contain mx-auto"
          />
        ) : (
          <div className="h-64 w-56 flex items-center justify-center bg-black/5">
            <Loader2 className="h-5 w-5 animate-spin opacity-60" />
          </div>
        )}
        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/75 text-white text-[10px] font-mono opacity-0 group-hover:opacity-100 transition-opacity">
          {image.has_translated
            ? "Translated · Click to edit"
            : "Click to translate"}
        </span>
      </button>
    </figure>
  );
}

function HighlightedText({
  text,
  glossary,
  enabled,
}: {
  text: string;
  glossary: IGlossaryEntry[];
  enabled: boolean;
}) {
  if (!enabled || !glossary.length || !text) {
    return <>{text}</>;
  }

  const activeTerms = glossary.filter(
    (g) => g.enabled && g.target_term && g.target_term.trim().length >= 2,
  );
  if (!activeTerms.length) return <>{text}</>;

  const escaped = activeTerms
    .map((g) => g.target_term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .slice(0, 60);
  const regex = new RegExp(`(${escaped.join("|")})`, "gi");
  const parts = text.split(regex);

  const lookup = new Map<string, IGlossaryEntry>();
  for (const g of activeTerms) {
    lookup.set(g.target_term.toLowerCase(), g);
  }

  return (
    <>
      {parts.map((part, idx) => {
        const match = lookup.get(part.toLowerCase());
        if (!match) return <span key={idx}>{part}</span>;
        return (
          <mark
            key={idx}
            title={`${match.source_term} → ${match.target_term}${match.description ? ` (${match.description})` : ""}`}
            className="bg-amber-300/35 dark:bg-amber-500/25 text-inherit rounded-sm px-0.5 border-b border-amber-500/60 cursor-help"
          >
            {part}
          </mark>
        );
      })}
    </>
  );
}

export function NovelReader({ projectId }: NovelReaderProps) {
  const router = useRouter();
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
  const { recompileProject, isLoading: isRecompiling } = useRecompileProject();
  const { replaceTerms, isReplacing } = useReplaceTerms(projectId);

  const [prefs, setPrefs] = useState<IReaderPreferences>(DEFAULT_READER_PREFS);
  const [workspaceMode, setWorkspaceMode] = useState<"read" | "edit">("read");
  const [activeChapterId, setActiveChapterId] = useState<string>("");
  const [highlightedChunkIndex, setHighlightedChunkIndex] = useState<
    number | null
  >(initialChunkParam ? Number(initialChunkParam) : null);

  // Panels / Drawers
  const [drawer, setDrawer] = useState<
    | "toc"
    | "search"
    | "bookmarks"
    | "settings"
    | "replace"
    | "export"
    | "images"
    | null
  >(initialDrawer === "images" ? "images" : null);

  // Selected chunk for inline actions
  const [selectedChunkId, setSelectedChunkId] = useState<string | null>(null);
  const [editingChunkId, setEditingChunkId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [editComment, setEditComment] = useState("");
  const [retranslateNote, setRetranslateNote] = useState("");
  const [retranslateChunkId, setRetranslateChunkId] = useState<string | null>(
    null,
  );
  const [historyChunkId, setHistoryChunkId] = useState<string | null>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchScope, setSearchScope] = useState<
    "all" | "source" | "translated"
  >("all");
  const { results: searchResults, isSearching } = useSearchProject(
    projectId,
    searchQuery,
    searchScope,
  );

  // Term replace state
  const [findText, setFindText] = useState("");
  const [replaceText, setReplaceText] = useState("");
  const [replaceScope, setReplaceScope] = useState<"chapter" | "book">(
    "chapter",
  );
  const [caseSensitive, setCaseSensitive] = useState(false);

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

  const { reviseChunk, isLoading: isRevising } = useReviseChunk(
    projectId,
    activeChapterId,
  );
  const { retranslateChunk, isRetranslating } = useRetranslateChunk(
    projectId,
    activeChapterId,
  );
  const { revisions, isLoading: loadingRevisions } = useGetChunkRevisions(
    projectId,
    activeChapterId,
    historyChunkId,
  );
  const { images: chapterImages } = useListProjectImages(
    projectId,
    activeChapterId || undefined,
  );
  const { translateImage, isTranslating: isTranslatingInlineImage } =
    useTranslateImage(projectId);
  const [promptImage, setPromptImage] = useState<IProjectImageItem | null>(
    null,
  );
  const [drawerImagePath, setDrawerImagePath] = useState<string | null>(null);
  const [imageRenderVersion, setImageRenderVersion] = useState(0);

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
      router.replace(
        `/projects/${projectId}/read?chapterId=${chapterId}${chunkIdx !== null ? `&chunkIndex=${chunkIdx}` : ""}`,
        { scroll: false },
      );
      if (chunkIdx === null && typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [persistState, projectId, readerState.read_status, router],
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
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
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

  const handleSaveInlineEdit = async (chunkId: string) => {
    if (!editText.trim()) {
      toast.error("Translated text cannot be empty");
      return;
    }
    try {
      await reviseChunk({
        chunkId,
        revisedText: editText.trim(),
        comment: editComment.trim() || "Edited in Novel Reader",
      });
      toast.success("Revision saved");
      setEditingChunkId(null);
      setEditComment("");
      refetchChunks();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Failed to save revision");
    }
  };

  const handleRetranslate = async (chunkId: string) => {
    try {
      const res = await retranslateChunk({
        chunkId,
        note: retranslateNote.trim() || undefined,
      });
      toast.success(`Retranslated (Rev #${res.revision_number})`);
      setRetranslateChunkId(null);
      setRetranslateNote("");
      refetchChunks();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "AI retranslation failed");
    }
  };

  const handleReplaceTerms = async () => {
    if (!findText.trim()) {
      toast.error("Enter text to find");
      return;
    }
    try {
      const res = await replaceTerms({
        find_text: findText,
        replace_text: replaceText,
        chapter_id: replaceScope === "chapter" ? activeChapterId : undefined,
        case_sensitive: caseSensitive,
      });
      toast.success(
        `Replaced ${res.total_replacements} occurrence(s) across ${res.updated_chunks} segment(s)`,
      );
      setDrawer(null);
      refetchChunks();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Term replacement failed");
    }
  };

  const handleRecompile = async () => {
    try {
      toast.info("Recompiling EPUB with your latest edits...");
      await recompileProject(projectId);
      toast.success("EPUB recompiled!");
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Recompile failed");
    }
  };

  const themeStyle = THEME_STYLES[prefs.theme];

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

  return (
    <div
      className={cn(
        "min-h-screen transition-colors duration-200",
        themeStyle.bg,
      )}
    >
      {/* Sticky Top Reader Bar */}
      <header
        className={cn(
          "sticky top-0 z-30 border-b backdrop-blur-md",
          themeStyle.surface,
          themeStyle.border,
        )}
      >
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
          {/* Left: Back + Title */}
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href={isEditMode ? `/projects/${projectId}` : "/library"}
              className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase hover:underline shrink-0"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">
                {isEditMode ? "Project" : "Library"}
              </span>
            </Link>
            <span className="opacity-30">|</span>
            <div className="truncate">
              <div className="text-xs font-bold truncate">{project.name}</div>
              <div className={cn("text-[11px] truncate", themeStyle.muted)}>
                {activeChapter?.title || `Chapter ${activeChapter?.order}`}
              </div>
            </div>
          </div>

          {/* Center: Read / Edit Mode Switch */}
          <div
            className={cn(
              "flex items-center border rounded-md overflow-hidden text-xs font-mono shrink-0",
              themeStyle.border,
            )}
          >
            <button
              type="button"
              onClick={() => handleWorkspaceModeChange("read")}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 transition-colors",
                !isEditMode
                  ? "bg-amber-500 text-black font-bold"
                  : "hover:bg-black/5 dark:hover:bg-white/10",
              )}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Read</span>
            </button>
            <button
              type="button"
              onClick={() => handleWorkspaceModeChange("edit")}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 transition-colors",
                isEditMode
                  ? "bg-amber-500 text-black font-bold"
                  : "hover:bg-black/5 dark:hover:bg-white/10",
              )}
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>Edit</span>
            </button>
          </div>

          {/* Right: Action Icons */}
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDrawer(drawer === "toc" ? null : "toc")}
              title="Table of Contents"
            >
              <List className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDrawer(drawer === "search" ? null : "search")}
              title="Search in Book"
            >
              <Search className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setDrawer(drawer === "bookmarks" ? null : "bookmarks")
              }
              title="Bookmarks"
            >
              <Bookmark className="h-4 w-4" />
            </Button>
            {isEditMode && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setDrawer(drawer === "replace" ? null : "replace")
                  }
                  title="Find & Replace Terms"
                >
                  <Replace className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setDrawer(drawer === "images" ? null : "images")
                  }
                  title="Translate Illustrations"
                >
                  <ImageIcon className="h-4 w-4" />
                </Button>
              </>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setDrawer(drawer === "settings" ? null : "settings")
              }
              title="Reader Settings"
            >
              <Settings2 className="h-4 w-4" />
            </Button>
            {isEditMode && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setDrawer(drawer === "export" ? null : "export")}
                title="Export & Recompile"
              >
                <Download className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Edit Mode Sub-toolbar: View Layout Switcher */}
        {isEditMode && (
          <div
            className={cn(
              "border-t px-4 py-1.5 flex items-center justify-center gap-2 text-xs font-mono",
              themeStyle.border,
            )}
          >
            <div className="flex items-center border rounded-md overflow-hidden">
              {(
                [
                  ["translated", "Translated"],
                  ["bilingual", "Side-by-Side"],
                  ["interleaved", "Interleaved"],
                  ["original", "Original"],
                ] as const
              ).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => updatePrefs({ mode: m })}
                  className={cn(
                    "px-2.5 py-1 transition-colors",
                    prefs.mode === m
                      ? "bg-amber-500 text-black font-bold"
                      : "hover:bg-black/5 dark:hover:bg-white/10",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Thin Reading Progress Bar */}
        <div className="h-0.5 w-full bg-current/10">
          <div
            className="h-full bg-amber-500 transition-all duration-300"
            style={{ width: `${chapterProgressPct}%` }}
          />
        </div>
      </header>

      {/* Main Reading Area */}
      <main
        className={cn(
          "mx-auto px-4 sm:px-8 py-10 pb-28 transition-all",
          isBilingual ? "max-w-6xl" : WIDTH_CLASSES[prefs.maxWidth],
        )}
      >
        {/* Chapter Header */}
        <div className="mb-8 pb-4 border-b border-current/15 flex items-center justify-between gap-4">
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
                {chunks.map((chunk) => {
                  const displayTranslated =
                    chunk.active_text || chunk.translated_text || "";
                  const isSelected = selectedChunkId === chunk.id;
                  const isEditing = editingChunkId === chunk.id;
                  const isRetrans = retranslateChunkId === chunk.id;
                  const isBookmarked = readerState.bookmarks.some(
                    (b) =>
                      b.chapter_id === activeChapterId &&
                      b.chunk_index === chunk.chunk_index,
                  );
                  const isSearchHighlight =
                    highlightedChunkIndex === chunk.chunk_index;

                  return (
                    <div
                      key={chunk.id}
                      id={`reader-chunk-${chunk.chunk_index}`}
                      className={cn(
                        "group relative rounded-lg transition-colors",
                        isEditMode ? "px-3 py-2 -mx-3" : "py-0.5",
                        isEditMode &&
                          isSelected &&
                          "bg-amber-500/10 ring-1 ring-amber-500/40",
                        isSearchHighlight &&
                          !isSelected &&
                          "bg-yellow-400/20 ring-1 ring-yellow-500/50",
                      )}
                    >
                      {/* Paragraph Content */}
                      <div
                        onClick={
                          isEditMode
                            ? () =>
                                setSelectedChunkId(isSelected ? null : chunk.id)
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
                          <p className="whitespace-pre-wrap">
                            {chunk.source_text}
                          </p>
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
                                <span className="opacity-50 italic">
                                  [Untranslated]
                                </span>
                              )}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Floating/Inline Action Toolbar when clicked (Edit Mode only) */}
                      {isEditMode && isSelected && !isEditing && !isRetrans && (
                        <div className="mt-3 pt-2 border-t border-current/10 flex flex-wrap items-center gap-2 text-xs font-sans">
                          <span className="font-mono opacity-60 mr-1">
                            #{chunk.chunk_index + 1}
                            {chunk.has_revisions &&
                              ` • Rev ${chunk.latest_revision_number}`}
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
                    </div>
                  );
                })}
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
        <div className="mt-14 pt-6 border-t border-current/15 flex items-center justify-between gap-4">
          <Button
            variant="outline"
            disabled={activeChapterIndex <= 0}
            onClick={() =>
              activeChapterIndex > 0 &&
              navigateToChapter(chapters[activeChapterIndex - 1].id)
            }
            className="text-foreground"
          >
            <ChevronLeft className="h-4 w-4 mr-1" /> Previous Chapter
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
            className="text-foreground"
          >
            Next Chapter <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </main>

      {/* Side / Modal Drawers */}
      {drawer && (
        <div
          className="fixed inset-0 z-40 bg-black/40 flex justify-end"
          onClick={() => setDrawer(null)}
        >
          <aside
            className="w-full max-w-md bg-background text-foreground h-full overflow-y-auto p-6 shadow-2xl border-l border-border space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="font-mono font-bold uppercase text-sm">
                {drawer === "toc" && "Table of Contents"}
                {drawer === "search" && "Search in Book"}
                {drawer === "bookmarks" && "Bookmarks"}
                {drawer === "settings" && "Reader Settings"}
                {drawer === "replace" && "Find & Replace Terms"}
                {drawer === "images" && "Illustration Text Translator"}
                {drawer === "export" && "Export & Recompile"}
              </h2>
              <Button variant="ghost" size="sm" onClick={() => setDrawer(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* TOC Drawer */}
            {drawer === "toc" && (
              <div className="space-y-1.5">
                {chapters.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      navigateToChapter(ch.id);
                      setDrawer(null);
                    }}
                    className={cn(
                      "w-full text-left px-3 py-2.5 rounded border text-xs flex items-center justify-between gap-2 transition-colors",
                      ch.id === activeChapterId
                        ? "bg-primary text-primary-foreground border-primary font-bold"
                        : "hover:bg-muted border-border",
                    )}
                  >
                    <span className="truncate">
                      {ch.order}. {ch.title || `Chapter ${ch.order}`}
                    </span>
                    <span className="font-mono text-[10px] opacity-75 shrink-0">
                      {ch.status}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* Search Drawer */}
            {drawer === "search" && (
              <div className="space-y-4">
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search words or character names..."
                  autoFocus
                />
                <div className="flex gap-1.5 text-xs font-mono">
                  {(["all", "translated", "source"] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSearchScope(s)}
                      className={cn(
                        "px-2.5 py-1 rounded border uppercase",
                        searchScope === s
                          ? "bg-foreground text-background"
                          : "border-border",
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                {isSearching && (
                  <div className="py-6 flex justify-center">
                    <Loader2 className="h-5 w-5 animate-spin" />
                  </div>
                )}
                {searchResults && (
                  <div className="space-y-2">
                    <p className="text-xs font-mono text-muted-foreground">
                      {searchResults.total} match(es) found
                    </p>
                    {searchResults.hits.map((hit) => (
                      <button
                        key={hit.chunk_id}
                        type="button"
                        onClick={() => {
                          navigateToChapter(hit.chapter_id, hit.chunk_index);
                          setDrawer(null);
                        }}
                        className="w-full text-left p-3 rounded border border-border hover:bg-muted space-y-1"
                      >
                        <div className="text-xs font-bold flex justify-between">
                          <span>
                            {hit.chapter_title ||
                              `Chapter ${hit.chapter_order}`}
                          </span>
                          <span className="font-mono text-[10px] text-muted-foreground">
                            #{hit.chunk_index + 1}
                          </span>
                        </div>
                        {hit.translated_snippet && (
                          <p className="text-xs line-clamp-2">
                            {hit.translated_snippet}
                          </p>
                        )}
                        <p className="text-[11px] text-muted-foreground line-clamp-2">
                          {hit.source_snippet}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Bookmarks Drawer */}
            {drawer === "bookmarks" && (
              <div className="space-y-2">
                {readerState.bookmarks.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-8 text-center">
                    No bookmarks yet. Click any paragraph while reading to
                    bookmark it.
                  </p>
                ) : (
                  readerState.bookmarks.map((bm) => (
                    <div
                      key={bm.id}
                      className="p-3 rounded border border-border flex items-start justify-between gap-2"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          navigateToChapter(bm.chapter_id, bm.chunk_index);
                          setDrawer(null);
                        }}
                        className="text-left space-y-1 flex-1"
                      >
                        <div className="text-xs font-bold">
                          {bm.chapter_title || "Chapter"} • #
                          {bm.chunk_index + 1}
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {bm.snippet}
                        </p>
                      </button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          persistState({
                            bookmarks: readerState.bookmarks.filter(
                              (b) => b.id !== bm.id,
                            ),
                          })
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Settings Drawer */}
            {drawer === "settings" && (
              <div className="space-y-5 text-xs">
                <div className="space-y-2">
                  <label className="font-mono font-bold uppercase block">
                    Reading Mode
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        ["translated", "Translated"],
                        ["bilingual", "Side-by-Side"],
                        ["interleaved", "Interleaved"],
                        ["original", "Original"],
                      ] as const
                    ).map(([m, label]) => (
                      <Button
                        key={m}
                        size="sm"
                        variant={prefs.mode === m ? "default" : "outline"}
                        onClick={() => updatePrefs({ mode: m })}
                      >
                        {label}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="font-mono font-bold uppercase block">
                    Theme
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {(["light", "sepia", "dark", "night"] as const).map((t) => (
                      <Button
                        key={t}
                        size="sm"
                        variant={prefs.theme === t ? "default" : "outline"}
                        onClick={() => updatePrefs({ theme: t })}
                        className="capitalize"
                      >
                        {t}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="font-mono font-bold uppercase block">
                    Font Family
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["serif", "sans", "mono"] as const).map((f) => (
                      <Button
                        key={f}
                        size="sm"
                        variant={prefs.fontFamily === f ? "default" : "outline"}
                        onClick={() => updatePrefs({ fontFamily: f })}
                        className="capitalize"
                      >
                        {f}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="font-mono font-bold uppercase flex justify-between">
                    <span>Font Size</span>
                    <span>{prefs.fontSize}px</span>
                  </label>
                  <input
                    type="range"
                    min={14}
                    max={28}
                    value={prefs.fontSize}
                    onChange={(e) =>
                      updatePrefs({ fontSize: Number(e.target.value) })
                    }
                    className="w-full"
                  />
                </div>

                <div className="space-y-2">
                  <label className="font-mono font-bold uppercase flex justify-between">
                    <span>Line Height</span>
                    <span>{prefs.lineHeight.toFixed(1)}</span>
                  </label>
                  <input
                    type="range"
                    min={1.4}
                    max={2.4}
                    step={0.1}
                    value={prefs.lineHeight}
                    onChange={(e) =>
                      updatePrefs({ lineHeight: Number(e.target.value) })
                    }
                    className="w-full"
                  />
                </div>

                <div className="space-y-2">
                  <label className="font-mono font-bold uppercase block">
                    Column Width
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["narrow", "medium", "wide"] as const).map((w) => (
                      <Button
                        key={w}
                        size="sm"
                        variant={prefs.maxWidth === w ? "default" : "outline"}
                        onClick={() => updatePrefs({ maxWidth: w })}
                        className="capitalize"
                      >
                        {w}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t">
                  <span className="font-mono font-bold uppercase">
                    Highlight Glossary Terms
                  </span>
                  <input
                    type="checkbox"
                    checked={prefs.highlightGlossary}
                    onChange={(e) =>
                      updatePrefs({ highlightGlossary: e.target.checked })
                    }
                  />
                </div>
              </div>
            )}

            {/* Illustration Translator Drawer */}
            {drawer === "images" && (
              <ImageTranslatorPanel
                projectId={projectId}
                initialPath={drawerImagePath}
              />
            )}

            {/* Find & Replace Drawer */}
            {drawer === "replace" && (
              <div className="space-y-4 text-xs">
                <p className="text-muted-foreground">
                  Replace a term or name consistently. Every change is saved as
                  a tracked revision.
                </p>
                <div className="space-y-2">
                  <label className="font-mono font-bold uppercase block">
                    Find
                  </label>
                  <Input
                    value={findText}
                    onChange={(e) => setFindText(e.target.value)}
                    placeholder="Old term..."
                  />
                </div>
                <div className="space-y-2">
                  <label className="font-mono font-bold uppercase block">
                    Replace with
                  </label>
                  <Input
                    value={replaceText}
                    onChange={(e) => setReplaceText(e.target.value)}
                    placeholder="New term..."
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant={replaceScope === "chapter" ? "default" : "outline"}
                    onClick={() => setReplaceScope("chapter")}
                  >
                    This Chapter
                  </Button>
                  <Button
                    size="sm"
                    variant={replaceScope === "book" ? "default" : "outline"}
                    onClick={() => setReplaceScope("book")}
                  >
                    Entire Book
                  </Button>
                </div>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={caseSensitive}
                    onChange={(e) => setCaseSensitive(e.target.checked)}
                  />
                  <span>Case sensitive</span>
                </label>
                <Button
                  className="w-full"
                  disabled={isReplacing}
                  onClick={handleReplaceTerms}
                >
                  {isReplacing && (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  )}
                  Apply Replacement
                </Button>
              </div>
            )}

            {/* Export Drawer */}
            {drawer === "export" && (
              <div className="space-y-3 text-xs">
                <p className="text-muted-foreground">
                  Recompile your EPUB with all reader edits or export to other
                  formats.
                </p>
                <Button
                  className="w-full justify-start"
                  variant="outline"
                  disabled={isRecompiling}
                  onClick={handleRecompile}
                >
                  {isRecompiling ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Hammer className="h-4 w-4 mr-2" />
                  )}
                  Recompile EPUB with Latest Edits
                </Button>
                <Button
                  className="w-full justify-start"
                  variant="outline"
                  onClick={() => downloadProjectEpub(projectId)}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download Translated EPUB
                </Button>
                <Button
                  className="w-full justify-start"
                  variant="outline"
                  asChild
                >
                  <a
                    href={Apis.reader.getExportUrl(projectId, "md")}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export Markdown (.md)
                  </a>
                </Button>
                <Button
                  className="w-full justify-start"
                  variant="outline"
                  asChild
                >
                  <a
                    href={Apis.reader.getExportUrl(projectId, "txt")}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export Plain Text (.txt)
                  </a>
                </Button>
                <Button
                  className="w-full justify-start"
                  variant="outline"
                  asChild
                >
                  <a
                    href={Apis.reader.getExportUrl(projectId, "html")}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export Printable HTML (PDF-ready)
                  </a>
                </Button>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Revision History Modal */}
      {historyChunkId && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setHistoryChunkId(null)}
        >
          <div
            className="w-full max-w-lg bg-background text-foreground rounded-lg border border-border p-5 space-y-4 max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-mono font-bold text-sm uppercase">
                Revision History
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setHistoryChunkId(null)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            {loadingRevisions ? (
              <div className="py-8 flex justify-center">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
            ) : (
              <div className="space-y-3">
                {revisions.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3 rounded border border-border space-y-1 text-xs"
                  >
                    <div className="flex justify-between font-mono text-[11px] text-muted-foreground">
                      <span>
                        Rev #{rev.revision_number} • {rev.editor_type}
                      </span>
                      <span>{new Date(rev.created_at).toLocaleString()}</span>
                    </div>
                    {rev.comment && (
                      <div className="italic text-amber-600 dark:text-amber-400">
                        {rev.comment}
                      </div>
                    )}
                    <p className="whitespace-pre-wrap">{rev.revised_text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
      {/* Click-on-Illustration Translate Confirmation Dialog */}
      <CDialog
        open={Boolean(promptImage)}
        onClose={() => !isTranslatingInlineImage && setPromptImage(null)}
        title="Translate Illustration?"
        classNameTitle="font-mono text-sm font-bold uppercase tracking-tight"
      >
        {promptImage && (
          <div className="space-y-4 text-xs">
            <p className="text-muted-foreground">
              {promptImage.has_translated
                ? `Illustration "${promptImage.filename}" already has a translated version. Would you like to re-translate it or open the block editor?`
                : `Would you like to detect and translate the text inside "${promptImage.filename}" using Vision AI?`}
            </p>
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isTranslatingInlineImage}
                onClick={() => setPromptImage(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isTranslatingInlineImage}
                onClick={() => {
                  setDrawerImagePath(promptImage.path);
                  setPromptImage(null);
                  setWorkspaceMode("edit");
                  setDrawer("images");
                }}
              >
                Open Block Editor
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={isTranslatingInlineImage}
                onClick={async () => {
                  try {
                    const res = await translateImage(promptImage.path);
                    setImageRenderVersion((v) => v + 1);
                    toast.success(
                      res.blocks.length > 0
                        ? `Translated ${res.blocks.filter((b) => !b.decorative).length} text block(s)`
                        : "No readable text detected in this image",
                    );
                    setPromptImage(null);
                  } catch (err: any) {
                    toast.error(
                      err?.response?.data?.detail ||
                        "Illustration translation failed",
                    );
                  }
                }}
              >
                {isTranslatingInlineImage ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                    Translating...
                  </>
                ) : promptImage.has_translated ? (
                  "Re-translate"
                ) : (
                  "Translate Now"
                )}
              </Button>
            </div>
          </div>
        )}
      </CDialog>
    </div>
  );
}
