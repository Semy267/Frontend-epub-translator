"use client";

import { Loader2 } from "lucide-react";

interface ProgressBarProps {
  job: ITranslationJob | null;
}

export function ProgressBar({ job }: ProgressBarProps) {
  if (!job) return null;

  const percentage = Math.round((job.progress || 0) * 100);

  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {job.status === "TRANSLATING" && (
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
          )}
          <span className="font-semibold text-sm text-foreground">
            {job.current_stage || "Processing"}
          </span>
        </div>
        <span className="font-bold text-sm text-primary">{percentage}%</span>
      </div>

      <div className="h-3 w-full rounded-full bg-secondary overflow-hidden">
        <div
          className="h-full bg-primary transition-all duration-500 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="grid grid-cols-3 gap-4 pt-2 border-t border-border/50 text-xs text-muted-foreground text-center">
        <div>
          <span className="block font-medium text-foreground">
            {job.input_tokens ? job.input_tokens.toLocaleString() : "0"}
          </span>
          <span>Input Tokens</span>
        </div>
        <div>
          <span className="block font-medium text-foreground">
            {job.output_tokens ? job.output_tokens.toLocaleString() : "0"}
          </span>
          <span>Output Tokens</span>
        </div>
        <div>
          <span className="block font-medium text-foreground">
            {job.cached_tokens ? job.cached_tokens.toLocaleString() : "0"}
          </span>
          <span>Cached Tokens</span>
        </div>
      </div>
    </div>
  );
}
