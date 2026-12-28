import { cn } from "@/lib/utils";
import type { ReaderState } from "./use-reader-controller";

export function ReaderContentsPanel({
  reader,
}: {
  reader: Pick<
    ReaderState,
    | "chapters"
    | "activeChapterId"
    | "navigateToChapter"
    | "drawer"
    | "setDrawer"
  >;
}) {
  const { chapters, activeChapterId, navigateToChapter, drawer, setDrawer } =
    reader;
  return (
    <>
      {drawer === "toc" && (
        <div className="space-y-1.5">
          {chapters.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => {
                navigateToChapter(ch.id);
                setDrawer(null);
              }}
              className={cn(
                "w-full text-left px-3 py-2.5 rounded border text-xs flex items-center justify-between gap-2 transition-colors",
                ch.id === activeChapterId
                  ? "bg-primary text-primary-foreground border-primary font-bold"
                  : "hover:bg-muted border-border",
              )}
            >
              <span className="truncate">
                {ch.order}. {ch.title || `Chapter ${ch.order}`}
              </span>
              <span className="font-mono text-[10px] opacity-75 shrink-0">
                {ch.status}
              </span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
