"use client";

import { useState } from "react";
import {
  Sparkles,
  Loader2,
  Check,
  X,
  User,
  BookMarked,
  ArrowRight,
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
  const { startExtraction, isLoading: isStartingExtraction } =
    useStartExtraction(projectId);
  const { reviewCandidate, isLoading: isReviewingCandidate } =
    useReviewCandidate(projectId);

  const handleStartExtraction = async () => {
    try {
      toast.info("AI Extraction job dispatched to background worker...");
      await startExtraction(tokenBudget);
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
      await reviewCandidate({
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
        className="gap-1.5 text-xs font-mono font-bold uppercase border-2 border-border shadow-hard"
      >
        <Sparkles className="h-3.5 w-3.5 text-primary" />
        AI Extract <ArrowRight className="h-3 w-3" />
      </Button>

      <CDialog
        open={open}
        onClose={() => setOpen(false)}
        title="AI GLOSSARY & CHARACTER EXTRACTION"
        classNameTitle="font-mono text-sm font-bold uppercase tracking-tight"
      >
        <div className="space-y-5 pt-2 max-h-[75vh] overflow-y-auto custom-scrollbar pr-1">
          <div className="p-4 border-2 border-border bg-card shadow-hard space-y-3">
            <div className="space-y-1">
              <h4 className="font-mono text-xs font-bold text-foreground uppercase tracking-wider">
                Entity Miner Settings
              </h4>
              <p className="font-mono text-xs text-muted-foreground">
                The AI scans early chapters to discover characters, honorifics,
                and recurring domain terminology with strict human verification.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-48">
                <label className="font-mono text-[10px] uppercase font-bold text-muted-foreground block mb-1">
                  Sample Token Budget
                </label>
                <Input
                  type="number"
                  value={tokenBudget}
                  onChange={(e) => setTokenBudget(Number(e.target.value))}
                  className="h-9 text-xs font-mono border-2 border-border rounded-none shadow-hard"
                />
              </div>
              <div className="pt-5 font-mono">
                <Button
                  size="sm"
                  variant="default"
                  onClick={handleStartExtraction}
                  disabled={isStartingExtraction}
                  className="gap-1.5 text-xs font-bold uppercase h-9 border-2 border-border shadow-hard"
                >
                  {isStartingExtraction ? (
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
              <h4 className="font-mono text-xs font-bold uppercase text-foreground">
                Pending Candidate Terms [{candidates.length}]
              </h4>
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetchCandidates()}
                className="text-xs h-7 font-mono font-bold uppercase border-2 border-border"
              >
                Refresh
              </Button>
            </div>

            {loadingCandidates ? (
              <div className="py-8 flex justify-center font-mono text-xs uppercase tracking-widest text-muted-foreground">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : candidates.length === 0 ? (
              <div className="p-8 text-center border-2 border-dashed border-border bg-card font-mono text-xs text-muted-foreground uppercase space-y-1">
                <p>No pending candidates waiting for review.</p>
                <p className="text-[11px] text-muted-foreground/80">
                  Click "Run Discovery" above to scan the book chapters.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {candidates.map((cand) => (
                  <div
                    key={cand.id}
                    className="p-3.5 border-2 border-border bg-card shadow-hard flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 font-mono">
                      <div className="flex items-center gap-2">
                        {cand.term_type === "CHARACTER" ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 bg-accent-yellow text-foreground border border-border">
                            <User className="h-3 w-3" /> Character
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 bg-primary text-primary-foreground border border-border">
                            <BookMarked className="h-3 w-3" /> Term
                          </span>
                        )}
                        <span className="font-bold text-sm text-foreground">
                          {cand.source_term}
                        </span>
                        <span className="text-muted-foreground text-xs">→</span>
                        <span className="text-sm font-bold text-primary">
                          {cand.suggested_translation}
                        </span>
                      </div>
                      {cand.notes && (
                        <p className="text-xs text-muted-foreground">
                          {cand.notes}
                        </p>
                      )}
                      <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                        <span>
                          Confidence: {Math.round(cand.confidence * 100)}%
                        </span>
                        <span>•</span>
                        <span>Occurrences: {cand.occurrences}x</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center font-mono">
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleReview(cand.id, "REJECT")}
                        disabled={isReviewingCandidate}
                        className="h-8 px-2.5 text-xs font-bold uppercase gap-1 border-2 border-border shadow-hard"
                      >
                        <X className="h-3.5 w-3.5" /> Reject
                      </Button>
                      <Button
                        size="sm"
                        variant="lime"
                        onClick={() => handleReview(cand.id, "ACCEPT")}
                        disabled={isReviewingCandidate}
                        className="h-8 px-2.5 text-xs font-bold uppercase gap-1 border-2 border-border shadow-hard"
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
