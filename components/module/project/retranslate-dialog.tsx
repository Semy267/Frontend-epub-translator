"use client";

import { useState } from "react";
import {
  RefreshCw,
  AlertCircle,
  BookOpen,
  Sparkles,
  Loader2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useRetranslateChapters } from "@/services/projectService";

interface RetranslateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  selectedChapters: IChapter[];
  onSuccess?: () => void;
}

export function RetranslateDialog({
  open,
  onOpenChange,
  projectId,
  selectedChapters,
  onSuccess,
}: RetranslateDialogProps) {
  const [ignoreTm, setIgnoreTm] = useState(true);
  const [useGlossary, setUseGlossary] = useState(true);
  const [usePreviousAsInput, setUsePreviousAsInput] = useState(false);
  const [customInstructions, setCustomInstructions] = useState("");

  const { retranslateChapters, isLoading: isPending } =
    useRetranslateChapters();

  const handleConfirm = () => {
    if (selectedChapters.length === 0) return;

    retranslateChapters(
      {
        projectId,
        payload: {
          chapter_ids: selectedChapters.map((ch) => ch.id),
          ignore_tm: ignoreTm,
          use_glossary: useGlossary,
          use_previous_as_input: usePreviousAsInput,
          custom_instructions: customInstructions.trim() || undefined,
        },
      },
      {
        onSuccess: () => {
          onOpenChange(false);
          onSuccess?.();
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md w-full p-6 space-y-5 bg-card border-2 border-border rounded-none shadow-hard-xl">
        <DialogHeader className="space-y-1 text-left">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-primary text-primary-foreground border-2 border-border shadow-hard">
              <RefreshCw className="h-4 w-4" />
            </div>
            <DialogTitle className="text-base font-bold uppercase tracking-tight text-foreground font-[family-name:var(--font-space-grotesk)]">
              Re-translate {selectedChapters.length} Chapter
              {selectedChapters.length > 1 ? "s" : ""}
            </DialogTitle>
          </div>
          <p className="font-mono text-xs text-muted-foreground">
            Generate a fresh translation for selected chapters using the current
            model configuration.
          </p>
        </DialogHeader>

        {/* Selected chapters preview pill list */}
        <div className="space-y-1.5">
          <span className="font-mono text-xs font-bold text-foreground uppercase tracking-wider">
            Target Chapters
          </span>
          <div className="max-h-32 overflow-y-auto space-y-1 p-2 bg-secondary/30 border-2 border-border font-mono text-xs">
            {selectedChapters.map((ch) => (
              <div
                key={ch.id}
                className="flex items-center gap-2 text-foreground py-0.5"
              >
                <BookOpen className="h-3.5 w-3.5 text-primary shrink-0" />
                <span className="text-muted-foreground font-bold">
                  #{ch.order + 1}
                </span>
                <span className="truncate font-semibold">
                  {ch.title || `Chapter ${ch.order + 1}`}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Notice of non-destructive history */}
        <div className="flex items-start gap-2.5 p-3 bg-accent/15 border-2 border-border text-foreground font-mono text-xs">
          <AlertCircle className="h-4 w-4 shrink-0 text-accent-foreground mt-0.5" />
          <span>
            Previous translations will remain safely preserved in chapter
            revision history.
          </span>
        </div>

        {/* Translation Options */}
        <div className="space-y-2.5 pt-2 border-t-2 border-border">
          <label className="flex items-start gap-3 p-2 border-2 border-border bg-card hover:bg-secondary cursor-pointer transition-colors shadow-hard">
            <input
              type="checkbox"
              checked={ignoreTm}
              onChange={(e) => setIgnoreTm(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded-none border-2 border-border text-primary accent-primary"
            />
            <div className="space-y-0.5">
              <span className="font-mono text-xs font-bold uppercase text-foreground flex items-center gap-1.5">
                Ignore Translation Memory
                <span className="text-[10px] px-1.5 py-0.2 bg-accent-yellow text-foreground border border-border font-mono">
                  REC
                </span>
              </span>
              <p className="font-mono text-[11px] text-muted-foreground">
                Bypasses existing identical matches from previous runs to
                produce a genuinely new translation.
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 p-2 border-2 border-border bg-card hover:bg-secondary cursor-pointer transition-colors shadow-hard">
            <input
              type="checkbox"
              checked={useGlossary}
              onChange={(e) => setUseGlossary(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded-none border-2 border-border text-primary accent-primary"
            />
            <div className="space-y-0.5">
              <span className="font-mono text-xs font-bold uppercase text-foreground">
                Use Project Glossary
              </span>
              <p className="font-mono text-[11px] text-muted-foreground">
                Applies character names, terms, and custom glossary rules to the
                prompt.
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 p-2 border-2 border-border bg-card hover:bg-secondary cursor-pointer transition-colors shadow-hard">
            <input
              type="checkbox"
              checked={usePreviousAsInput}
              onChange={(e) => setUsePreviousAsInput(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded-none border-2 border-border text-primary accent-primary"
            />
            <div className="space-y-0.5">
              <span className="font-mono text-xs font-bold uppercase text-foreground">
                Use Previous Result as Reference
              </span>
              <p className="font-mono text-[11px] text-muted-foreground">
                Instructs the model to refine and improve upon the existing
                chapter translation.
              </p>
            </div>
          </label>
        </div>

        {/* Custom prompt instructions */}
        <div className="space-y-1.5">
          <label className="font-mono text-xs font-bold uppercase text-foreground flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Specific Translation Instructions (Optional)
          </label>
          <textarea
            value={customInstructions}
            onChange={(e) => setCustomInstructions(e.target.value)}
            placeholder="e.g., Translate with more natural Indonesian dialogue and formal narrative tone."
            rows={2}
            className="w-full font-mono text-xs p-2.5 border-2 border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none resize-none shadow-hard rounded-none"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t-2 border-border">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
            className="text-xs font-mono font-bold uppercase border-2 border-border"
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            variant="lime"
            onClick={handleConfirm}
            disabled={isPending || selectedChapters.length === 0}
            className="text-xs font-mono font-bold uppercase gap-1.5 border-2 border-border shadow-hard"
          >
            {isPending ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Dispatching Run...
              </>
            ) : (
              <>
                <RefreshCw className="h-3.5 w-3.5" />
                Re-translate {selectedChapters.length} Chapter
                {selectedChapters.length > 1 ? "s" : ""}
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
