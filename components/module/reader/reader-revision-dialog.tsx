import { Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ReaderState } from "./use-reader-controller";

export function ReaderRevisionDialog({
  reader,
}: {
  reader: Pick<
    ReaderState,
    "historyChunkId" | "setHistoryChunkId" | "revisions" | "loadingRevisions"
  >;
}) {
  const { historyChunkId, setHistoryChunkId, revisions, loadingRevisions } =
    reader;
  return (
    <>
      {historyChunkId && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setHistoryChunkId(null)}
        >
          <div
            className="w-full max-w-lg bg-background text-foreground rounded-lg border border-border p-5 space-y-4 max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-mono font-bold text-sm uppercase">
                Revision History
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setHistoryChunkId(null)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            {loadingRevisions ? (
              <div className="py-8 flex justify-center">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
            ) : (
              <div className="space-y-3">
                {revisions.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3 rounded border border-border space-y-1 text-xs"
                  >
                    <div className="flex justify-between font-mono text-[11px] text-muted-foreground">
                      <span>
                        Rev #{rev.revision_number} • {rev.editor_type}
                      </span>
                      <span>{new Date(rev.created_at).toLocaleString()}</span>
                    </div>
                    {rev.comment && (
                      <div className="italic text-amber-600 dark:text-amber-400">
                        {rev.comment}
                      </div>
                    )}
                    <p className="whitespace-pre-wrap">{rev.revised_text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
