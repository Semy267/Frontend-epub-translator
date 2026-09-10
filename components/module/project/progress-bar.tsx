"use client";

import { Loader2 } from "lucide-react";

interface ProgressBarProps {
  job: ITranslationJob | null;
}

export function ProgressBar({ job }: ProgressBarProps) {
  if (!job) return null;

  const percentage = Math.round((job.progress || 0) * 100);
  const isCompleted = job.status === "COMPLETED" || percentage >= 100;

  return (
    <div className="border-2 border-border bg-card p-5 space-y-4 shadow-hard">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {job.status === "TRANSLATING" && (
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
          )}
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-foreground">
            {job.current_stage || "Processing"}
          </span>
        </div>
        <span className="font-mono font-extrabold text-base text-primary">
          {percentage}%
        </span>
      </div>

      {/* Brutalist progress track: 14px, sharp corners, 2px border */}
      <div className="h-3.5 w-full bg-secondary border-2 border-border overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${
            isCompleted ? "bg-accent" : "bg-primary"
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* 3 cols token stat strip, divided by border-2 */}
      <div className="grid grid-cols-3 divide-x-2 divide-border border-t-2 border-border pt-3 font-mono text-center">
        <div className="px-2">
          <span className="block font-bold text-sm text-foreground">
            {job.input_tokens ? job.input_tokens.toLocaleString() : "0"}
          </span>
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Input Tokens
          </span>
        </div>
        <div className="px-2">
          <span className="block font-bold text-sm text-foreground">
            {job.output_tokens ? job.output_tokens.toLocaleString() : "0"}
          </span>
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Output Tokens
          </span>
        </div>
        <div className="px-2">
          <span className="block font-bold text-sm text-foreground">
            {job.cached_tokens ? job.cached_tokens.toLocaleString() : "0"}
          </span>
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Cached Tokens
          </span>
        </div>
      </div>
    </div>
  );
}
