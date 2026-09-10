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
      <div className="p-6 border-2 border-border bg-card font-mono text-xs text-muted-foreground uppercase tracking-widest shadow-hard">
        Loading Analytics...
      </div>
    );
  }

  if (!analytics) return null;

  return (
    <div className="border-2 border-border bg-card p-5 space-y-4 shadow-hard">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" />
          <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-foreground">
            TOKEN & PERFORMANCE ANALYTICS
          </h3>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          className="h-8 w-8 p-0 border-2 border-border"
          title="Refresh analytics"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 border-2 border-border bg-secondary/30 space-y-1">
          <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-muted-foreground">
            <Cpu className="h-3.5 w-3.5 text-primary" /> Input Tokens
          </div>
          <p className="text-xl font-bold text-foreground font-mono">
            {analytics.input_tokens.toLocaleString()}
          </p>
          {analytics.cached_input_tokens > 0 && (
            <p className="font-mono text-[10px] text-primary">
              Cached: {analytics.cached_input_tokens.toLocaleString()}
            </p>
          )}
        </div>

        <div className="p-3.5 border-2 border-border bg-secondary/30 space-y-1">
          <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-muted-foreground">
            <Zap className="h-3.5 w-3.5 text-accent-yellow" /> Output Tokens
          </div>
          <p className="text-xl font-bold text-foreground font-mono">
            {analytics.output_tokens.toLocaleString()}
          </p>
        </div>

        <div className="p-3.5 border-2 border-border bg-secondary/30 space-y-1">
          <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-muted-foreground">
            <Database className="h-3.5 w-3.5 text-accent-foreground dark:text-accent" />{" "}
            TM Hit Rate
          </div>
          <p className="text-xl font-bold text-accent-foreground dark:text-accent font-mono">
            {(analytics.tm_hit_rate * 100).toFixed(1)}%
          </p>
          <p className="font-mono text-[10px] text-muted-foreground">
            {analytics.tm_hits} hits / {analytics.llm_calls} calls
          </p>
        </div>

        <div className="p-3.5 border-2 border-border bg-secondary/30 space-y-1">
          <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-muted-foreground">
            <DollarSign className="h-3.5 w-3.5 text-primary" /> Est. Cost
          </div>
          <p className="text-xl font-bold text-foreground font-mono">
            {analytics.estimated_cost_usd !== null
              ? `$${analytics.estimated_cost_usd.toFixed(4)}`
              : "—"}
          </p>
          <p className="font-mono text-[10px] text-muted-foreground">
            {analytics.estimated_cost_usd !== null
              ? "Provider rate estimate"
              : "Pricing config n/a"}
          </p>
        </div>
      </div>
    </div>
  );
}
