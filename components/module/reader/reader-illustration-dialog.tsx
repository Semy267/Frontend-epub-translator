import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import CDialog from "@/components/shared/custome/c-dialog";
import type { ReaderState } from "./use-reader-controller";

export function ReaderIllustrationDialog({
  reader,
}: {
  reader: Pick<
    ReaderState,
    | "setWorkspaceMode"
    | "setDrawer"
    | "promptImage"
    | "setPromptImage"
    | "setDrawerImagePath"
    | "setImageRenderVersion"
    | "translateImage"
    | "isTranslatingInlineImage"
  >;
}) {
  const {
    setWorkspaceMode,
    setDrawer,
    promptImage,
    setPromptImage,
    setDrawerImagePath,
    setImageRenderVersion,
    translateImage,
    isTranslatingInlineImage,
  } = reader;
  return (
    <CDialog
      open={Boolean(promptImage)}
      onClose={() => !isTranslatingInlineImage && setPromptImage(null)}
      title="Translate Illustration?"
      classNameTitle="font-mono text-sm font-bold uppercase tracking-tight"
    >
      {promptImage && (
        <div className="space-y-4 text-xs">
          <p className="text-muted-foreground">
            {promptImage.has_translated
              ? `Illustration "${promptImage.filename}" already has a translated version. Would you like to re-translate it or open the block editor?`
              : `Would you like to detect and translate the text inside "${promptImage.filename}" using Vision AI?`}
          </p>
          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isTranslatingInlineImage}
              onClick={() => setPromptImage(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isTranslatingInlineImage}
              onClick={() => {
                setDrawerImagePath(promptImage.path);
                setPromptImage(null);
                setWorkspaceMode("edit");
                setDrawer("images");
              }}
            >
              Open Block Editor
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={isTranslatingInlineImage}
              onClick={async () => {
                try {
                  const res = await translateImage(promptImage.path);
                  setImageRenderVersion((v) => v + 1);
                  toast.success(
                    res.blocks.length > 0
                      ? `Translated ${res.blocks.filter((b) => !b.decorative).length} text block(s)`
                      : "No readable text detected in this image",
                  );
                  setPromptImage(null);
                } catch (err: any) {
                  toast.error(
                    err?.response?.data?.detail ||
                      "Illustration translation failed",
                  );
                }
              }}
            >
              {isTranslatingInlineImage ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                  Translating...
                </>
              ) : promptImage.has_translated ? (
                "Re-translate"
              ) : (
                "Translate Now"
              )}
            </Button>
          </div>
        </div>
      )}
    </CDialog>
  );
}
