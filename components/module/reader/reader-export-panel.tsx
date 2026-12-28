import { Download, Loader2, Hammer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getProjectDownloadUrl } from "@/services/projectService";
import { getReaderExportUrl } from "@/services/readerService";
import type { ReaderState } from "./use-reader-controller";

export function ReaderExportPanel({
  reader,
}: {
  reader: Pick<
    ReaderState,
    "projectId" | "drawer" | "isRecompiling" | "handleRecompile"
  >;
}) {
  const { projectId, drawer, isRecompiling, handleRecompile } = reader;
  return (
    <>
      {drawer === "export" && (
        <div className="space-y-3 text-xs">
          <p className="text-muted-foreground">
            Recompile your EPUB with all reader edits or export to other
            formats.
          </p>
          <Button
            className="w-full justify-start"
            variant="outline"
            disabled={isRecompiling}
            onClick={handleRecompile}
          >
            {isRecompiling ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Hammer className="h-4 w-4 mr-2" />
            )}
            Recompile EPUB with Latest Edits
          </Button>
          <Button className="w-full justify-start" variant="outline" asChild>
            <a href={getProjectDownloadUrl(projectId)} download>
              <Download className="h-4 w-4 mr-2" />
              Download Translated EPUB
            </a>
          </Button>
          <Button className="w-full justify-start" variant="outline" asChild>
            <a
              href={getReaderExportUrl(projectId, "md")}
              target="_blank"
              rel="noreferrer"
            >
              <Download className="h-4 w-4 mr-2" />
              Export Markdown (.md)
            </a>
          </Button>
          <Button className="w-full justify-start" variant="outline" asChild>
            <a
              href={getReaderExportUrl(projectId, "txt")}
              target="_blank"
              rel="noreferrer"
            >
              <Download className="h-4 w-4 mr-2" />
              Export Plain Text (.txt)
            </a>
          </Button>
          <Button className="w-full justify-start" variant="outline" asChild>
            <a
              href={getReaderExportUrl(projectId, "html")}
              target="_blank"
              rel="noreferrer"
            >
              <Download className="h-4 w-4 mr-2" />
              Export Printable HTML (PDF-ready)
            </a>
          </Button>
        </div>
      )}
    </>
  );
}
