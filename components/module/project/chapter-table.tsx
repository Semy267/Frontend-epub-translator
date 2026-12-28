"use client";

import Link from "next/link";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Loader2,
  Clock,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
export function ChapterTable({
  projectId,
  filteredChapters,
  selectedIds,
  toggleChapter,
}: {
  projectId: string;
  filteredChapters: IChapter[];
  selectedIds: Set<string>;
  toggleChapter: (id: string) => void;
}) {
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
    <>
      {!filteredChapters || filteredChapters.length === 0 ? (
        <div className="border-2 border-dashed border-border py-12 text-center font-mono text-xs text-muted-foreground uppercase tracking-widest">
          No chapters match the selected filter.
        </div>
      ) : (
        <>
          <ul className="divide-y-2 divide-border border-2 border-border bg-card shadow-hard md:hidden">
            {filteredChapters.map((chapter) => (
              <li key={chapter.id} className="space-y-2 p-3">
                <label className="flex min-h-11 items-center gap-2 font-bold">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(chapter.id)}
                    onChange={() => toggleChapter(chapter.id)}
                    className="size-4 shrink-0 accent-primary"
                  />
                  <span className="min-w-0 break-words">
                    {chapter.title || `Chapter ${chapter.order + 1}`}
                  </span>
                </label>
                <p
                  className="truncate font-mono text-xs text-muted-foreground"
                  title={chapter.source_identifier}
                >
                  {chapter.source_identifier}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {renderStatusBadge(chapter.status)}
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className="min-h-11"
                  >
                    <Link
                      href={`/projects/${projectId}/chapters/${chapter.id}`}
                    >
                      View <ArrowRight aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          <div className="hidden border-2 border-border overflow-x-auto shadow-hard md:block">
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
                          aria-label={`Select ${ch.title || `chapter ${ch.order + 1}`}`}
                          checked={isSelected}
                          onChange={() => toggleChapter(ch.id)}
                          onClick={(event) => event.stopPropagation()}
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
                          <span className="truncate">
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
                          <Link
                            href={`/projects/${projectId}/chapters/${ch.id}`}
                          >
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
        </>
      )}
    </>
  );
}
