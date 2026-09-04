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
        return "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20";
      case "RETRY":
        return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20";
      case "RESUME":
        return "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20";
      default:
        return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" /> Completed
          </span>
        );
      case "RUNNING":
      case "QUEUED":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 dark:text-blue-400">
            <Clock className="h-3.5 w-3.5 animate-spin" /> {status}
          </span>
        );
      case "FAILED":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 dark:text-rose-400">
            <AlertCircle className="h-3.5 w-3.5" /> Failed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
            {status}
          </span>
        );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl w-full p-6 space-y-4 bg-card border border-border rounded-2xl shadow-xl">
        <DialogHeader className="space-y-1 text-left">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <History className="h-5 w-5" />
            </div>
            <DialogTitle className="text-lg font-bold text-foreground">
              Translation Run History
            </DialogTitle>
          </div>
          <p className="text-xs text-muted-foreground">
            Audit trail of initial, retry, and re-translation executions for
            this project.
          </p>
        </DialogHeader>

        <div className="max-h-[60vh] overflow-y-auto space-y-3 pr-1">
          {isLoading ? (
            <div className="py-8 text-center text-xs text-muted-foreground">
              Loading run history...
            </div>
          ) : runs.length === 0 ? (
            <div className="py-8 text-center text-xs text-muted-foreground">
              No translation runs recorded yet.
            </div>
          ) : (
            runs.map((run, idx) => (
              <div
                key={run.id}
                className="p-4 rounded-xl border border-border bg-secondary/20 hover:bg-secondary/30 transition-colors space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-md font-semibold border ${getTypeBadge(
                        run.type,
                      )}`}
                    >
                      Run #{runs.length - idx} • {run.type}
                    </span>
                    {getStatusBadge(run.status)}
                  </div>
                  <span className="text-[11px] text-muted-foreground">
                    {new Date(run.created_at).toLocaleString()}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-muted-foreground pt-1">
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
                  <div className="text-[11px] font-mono">
                    {run.input_tokens.toLocaleString()} in /{" "}
                    {run.output_tokens.toLocaleString()} out
                  </div>
                </div>

                {run.custom_instructions && (
                  <div className="text-[11px] text-muted-foreground italic bg-background/50 p-2 rounded-lg border border-border/40">
                    &quot;{run.custom_instructions}&quot;
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <div className="flex justify-end pt-2 border-t border-border/50">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="text-xs"
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
