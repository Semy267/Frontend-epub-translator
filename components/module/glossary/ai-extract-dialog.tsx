"use client";

import { useState } from "react";
import {
  Sparkles,
  Loader2,
  Check,
  X,
  User,
  BookMarked,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import CDialog from "@/components/shared/custome/c-dialog";
import {
  useGetCandidates,
  useStartExtraction,
  useReviewCandidate,
} from "@/services/extractionService";
import { toast } from "sonner";

interface AIExtractDialogProps {
  projectId: string;
  onGlossaryUpdated: () => void;
}

export function AIExtractDialog({
  projectId,
  onGlossaryUpdated,
}: AIExtractDialogProps) {
  const [open, setOpen] = useState(false);
  const [tokenBudget, setTokenBudget] = useState(3000);

  const {
    candidates,
    isLoading: loadingCandidates,
    refetch: refetchCandidates,
  } = useGetCandidates(projectId, "PENDING");
  const startMutation = useStartExtraction(projectId);
  const reviewMutation = useReviewCandidate(projectId);

  const handleStartExtraction = async () => {
    try {
      toast.info("AI Extraction job dispatched to background worker...");
      await startMutation.mutateAsync(tokenBudget);
      toast.success("Extraction started! Checking for candidate entities...");
      setTimeout(() => refetchCandidates(), 3000);
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Failed to start extraction");
    }
  };

  const handleReview = async (
    candidateId: string,
    action: "ACCEPT" | "REJECT",
  ) => {
    try {
      await reviewMutation.mutateAsync({
        candidateId,
        action,
      });
      toast.success(
        action === "ACCEPT"
          ? "Entity accepted & added to glossary!"
          : "Entity candidate rejected",
      );
      refetchCandidates();
      onGlossaryUpdated();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Review action failed");
    }
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="gap-1.5 text-xs text-primary border-primary/40 hover:bg-primary/10"
      >
        <Sparkles className="h-3.5 w-3.5" />
        AI Auto-Extract
      </Button>

      <CDialog
        open={open}
        onClose={() => setOpen(false)}
        title="AI Glossary & Character Extraction"
      >
        <div className="space-y-5 pt-2 max-h-[75vh] overflow-y-auto custom-scrollbar pr-1">
          <div className="p-4 rounded-xl border border-border bg-secondary/30 space-y-3">
            <div className="space-y-1">
              <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">
                Entity Miner Settings
              </h4>
              <p className="text-xs text-muted-foreground">
                The AI scans early chapters to discover characters, honorifics,
                and recurring domain terminology with strict human verification.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-48">
                <label className="text-[11px] text-muted-foreground block mb-1">
                  Sample Token Budget
                </label>
                <Input
                  type="number"
                  value={tokenBudget}
                  onChange={(e) => setTokenBudget(Number(e.target.value))}
                  className="h-8 text-xs"
                />
              </div>
              <div className="pt-5">
                <Button
                  size="sm"
                  onClick={handleStartExtraction}
                  disabled={startMutation.isPending}
                  className="gap-1.5 text-xs h-8"
                >
                  {startMutation.isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  Run Discovery
                </Button>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-foreground">
                Pending Candidate Terms ({candidates.length})
              </h4>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => refetchCandidates()}
                className="text-xs h-7 text-muted-foreground hover:text-foreground"
              >
                Refresh
              </Button>
            </div>

            {loadingCandidates ? (
              <div className="py-8 flex justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : candidates.length === 0 ? (
              <div className="p-8 text-center rounded-xl border border-dashed border-border text-xs text-muted-foreground space-y-1">
                <p>No pending candidates waiting for review.</p>
                <p className="text-[11px] text-muted-foreground/80">
                  Click "Run Discovery" above to scan the book chapters.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border/60 border border-border rounded-xl overflow-hidden">
                {candidates.map((cand) => (
                  <div
                    key={cand.id}
                    className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-secondary/20 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        {cand.term_type === "CHARACTER" ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                            <User className="h-3 w-3" /> Character
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                            <BookMarked className="h-3 w-3" /> Term
                          </span>
                        )}
                        <span className="font-semibold text-sm text-foreground">
                          {cand.source_term}
                        </span>
                        <span className="text-muted-foreground text-xs">→</span>
                        <span className="text-sm font-medium text-primary">
                          {cand.suggested_translation}
                        </span>
                      </div>
                      {cand.notes && (
                        <p className="text-xs text-muted-foreground">
                          {cand.notes}
                        </p>
                      )}
                      <div className="flex items-center gap-3 text-[11px] text-muted-foreground font-mono">
                        <span>
                          Confidence: {Math.round(cand.confidence * 100)}%
                        </span>
                        <span>•</span>
                        <span>Occurrences: {cand.occurrences}x</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 self-end sm:self-center">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleReview(cand.id, "REJECT")}
                        disabled={reviewMutation.isPending}
                        className="h-7 px-2.5 text-xs text-muted-foreground hover:text-rose-500 gap-1"
                      >
                        <X className="h-3.5 w-3.5" /> Reject
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleReview(cand.id, "ACCEPT")}
                        disabled={reviewMutation.isPending}
                        className="h-7 px-2.5 text-xs gap-1"
                      >
                        <Check className="h-3.5 w-3.5" /> Accept
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </CDialog>
    </>
  );
}
