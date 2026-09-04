"use client";

import { useGetAnalytics } from "@/services/analyticsService";
import {
  Activity,
  Cpu,
  Database,
  Zap,
  DollarSign,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface TokenAnalyticsProps {
  projectId: string;
}

export function TokenAnalytics({ projectId }: TokenAnalyticsProps) {
  const { analytics, isLoading, refetch } = useGetAnalytics(projectId);

  if (isLoading && !analytics) {
    return (
      <div className="p-6 rounded-2xl border border-border bg-card animate-pulse text-xs text-muted-foreground">
        Loading analytics...
      </div>
    );
  }

  if (!analytics) return null;

  return (
    <div className="rounded-2xl border border-border bg-card p-5 space-y-4 shadow-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-emerald-500" />
          <h3 className="text-sm font-semibold text-foreground">
            Token & Performance Analytics
          </h3>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => refetch()}
          className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl border border-border bg-secondary/40 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Cpu className="h-3.5 w-3.5 text-sky-500" /> Total Input Tokens
          </div>
          <p className="text-lg font-bold text-foreground font-mono">
            {analytics.input_tokens.toLocaleString()}
          </p>
          {analytics.cached_input_tokens > 0 && (
            <p className="text-[10px] text-sky-600 dark:text-sky-400">
              Cached: {analytics.cached_input_tokens.toLocaleString()}
            </p>
          )}
        </div>

        <div className="p-3.5 rounded-xl border border-border bg-secondary/40 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Zap className="h-3.5 w-3.5 text-amber-500" /> Total Output Tokens
          </div>
          <p className="text-lg font-bold text-foreground font-mono">
            {analytics.output_tokens.toLocaleString()}
          </p>
        </div>

        <div className="p-3.5 rounded-xl border border-border bg-secondary/40 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Database className="h-3.5 w-3.5 text-purple-500" /> TM Hit Rate
          </div>
          <p className="text-lg font-bold text-purple-600 dark:text-purple-400 font-mono">
            {(analytics.tm_hit_rate * 100).toFixed(1)}%
          </p>
          <p className="text-[10px] text-muted-foreground">
            {analytics.tm_hits} TM hits / {analytics.llm_calls} LLM calls
          </p>
        </div>

        <div className="p-3.5 rounded-xl border border-border bg-secondary/40 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <DollarSign className="h-3.5 w-3.5 text-emerald-500" /> Estimated
            Cost
          </div>
          <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400 font-mono">
            {analytics.estimated_cost_usd !== null
              ? `$${analytics.estimated_cost_usd.toFixed(4)}`
              : "—"}
          </p>
          <p className="text-[10px] text-muted-foreground">
            {analytics.estimated_cost_usd !== null
              ? "Based on provider rate"
              : "Pricing config n/a"}
          </p>
        </div>
      </div>
    </div>
  );
}
