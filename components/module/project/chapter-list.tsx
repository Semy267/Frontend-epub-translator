"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Loader2,
  Clock,
  Eye,
  RefreshCw,
  History,
  RotateCcw,
  CheckSquare,
  Square,
  Filter,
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

  const { mutate: retryFailed, isPending: retryingFailed } =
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

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return (
          <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="h-3 w-3" /> Completed
          </span>
        );
      case "FAILED":
        return (
          <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
            <XCircle className="h-3 w-3" /> Failed
          </span>
        );
      case "REFUSED":
        return (
          <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
            <AlertTriangle className="h-3 w-3" /> Refused
          </span>
        );
      case "TRANSLATING":
        return (
          <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
            <Loader2 className="h-3 w-3 animate-spin" /> Translating
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium bg-secondary text-muted-foreground border border-border">
            <Clock className="h-3 w-3" /> Pending
          </span>
        );
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-6 space-y-4 shadow-xs">
      {/* Header with Title and Global Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-semibold text-foreground text-lg flex items-center gap-2">
            Book Chapters
            <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-muted-foreground font-mono font-normal">
              {chapters.length}
            </span>
          </h3>
          <p className="text-xs text-muted-foreground">
            Select chapters for targeted re-translation or preview content.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {failedChapters.length > 0 && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleRetryFailed}
              disabled={retryingFailed}
              className="gap-1.5 text-xs text-rose-600 dark:text-rose-400 border-rose-500/30 hover:bg-rose-500/10"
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
            className="gap-1.5 text-xs"
          >
            <History className="h-3.5 w-3.5" /> Runs History
          </Button>
        </div>
      </div>

      {/* Filter Tabs & Master Checkbox Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-border/50">
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={toggleSelectAll}
            className="h-8 px-2.5 text-xs gap-1.5 text-muted-foreground hover:text-foreground"
          >
            {allFilteredSelected ? (
              <CheckSquare className="h-4 w-4 text-primary" />
            ) : (
              <Square className="h-4 w-4" />
            )}
            <span>Select All Filtered</span>
          </Button>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-secondary/30 border border-border/40 text-xs">
          <Filter className="h-3.5 w-3.5 text-muted-foreground ml-1.5" />
          <button
            type="button"
            onClick={() => setFilterTab("ALL")}
            className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
              filterTab === "ALL"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            All ({chapters.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterTab("COMPLETED")}
            className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
              filterTab === "COMPLETED"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Completed ({chapters.filter((c) => c.status === "COMPLETED").length}
            )
          </button>
          <button
            type="button"
            onClick={() => setFilterTab("FAILED")}
            className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
              filterTab === "FAILED"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Failed / Refused ({failedChapters.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterTab("PENDING")}
            className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
              filterTab === "PENDING"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Pending (
            {
              chapters.filter(
                (c) => c.status === "PENDING" || c.status === "TRANSLATING",
              ).length
            }
            )
          </button>
        </div>
      </div>

      {/* Chapters list */}
      {!filteredChapters || filteredChapters.length === 0 ? (
        <p className="text-xs text-muted-foreground py-8 text-center">
          No chapters match the selected filter.
        </p>
      ) : (
        <div className="divide-y divide-border/50 border border-border rounded-xl overflow-hidden">
          {filteredChapters.map((ch) => {
            const isSelected = selectedIds.has(ch.id);
            return (
              <div
                key={ch.id}
                onClick={() => toggleChapter(ch.id)}
                className={`p-3.5 flex items-center justify-between cursor-pointer transition-colors ${
                  isSelected
                    ? "bg-primary/5 hover:bg-primary/10"
                    : "hover:bg-secondary/20"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 pr-4">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => {}} // handled by row click
                    className="h-4 w-4 rounded border-border text-primary focus:ring-primary accent-primary shrink-0"
                  />
                  <span className="text-xs font-mono text-muted-foreground w-7 shrink-0">
                    #{ch.order + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="font-medium text-sm text-foreground truncate">
                      {ch.title || `Chapter ${ch.order + 1}`}
                    </p>
                    <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-0.5">
                      <span className="truncate font-mono">
                        {ch.source_identifier}
                      </span>
                      {ch.output_tokens ? (
                        <>
                          <span>•</span>
                          <span>
                            {ch.output_tokens.toLocaleString()} tokens
                          </span>
                        </>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div
                  className="flex items-center gap-3 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  {renderStatusBadge(ch.status || "PENDING")}
                  <Link href={`/projects/${projectId}/chapters/${ch.id}`}>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="gap-1.5 text-xs h-8 px-2.5 text-muted-foreground hover:text-foreground"
                    >
                      <Eye className="h-3.5 w-3.5" /> Preview
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Floating / Sticky Selected Actions Bar */}
      {selectedChapters.length > 0 && (
        <div className="sticky bottom-4 z-20 flex items-center justify-between p-3.5 rounded-2xl bg-card/95 backdrop-blur-md border border-primary/30 shadow-2xl animate-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center gap-2 pl-2">
            <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs font-semibold text-foreground">
              {selectedChapters.length} chapter
              {selectedChapters.length > 1 ? "s" : ""} selected
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSelectedIds(new Set())}
              className="text-xs h-8"
            >
              Clear Selection
            </Button>
            <Button
              size="sm"
              onClick={() => setIsRetranslateOpen(true)}
              className="text-xs h-8 gap-1.5 shadow-xs"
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
