"use client";

import {
  History,
  CheckCircle2,
  AlertCircle,
  Clock,
  Cpu,
  Layers,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useGetProjectRuns } from "@/services/projectService";

interface RunHistoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
}

export function RunHistoryDialog({
  open,
  onOpenChange,
  projectId,
}: RunHistoryDialogProps) {
  const { runs, isLoading } = useGetProjectRuns(projectId);

  const getTypeBadge = (type: string) => {
    switch (type) {
      case "RETRANSLATE":
        return "bg-accent-yellow text-foreground border-2 border-border";
      case "RETRY":
        return "bg-accent-coral text-white border-2 border-border";
      case "RESUME":
        return "bg-primary text-primary-foreground border-2 border-border";
      default:
        return "bg-accent text-accent-foreground border-2 border-border";
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return (
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase text-accent-foreground dark:text-accent">
            <CheckCircle2 className="h-3.5 w-3.5" /> Completed
          </span>
        );
      case "RUNNING":
      case "QUEUED":
        return (
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase text-primary">
            <Clock className="h-3.5 w-3.5 animate-spin" /> {status}
          </span>
        );
      case "FAILED":
        return (
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase text-destructive">
            <AlertCircle className="h-3.5 w-3.5" /> Failed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase text-muted-foreground">
            {status}
          </span>
        );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl w-full p-6 space-y-4 bg-card border-2 border-border rounded-none shadow-hard-xl">
        <DialogHeader className="space-y-1 text-left">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-foreground text-background border-2 border-border shadow-hard">
              <History className="h-4 w-4 text-background" />
            </div>
            <DialogTitle className="text-base font-bold uppercase tracking-tight text-foreground font-[family-name:var(--font-space-grotesk)]">
              Translation Run History
            </DialogTitle>
          </div>
          <p className="font-mono text-xs text-muted-foreground">
            Audit trail of initial, retry, and re-translation executions for
            this project.
          </p>
        </DialogHeader>

        <div className="max-h-[60vh] overflow-y-auto space-y-3 pr-1">
          {isLoading ? (
            <div className="py-8 text-center font-mono text-xs uppercase tracking-widest text-muted-foreground">
              Loading run history...
            </div>
          ) : runs.length === 0 ? (
            <div className="py-8 text-center font-mono text-xs uppercase tracking-widest text-muted-foreground">
              No translation runs recorded yet.
            </div>
          ) : (
            runs.map((run, idx) => (
              <div
                key={run.id}
                className="p-4 border-2 border-border bg-card shadow-hard space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs px-2 py-0.5 font-mono font-bold uppercase ${getTypeBadge(
                        run.type,
                      )}`}
                    >
                      Run #{runs.length - idx} • {run.type}
                    </span>
                    {getStatusBadge(run.status)}
                  </div>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {new Date(run.created_at).toLocaleString()}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-mono text-muted-foreground pt-1 border-t border-border">
                  <div className="flex items-center gap-1.5">
                    <Cpu className="h-3.5 w-3.5 text-primary" />
                    <span className="truncate">
                      {run.model || "Default Model"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5 text-primary" />
                    <span>
                      {run.selected_chapter_ids
                        ? `${run.selected_chapter_ids.length} Chapters`
                        : "All Chapters"}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono font-bold text-foreground">
                    {run.input_tokens.toLocaleString()} in /{" "}
                    {run.output_tokens.toLocaleString()} out
                  </div>
                </div>

                {run.custom_instructions && (
                  <div className="font-mono text-[11px] text-foreground bg-secondary/40 p-2 border border-border">
                    &quot;{run.custom_instructions}&quot;
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <div className="flex justify-end pt-2 border-t-2 border-border">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="text-xs font-mono font-bold uppercase border-2 border-border"
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
