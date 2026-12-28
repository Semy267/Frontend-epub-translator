import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ReaderState } from "./use-reader-controller";

export function ReaderBookmarksPanel({
  reader,
}: {
  reader: Pick<
    ReaderState,
    | "readerState"
    | "persistState"
    | "navigateToChapter"
    | "drawer"
    | "setDrawer"
  >;
}) {
  const { readerState, persistState, navigateToChapter, drawer, setDrawer } =
    reader;
  return (
    <>
      {drawer === "bookmarks" && (
        <div className="space-y-2">
          {readerState.bookmarks.length === 0 ? (
            <p className="text-xs text-muted-foreground py-8 text-center">
              No bookmarks yet. Click any paragraph while reading to bookmark
              it.
            </p>
          ) : (
            readerState.bookmarks.map((bm) => (
              <div
                key={bm.id}
                className="p-3 rounded border border-border flex items-start justify-between gap-2"
              >
                <button
                  type="button"
                  onClick={() => {
                    navigateToChapter(bm.chapter_id, bm.chunk_index);
                    setDrawer(null);
                  }}
                  className="text-left space-y-1 flex-1"
                >
                  <div className="text-xs font-bold">
                    {bm.chapter_title || "Chapter"} • #{bm.chunk_index + 1}
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {bm.snippet}
                  </p>
                </button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    persistState({
                      bookmarks: readerState.bookmarks.filter(
                        (b) => b.id !== bm.id,
                      ),
                    })
                  }
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))
          )}
        </div>
      )}
    </>
  );
}
