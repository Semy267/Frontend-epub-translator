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

  const { mutate: retranslate, isPending } = useRetranslateChapters();

  const handleConfirm = () => {
    if (selectedChapters.length === 0) return;

    retranslate(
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
      <DialogContent className="max-w-md w-full p-6 space-y-5 bg-card border border-border rounded-2xl shadow-xl">
        <DialogHeader className="space-y-1 text-left">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <RefreshCw className="h-5 w-5" />
            </div>
            <DialogTitle className="text-lg font-bold text-foreground">
              Re-translate {selectedChapters.length} Chapter
              {selectedChapters.length > 1 ? "s" : ""}
            </DialogTitle>
          </div>
          <p className="text-xs text-muted-foreground">
            Generate a fresh translation for selected chapters using the current
            model configuration.
          </p>
        </DialogHeader>

        {/* Selected chapters preview pill list */}
        <div className="space-y-2">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Target Chapters
          </span>
          <div className="max-h-32 overflow-y-auto space-y-1.5 p-2 rounded-xl bg-secondary/30 border border-border/60">
            {selectedChapters.map((ch) => (
              <div
                key={ch.id}
                className="flex items-center gap-2 text-xs text-foreground py-0.5"
              >
                <BookOpen className="h-3.5 w-3.5 text-primary shrink-0" />
                <span className="font-mono text-muted-foreground text-[11px]">
                  #{ch.order + 1}
                </span>
                <span className="truncate font-medium">
                  {ch.title || `Chapter ${ch.order + 1}`}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Notice of non-destructive history */}
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            Previous translations will remain safely preserved in chapter
            revision history.
          </span>
        </div>

        {/* Translation Options */}
        <div className="space-y-3 pt-1 border-t border-border/50">
          <label className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-secondary/40 cursor-pointer transition-colors">
            <input
              type="checkbox"
              checked={ignoreTm}
              onChange={(e) => setIgnoreTm(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-border text-primary focus:ring-primary accent-primary"
            />
            <div className="space-y-0.5">
              <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                Ignore Translation Memory
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-primary/20 text-primary font-mono">
                  Recommended
                </span>
              </span>
              <p className="text-[11px] text-muted-foreground">
                Bypasses existing identical matches from previous runs to
                produce a genuinely new translation.
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-secondary/40 cursor-pointer transition-colors">
            <input
              type="checkbox"
              checked={useGlossary}
              onChange={(e) => setUseGlossary(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-border text-primary focus:ring-primary accent-primary"
            />
            <div className="space-y-0.5">
              <span className="text-xs font-semibold text-foreground">
                Use Project Glossary
              </span>
              <p className="text-[11px] text-muted-foreground">
                Applies character names, terms, and custom glossary rules to the
                prompt.
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-secondary/40 cursor-pointer transition-colors">
            <input
              type="checkbox"
              checked={usePreviousAsInput}
              onChange={(e) => setUsePreviousAsInput(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-border text-primary focus:ring-primary accent-primary"
            />
            <div className="space-y-0.5">
              <span className="text-xs font-semibold text-foreground">
                Use Previous Result as Reference
              </span>
              <p className="text-[11px] text-muted-foreground">
                Instructs the model to refine and improve upon the existing
                chapter translation.
              </p>
            </div>
          </label>
        </div>

        {/* Custom prompt instructions */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Specific Translation Instructions (Optional)
          </label>
          <textarea
            value={customInstructions}
            onChange={(e) => setCustomInstructions(e.target.value)}
            placeholder="e.g., Translate with more natural Indonesian dialogue and formal narrative tone."
            rows={2}
            className="w-full text-xs p-2.5 rounded-xl border border-border bg-secondary/20 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/50">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
            className="text-xs"
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleConfirm}
            disabled={isPending || selectedChapters.length === 0}
            className="text-xs gap-1.5"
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
