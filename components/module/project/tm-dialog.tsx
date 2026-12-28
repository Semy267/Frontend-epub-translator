"use client";

import { useState } from "react";
import {
  Database,
  Download,
  Upload,
  Search,
  Loader2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import CDialog from "@/components/shared/custome/c-dialog";
import {
  getTmExportUrl,
  useImportTmx,
  useSearchTranslationMemory,
} from "@/services/tmService";
import { useDownloadFile } from "@/services/downloadService";
import { toast } from "sonner";

interface TMDialogProps {
  projectId: string;
}

export function TMDialog({ projectId }: TMDialogProps) {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"interop" | "semantic">("interop");

  // Semantic search state
  const [query, setQuery] = useState("");
  const [minSimilarity, setMinSimilarity] = useState(0.7);
  const [searchResults, setSearchResults] = useState<ISemanticTMResult[]>([]);

  const { importTmx, isLoading: isImporting } = useImportTmx();
  const { searchTranslationMemory, isSearching: searching } =
    useSearchTranslationMemory(projectId);
  const { downloadFile } = useDownloadFile();

  const handleSearch = async () => {
    if (!query.trim()) {
      toast.error("Please enter a search phrase");
      return;
    }
    try {
      const results = await searchTranslationMemory({
        query: query.trim(),
        minSimilarity,
      });
      setSearchResults(results);
      if (results.length === 0) {
        toast.info("No semantic matches found above the threshold.");
      }
    } catch {
      toast.error("Semantic search failed");
    }
  };

  const handleExportTmx = async () => {
    try {
      await downloadFile({
        url: getTmExportUrl(projectId),
        filename: `project_${projectId}.tmx`,
      });
    } catch {
      toast.error("Failed to export TMX");
    }
  };

  const handleImportTmx = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      await importTmx({ projectId, file });
    } catch {
      // Error handled globally
    } finally {
      e.target.value = "";
    }
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="gap-1.5 text-xs font-mono font-bold uppercase border-2 border-border shadow-hard"
      >
        <Database className="h-3.5 w-3.5 text-primary" />
        Translation Memory
      </Button>

      <CDialog
        open={open}
        onClose={() => setOpen(false)}
        title="TRANSLATION MEMORY & SEMANTIC VECTORS"
        classNameTitle="font-mono text-sm font-bold uppercase tracking-tight"
      >
        <div className="space-y-6">
          <div className="flex bg-secondary/50 p-1 border-2 border-border shadow-hard">
            <Button
              variant={activeTab === "interop" ? "lime" : "ghost"}
              onClick={() => setActiveTab("interop")}
              className={`flex-1 font-mono text-xs uppercase font-bold border-2 ${
                activeTab === "interop"
                  ? "border-border shadow-hard"
                  : "border-transparent text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              Interop (TMX)
            </Button>
            <Button
              variant={activeTab === "semantic" ? "lime" : "ghost"}
              onClick={() => setActiveTab("semantic")}
              className={`flex-1 font-mono text-xs uppercase font-bold border-2 ${
                activeTab === "semantic"
                  ? "border-border shadow-hard"
                  : "border-transparent text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              Semantic Search
            </Button>
          </div>

          {activeTab === "interop" ? (
            <div className="space-y-4">
              <div className="p-4 border-2 border-border bg-card shadow-hard space-y-2">
                <div className="flex items-center gap-2">
                  <Download className="h-4 w-4 text-primary" />
                  <h4 className="font-mono text-xs font-bold text-foreground uppercase tracking-wider">
                    Export TMX
                  </h4>
                </div>
                <p className="font-mono text-xs text-muted-foreground">
                  Download the current project's translation memory in standard
                  TMX 1.4 format for use in OmegaT, Trados, or other CAT tools.
                </p>
                <div className="pt-2">
                  <Button
                    onClick={handleExportTmx}
                    size="sm"
                    className="gap-2 font-mono text-xs font-bold uppercase"
                  >
                    <Download className="h-3.5 w-3.5" /> Export .tmx
                  </Button>
                </div>
              </div>

              <div className="p-4 border-2 border-border bg-card shadow-hard space-y-2">
                <div className="flex items-center gap-2">
                  <Upload className="h-4 w-4 text-primary" />
                  <h4 className="font-mono text-xs font-bold text-foreground uppercase tracking-wider">
                    Import Existing TMX
                  </h4>
                </div>
                <p className="font-mono text-xs text-muted-foreground">
                  Import previously verified translation units into this
                  project's Translation Memory memory cache.
                </p>
                <div className="pt-2">
                  <label className="inline-flex items-center gap-2 px-3 py-1.5 border-2 border-border bg-background text-xs font-mono font-bold uppercase text-foreground hover:bg-secondary cursor-pointer transition-colors shadow-hard">
                    {isImporting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    {isImporting ? "Importing TMX..." : "Choose .tmx File"}
                    <input
                      type="file"
                      accept=".tmx,.xml"
                      onChange={handleImportTmx}
                      disabled={isImporting}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-3 p-4 border-2 border-border bg-card shadow-hard">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <h4 className="font-mono text-xs font-bold text-foreground uppercase tracking-wider">
                    pgvector Cosine Search
                  </h4>
                </div>
                <p className="font-mono text-xs text-muted-foreground">
                  Query the high-dimensional vector embeddings to discover
                  cognate phrases, terminology adaptations, and style
                  precedents.
                </p>

                <div className="flex items-center gap-2">
                  <Input
                    placeholder="Search phrase (e.g. 'He smiled softly')..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                    className="text-xs h-10 font-mono border-2 border-border rounded-none shadow-hard"
                  />
                  <Button
                    size="sm"
                    onClick={handleSearch}
                    disabled={searching}
                    className="gap-1.5 text-xs font-mono font-bold uppercase h-10 shrink-0 border-2 border-border shadow-hard"
                  >
                    {searching ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Search className="h-3.5 w-3.5" />
                    )}
                    Search
                  </Button>
                </div>
              </div>

              <div className="space-y-3 max-h-[350px] overflow-y-auto custom-scrollbar pr-1">
                {searching ? (
                  <div className="py-8 flex justify-center font-mono text-xs uppercase tracking-widest text-muted-foreground">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="p-8 text-center border-2 border-dashed border-border font-mono text-xs text-muted-foreground uppercase">
                    Enter a phrase above to search semantic memory.
                  </div>
                ) : (
                  searchResults.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 border-2 border-border bg-card shadow-hard space-y-2 text-xs font-mono"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] px-2 py-0.5 bg-primary text-primary-foreground font-bold uppercase border border-border">
                          Match: {Math.round(item.similarity * 100)}%
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          Used: {item.use_count}x
                        </span>
                      </div>
                      <div className="space-y-1">
                        <p className="font-semibold text-foreground">
                          {item.source_text}
                        </p>
                        <p className="text-primary font-bold">
                          {item.translated_text}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </CDialog>
    </>
  );
}
