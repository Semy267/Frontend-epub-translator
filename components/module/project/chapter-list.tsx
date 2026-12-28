"use client";

import { ChapterTable } from "./chapter-table";

import { useState, useMemo } from "react";
import {
  RefreshCw,
  History,
  RotateCcw,
  CheckSquare,
  Square,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { RetranslateDialog } from "./retranslate-dialog";
import { RunHistoryDialog } from "./run-history-dialog";
import { useRetryFailedChapters } from "@/services/projectService";

interface ChapterListProps {
  projectId: string;
  chapters: IChapter[];
  onRefresh?: () => void;
}

type FilterTab = "ALL" | "COMPLETED" | "FAILED" | "PENDING";

export function ChapterList({
  projectId,
  chapters,
  onRefresh,
}: ChapterListProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [filterTab, setFilterTab] = useState<FilterTab>("ALL");
  const [isRetranslateOpen, setIsRetranslateOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const { retryFailedChapters: retryFailed, isLoading: retryingFailed } =
    useRetryFailedChapters();

  const failedChapters = useMemo(
    () =>
      chapters.filter(
        (ch) => ch.status === "FAILED" || ch.status === "REFUSED",
      ),
    [chapters],
  );

  const filteredChapters = useMemo(() => {
    switch (filterTab) {
      case "COMPLETED":
        return chapters.filter((ch) => ch.status === "COMPLETED");
      case "FAILED":
        return chapters.filter(
          (ch) => ch.status === "FAILED" || ch.status === "REFUSED",
        );
      case "PENDING":
        return chapters.filter(
          (ch) => ch.status === "PENDING" || ch.status === "TRANSLATING",
        );
      default:
        return chapters;
    }
  }, [chapters, filterTab]);

  const selectedChapters = useMemo(
    () => chapters.filter((ch) => selectedIds.has(ch.id)),
    [chapters, selectedIds],
  );

  const allFilteredSelected =
    filteredChapters.length > 0 &&
    filteredChapters.every((ch) => selectedIds.has(ch.id));

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      const next = new Set(selectedIds);
      filteredChapters.forEach((ch) => next.delete(ch.id));
      setSelectedIds(next);
    } else {
      const next = new Set(selectedIds);
      filteredChapters.forEach((ch) => next.add(ch.id));
      setSelectedIds(next);
    }
  };

  const toggleChapter = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedIds(next);
  };

  const handleRetryFailed = () => {
    if (failedChapters.length === 0) return;
    retryFailed(
      { projectId },
      {
        onSuccess: () => {
          onRefresh?.();
        },
      },
    );
  };

  return (
    <div className="border-2 border-border bg-card p-3 sm:p-6 space-y-5 shadow-hard">
      {/* Header with Title and Global Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-extrabold text-foreground text-xl uppercase tracking-tight flex items-center gap-2 font-[family-name:var(--font-space-grotesk)]">
            Book Chapters
            <span className="text-xs px-2 py-0.5 bg-secondary text-foreground border-2 border-border font-mono font-bold">
              [{chapters.length}]
            </span>
          </h3>
          <p className="text-xs text-muted-foreground font-mono mt-1">
            Select chapters for targeted re-translation or preview content
            chunk-by-chunk.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {failedChapters.length > 0 && (
            <Button
              size="sm"
              variant="destructive"
              onClick={handleRetryFailed}
              disabled={retryingFailed}
              className="gap-1.5 text-xs font-mono font-bold uppercase border-2 border-border shadow-hard"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {retryingFailed
                ? "Retrying..."
                : `Retry Failed (${failedChapters.length})`}
            </Button>
          )}

          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsHistoryOpen(true)}
            className="gap-1.5 text-xs font-mono font-bold uppercase border-2 border-border shadow-hard"
          >
            <History className="h-3.5 w-3.5" /> Runs History
          </Button>
        </div>
      </div>

      {/* Filter Tabs & Master Checkbox Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t-2 border-border">
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={toggleSelectAll}
            className="h-8 px-2.5 text-xs font-mono font-bold uppercase gap-1.5 border-2 border-border"
          >
            {allFilteredSelected ? (
              <CheckSquare className="h-4 w-4 text-primary" />
            ) : (
              <Square className="h-4 w-4" />
            )}
            <span>Select All Filtered</span>
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-px border-2 border-border bg-border shadow-hard lg:inline-flex">
          {(
            [
              { id: "ALL", label: `ALL (${chapters.length})` },
              {
                id: "COMPLETED",
                label: `COMPLETED (${chapters.filter((c) => c.status === "COMPLETED").length})`,
              },
              {
                id: "FAILED",
                label: `FAILED (${failedChapters.length})`,
              },
              {
                id: "PENDING",
                label: `PENDING (${
                  chapters.filter(
                    (c) => c.status === "PENDING" || c.status === "TRANSLATING",
                  ).length
                })`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={filterTab === tab.id}
              onClick={() => setFilterTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-mono font-bold uppercase transition-colors ${
                filterTab === tab.id
                  ? "bg-foreground text-background"
                  : "bg-background text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <ChapterTable
        projectId={projectId}
        filteredChapters={filteredChapters}
        selectedIds={selectedIds}
        toggleChapter={toggleChapter}
      />

      {/* Floating Selected Actions Bar */}
      {selectedChapters.length > 0 && (
        <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-2 p-3 bg-background border-2 border-border shadow-hard-xl animate-in slide-in-from-bottom-2 duration-150">
          <div className="flex items-center gap-2 pl-2 font-mono">
            <span className="h-2.5 w-2.5 bg-primary" />
            <span className="text-xs font-bold uppercase text-foreground">
              [{selectedChapters.length} CHAPTER
              {selectedChapters.length > 1 ? "S" : ""} SELECTED]
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSelectedIds(new Set())}
              className="text-xs h-8 uppercase font-bold border-2 border-border"
            >
              Clear
            </Button>
            <Button
              size="sm"
              variant="lime"
              onClick={() => setIsRetranslateOpen(true)}
              className="text-xs h-8 gap-1.5 uppercase font-bold border-2 border-border shadow-hard"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Re-translate Selected
            </Button>
          </div>
        </div>
      )}

      {/* Retranslate Confirmation Modal */}
      <RetranslateDialog
        open={isRetranslateOpen}
        onOpenChange={setIsRetranslateOpen}
        projectId={projectId}
        selectedChapters={selectedChapters}
        onSuccess={() => {
          setSelectedIds(new Set());
          onRefresh?.();
        }}
      />

      {/* Translation Runs History Modal */}
      <RunHistoryDialog
        open={isHistoryOpen}
        onOpenChange={setIsHistoryOpen}
        projectId={projectId}
      />
    </div>
  );
}
