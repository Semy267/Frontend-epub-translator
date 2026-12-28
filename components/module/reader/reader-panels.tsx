import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { ImageTranslatorPanel } from "./image-translator-drawer";
import { ReaderBookmarksPanel } from "./reader-bookmarks-panel";
import { ReaderContentsPanel } from "./reader-contents-panel";
import { ReaderExportPanel } from "./reader-export-panel";
import { ReaderReplacePanel } from "./reader-replace-panel";
import { ReaderSearchPanel } from "./reader-search-panel";
import { ReaderSettingsPanel } from "./reader-settings-panel";
import type { ReaderState } from "./use-reader-controller";

export const readerPanelTitles = {
  toc: "Table of Contents",
  search: "Search in Book",
  bookmarks: "Bookmarks",
  settings: "Reader Settings",
  replace: "Find & Replace Terms",
  images: "Translate Illustrations",
  export: "Export & Recompile",
} as const;

export function ReaderPanels({ reader }: { reader: ReaderState }) {
  const { drawer, setDrawer, projectId, drawerImagePath } = reader;

  return (
    <Dialog
      open={drawer !== null}
      onOpenChange={(open) => {
        if (!open) setDrawer(null);
      }}
    >
      <DialogContent
        aria-describedby={undefined}
        className="fixed inset-y-0 right-0 left-auto top-0 block h-dvh w-full max-w-md translate-x-0 translate-y-0 space-y-4 overflow-y-auto"
      >
        <div className="flex items-center justify-between gap-2 border-b pb-2">
          <DialogTitle>{drawer && readerPanelTitles[drawer]}</DialogTitle>
          <DialogClose asChild>
            <Button
              variant="ghost"
              aria-label="Close reader panel"
              className="size-11 p-0"
            >
              <X aria-hidden="true" />
            </Button>
          </DialogClose>
        </div>
        {drawer === "toc" && <ReaderContentsPanel reader={reader} />}
        {drawer === "search" && <ReaderSearchPanel reader={reader} />}
        {drawer === "bookmarks" && <ReaderBookmarksPanel reader={reader} />}
        {drawer === "settings" && <ReaderSettingsPanel reader={reader} />}
        {drawer === "replace" && <ReaderReplacePanel reader={reader} />}
        {drawer === "export" && <ReaderExportPanel reader={reader} />}
        {drawer === "images" && (
          <ImageTranslatorPanel
            projectId={projectId}
            initialPath={drawerImagePath}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
