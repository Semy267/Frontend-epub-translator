import Link from "next/link";
import {
  ArrowLeft,
  Bookmark,
  Download,
  ImageIcon,
  List,
  MoreHorizontal,
  Replace,
  Search,
  Settings2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { readerPanelTitles } from "./reader-panels";
import type { OpenReaderState } from "./use-reader-controller";

const panelActions = [
  { panel: "search", icon: Search, editOnly: false },
  { panel: "bookmarks", icon: Bookmark, editOnly: false },
  { panel: "settings", icon: Settings2, editOnly: false },
  { panel: "replace", icon: Replace, editOnly: true },
  { panel: "images", icon: ImageIcon, editOnly: true },
  { panel: "export", icon: Download, editOnly: true },
] as const;

const editLayouts = [
  ["translated", "Translated"],
  ["bilingual", "Side-by-Side"],
  ["interleaved", "Interleaved"],
  ["original", "Original"],
] as const;

export function ReaderToolbar({ reader }: { reader: OpenReaderState }) {
  const {
    project,
    projectId,
    activeChapter,
    isEditMode,
    handleWorkspaceModeChange,
    themeStyle,
    setDrawer,
    prefs,
    updatePrefs,
    chapterProgressPct,
  } = reader;
  const actions = panelActions.filter(
    ({ editOnly }) => !editOnly || isEditMode,
  );
  const homeLabel = isEditMode ? "Project" : "Library";

  return (
    <header
      className={cn(
        "sticky top-16 z-30 border-b backdrop-blur-md",
        themeStyle.surface,
        themeStyle.border,
      )}
    >
      <div className="mx-auto flex min-h-14 max-w-7xl flex-wrap items-center justify-between gap-x-2 px-2 sm:px-4">
        <div className="flex min-w-0 flex-1 items-center">
          <Link
            aria-label={`Back to ${homeLabel}`}
            href={isEditMode ? `/projects/${projectId}` : "/library"}
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 px-2 font-mono text-xs font-bold uppercase hover:underline"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            <span className="hidden sm:inline">{homeLabel}</span>
          </Link>
          <div className="min-w-0">
            <div className="truncate text-xs font-bold" title={project.name}>
              {project.name}
            </div>
            {activeChapter && (
              <div className={cn("truncate text-[11px]", themeStyle.muted)}>
                {activeChapter.title || `Chapter ${activeChapter.order}`}
              </div>
            )}
          </div>
        </div>
        <div
          className="flex shrink-0 items-center gap-0.5"
          aria-label="Reader controls"
        >
          {(["read", "edit"] as const).map((mode) => (
            <Button
              key={mode}
              type="button"
              variant="ghost"
              size="sm"
              aria-pressed={mode === "edit" ? isEditMode : !isEditMode}
              onClick={() => handleWorkspaceModeChange(mode)}
              className="min-h-11 px-2 capitalize aria-pressed:bg-amber-500 aria-pressed:text-black"
            >
              {mode}
            </Button>
          ))}
          <Button
            variant="ghost"
            aria-label={readerPanelTitles.toc}
            title={readerPanelTitles.toc}
            className="size-11 p-0"
            onClick={() => setDrawer("toc")}
          >
            <List aria-hidden="true" />
          </Button>
          <div className="hidden lg:flex">
            {actions.map(({ panel, icon: Icon }) => (
              <Button
                key={panel}
                variant="ghost"
                aria-label={readerPanelTitles[panel]}
                title={readerPanelTitles[panel]}
                className="size-11 p-0"
                onClick={() => setDrawer(panel)}
              >
                <Icon aria-hidden="true" />
              </Button>
            ))}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                aria-label="More reader actions"
                className="size-11 p-0 lg:hidden"
              >
                <MoreHorizontal aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {actions.map(({ panel, icon: Icon }) => (
                <DropdownMenuItem
                  key={panel}
                  className="min-h-11"
                  onSelect={() => setDrawer(panel)}
                >
                  <Icon aria-hidden="true" />
                  {readerPanelTitles[panel]}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      {isEditMode && (
        <div
          className={cn(
            "flex flex-wrap justify-center gap-1 border-t px-2 py-1 font-mono text-xs",
            themeStyle.border,
          )}
        >
          {editLayouts.map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              aria-pressed={prefs.mode === mode}
              onClick={() => updatePrefs({ mode })}
              className="min-h-9 rounded px-2 hover:bg-black/5 aria-pressed:bg-amber-500 aria-pressed:font-bold aria-pressed:text-black"
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <div className="h-0.5 bg-current/10">
        <div
          className="h-full bg-amber-500 transition-all duration-300"
          style={{ width: `${chapterProgressPct}%` }}
        />
      </div>
    </header>
  );
}
