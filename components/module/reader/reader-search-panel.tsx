import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import type { ReaderState } from "./use-reader-controller";

export function ReaderSearchPanel({
  reader,
}: {
  reader: Pick<
    ReaderState,
    | "navigateToChapter"
    | "drawer"
    | "setDrawer"
    | "searchQuery"
    | "setSearchQuery"
    | "searchScope"
    | "setSearchScope"
    | "searchResults"
    | "isSearching"
  >;
}) {
  const {
    navigateToChapter,
    drawer,
    setDrawer,
    searchQuery,
    setSearchQuery,
    searchScope,
    setSearchScope,
    searchResults,
    isSearching,
  } = reader;
  return (
    <>
      {drawer === "search" && (
        <div className="space-y-4">
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search words or character names..."
            autoFocus
          />
          <div className="flex gap-1.5 text-xs font-mono">
            {(["all", "translated", "source"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSearchScope(s)}
                className={cn(
                  "px-2.5 py-1 rounded border uppercase",
                  searchScope === s
                    ? "bg-foreground text-background"
                    : "border-border",
                )}
              >
                {s}
              </button>
            ))}
          </div>
          {isSearching && (
            <div className="py-6 flex justify-center">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
          )}
          {searchResults && (
            <div className="space-y-2">
              <p className="text-xs font-mono text-muted-foreground">
                {searchResults.total} match(es) found
              </p>
              {searchResults.hits.map((hit) => (
                <button
                  key={hit.chunk_id}
                  type="button"
                  onClick={() => {
                    navigateToChapter(hit.chapter_id, hit.chunk_index);
                    setDrawer(null);
                  }}
                  className="w-full text-left p-3 rounded border border-border hover:bg-muted space-y-1"
                >
                  <div className="text-xs font-bold flex justify-between">
                    <span>
                      {hit.chapter_title || `Chapter ${hit.chapter_order}`}
                    </span>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      #{hit.chunk_index + 1}
                    </span>
                  </div>
                  {hit.translated_snippet && (
                    <p className="text-xs line-clamp-2">
                      {hit.translated_snippet}
                    </p>
                  )}
                  <p className="text-[11px] text-muted-foreground line-clamp-2">
                    {hit.source_snippet}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
