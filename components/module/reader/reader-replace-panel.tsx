import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ReaderState } from "./use-reader-controller";

export function ReaderReplacePanel({
  reader,
}: {
  reader: Pick<
    ReaderState,
    | "drawer"
    | "findText"
    | "setFindText"
    | "replaceText"
    | "setReplaceText"
    | "replaceScope"
    | "setReplaceScope"
    | "caseSensitive"
    | "setCaseSensitive"
    | "isReplacing"
    | "handleReplaceTerms"
  >;
}) {
  const {
    drawer,
    findText,
    setFindText,
    replaceText,
    setReplaceText,
    replaceScope,
    setReplaceScope,
    caseSensitive,
    setCaseSensitive,
    isReplacing,
    handleReplaceTerms,
  } = reader;
  return (
    <>
      {drawer === "replace" && (
        <div className="space-y-4 text-xs">
          <p className="text-muted-foreground">
            Replace a term or name consistently. Every change is saved as a
            tracked revision.
          </p>
          <div className="space-y-2">
            <label className="font-mono font-bold uppercase block">Find</label>
            <Input
              value={findText}
              onChange={(e) => setFindText(e.target.value)}
              placeholder="Old term..."
            />
          </div>
          <div className="space-y-2">
            <label className="font-mono font-bold uppercase block">
              Replace with
            </label>
            <Input
              value={replaceText}
              onChange={(e) => setReplaceText(e.target.value)}
              placeholder="New term..."
            />
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={replaceScope === "chapter" ? "default" : "outline"}
              onClick={() => setReplaceScope("chapter")}
            >
              This Chapter
            </Button>
            <Button
              size="sm"
              variant={replaceScope === "book" ? "default" : "outline"}
              onClick={() => setReplaceScope("book")}
            >
              Entire Book
            </Button>
          </div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={caseSensitive}
              onChange={(e) => setCaseSensitive(e.target.checked)}
            />
            <span>Case sensitive</span>
          </label>
          <Button
            className="w-full"
            disabled={isReplacing}
            onClick={handleReplaceTerms}
          >
            {isReplacing && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
            Apply Replacement
          </Button>
        </div>
      )}
    </>
  );
}
