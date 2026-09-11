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
  ArrowRight,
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

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return (
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase px-2 py-0.5 bg-accent text-accent-foreground border-2 border-border">
            <CheckCircle2 className="h-3 w-3" /> Completed
          </span>
        );
      case "FAILED":
        return (
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase px-2 py-0.5 bg-destructive text-destructive-foreground border-2 border-border">
            <XCircle className="h-3 w-3" /> Failed
          </span>
        );
      case "REFUSED":
        return (
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase px-2 py-0.5 bg-accent-coral text-white border-2 border-border">
            <AlertTriangle className="h-3 w-3" /> Refused
          </span>
        );
      case "TRANSLATING":
        return (
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase px-2 py-0.5 bg-primary text-primary-foreground border-2 border-border">
            <Loader2 className="h-3 w-3 animate-spin" /> Translating
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase px-2 py-0.5 bg-secondary text-muted-foreground border-2 border-border">
            <Clock className="h-3 w-3" /> Pending
          </span>
        );
    }
  };

  return (
    <div className="border-2 border-border bg-card p-6 space-y-5 shadow-hard">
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

        <div className="inline-flex border-2 border-border shadow-hard bg-background divide-x-2 divide-border">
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
              onClick={() => setFilterTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-mono font-bold uppercase transition-colors ${
                filterTab === tab.id
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chapters Table */}
      {!filteredChapters || filteredChapters.length === 0 ? (
        <div className="border-2 border-dashed border-border py-12 text-center font-mono text-xs text-muted-foreground uppercase tracking-widest">
          No chapters match the selected filter.
        </div>
      ) : (
        <div className="border-2 border-border overflow-x-auto shadow-hard">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-foreground text-background font-mono text-xs font-bold uppercase tracking-wider divide-x divide-background/20">
                <th className="w-12 py-2.5 px-3 text-center">CB</th>
                <th className="w-16 py-2.5 px-3">#</th>
                <th className="py-2.5 px-4">Title</th>
                <th className="w-40 py-2.5 px-4">Status</th>
                <th className="w-28 py-2.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-border bg-card font-mono text-xs">
              {filteredChapters.map((ch) => {
                const isSelected = selectedIds.has(ch.id);
                return (
                  <tr
                    key={ch.id}
                    onClick={() => toggleChapter(ch.id)}
                    className={`cursor-pointer transition-colors divide-x-2 divide-border ${
                      isSelected
                        ? "bg-accent-yellow/15 hover:bg-accent-yellow/25"
                        : "hover:bg-secondary/40"
                    }`}
                  >
                    <td className="py-3 px-3 text-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {}}
                        className="h-4 w-4 rounded-none border-2 border-border accent-primary cursor-pointer"
                      />
                    </td>
                    <td className="py-3 px-3 font-bold text-muted-foreground">
                      #{String(ch.order + 1).padStart(2, "0")}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-sm text-foreground uppercase tracking-tight font-[family-name:var(--font-space-grotesk)]">
                        {ch.title || `Chapter ${ch.order + 1}`}
                      </p>
                      <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-0.5 font-mono">
                        <span className="truncate">{ch.source_identifier}</span>
                        {ch.output_tokens ? (
                          <>
                            <span>•</span>
                            <span>
                              {ch.output_tokens.toLocaleString()} tokens
                            </span>
                          </>
                        ) : null}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      {renderStatusBadge(ch.status || "PENDING")}
                    </td>
                    <td
                      className="py-3 px-4 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button
                        asChild
                        size="sm"
                        variant="outline"
                        className="h-8 px-2.5 text-xs font-mono font-bold uppercase gap-1 border-2 border-border"
                      >
                        <Link href={`/projects/${projectId}/chapters/${ch.id}`}>
                          View <ArrowRight className="h-3 w-3" />
                        </Link>
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Floating Selected Actions Bar */}
      {selectedChapters.length > 0 && (
        <div className="sticky bottom-4 z-20 flex items-center justify-between p-3.5 bg-background border-2 border-border shadow-hard-xl animate-in slide-in-from-bottom-2 duration-150">
          <div className="flex items-center gap-2 pl-2 font-mono">
            <span className="h-2.5 w-2.5 bg-primary" />
            <span className="text-xs font-bold uppercase text-foreground">
              [{selectedChapters.length} CHAPTER
              {selectedChapters.length > 1 ? "S" : ""} SELECTED]
            </span>
          </div>

          <div className="flex items-center gap-2 font-mono">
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
