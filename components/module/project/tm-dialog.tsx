"use client";

import { useState } from "react";
import {
  Database,
  Download,
  Upload,
  Search,
  Loader2,
  Sparkles,
  FileCode,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import CDialog from "@/components/shared/custome/c-dialog";
import { tmService } from "@/services/tmService";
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
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<ISemanticTMResult[]>([]);

  // TMX upload state
  const [uploading, setUploading] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) {
      toast.error("Please enter a search phrase");
      return;
    }
    setSearching(true);
    try {
      const results = await tmService.semanticSearch(
        projectId,
        query.trim(),
        5,
        minSimilarity,
      );
      setSearchResults(results);
      if (results.length === 0) {
        toast.info("No semantic matches found above the threshold.");
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Semantic search failed");
    } finally {
      setSearching(false);
    }
  };

  const handleExportTmx = () => {
    const url = tmService.getExportUrl(projectId, "tmx");
    window.open(url, "_blank");
  };

  const handleImportTmx = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const res = await tmService.importTmx(projectId, file);
      toast.success(
        `TMX Import complete! ${res.imported} new segments, ${res.updated} updated.`,
      );
      e.target.value = "";
    } catch (err: any) {
      toast.error(err?.message || "Failed to import TMX file");
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="gap-1.5 text-xs"
      >
        <Database className="h-3.5 w-3.5" />
        Translation Memory
      </Button>

      <CDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Translation Memory & Semantic Vectors"
      >
        <div className="space-y-5 pt-2">
          {/* Tabs */}
          <div className="flex items-center rounded-lg border border-border bg-secondary/40 p-1">
            <button
              type="button"
              onClick={() => setActiveTab("interop")}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
                activeTab === "interop"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              TMX Standards Interop
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("semantic")}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
                activeTab === "semantic"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Semantic Vector Explorer
            </button>
          </div>

          {activeTab === "interop" ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-border bg-secondary/30 space-y-2">
                <div className="flex items-center gap-2">
                  <FileCode className="h-4 w-4 text-primary" />
                  <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">
                    OSCAR TMX 1.4b Export
                  </h4>
                </div>
                <p className="text-xs text-muted-foreground">
                  Export your project's Translation Memory to standard TMX
                  format compatible with SDL Trados, MemoQ, OmegaT, and CAT
                  tools.
                </p>
                <div className="pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleExportTmx}
                    className="gap-1.5 text-xs"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download TMX File
                  </Button>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-border bg-secondary/30 space-y-2">
                <div className="flex items-center gap-2">
                  <Upload className="h-4 w-4 text-primary" />
                  <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">
                    Import Existing TMX
                  </h4>
                </div>
                <p className="text-xs text-muted-foreground">
                  Import previously verified translation units into this
                  project's Translation Memory memory cache.
                </p>
                <div className="pt-2">
                  <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-border bg-card text-xs font-medium text-foreground hover:bg-secondary cursor-pointer transition-colors">
                    {uploading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    {uploading ? "Importing TMX..." : "Choose .tmx File"}
                    <input
                      type="file"
                      accept=".tmx,.xml"
                      onChange={handleImportTmx}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-3 p-4 rounded-xl border border-border bg-secondary/30">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">
                    pgvector Cosine Search
                  </h4>
                </div>
                <p className="text-xs text-muted-foreground">
                  Query the high-dimensional vector embeddings to discover
                  cognate phrases, terminology adaptations, and style
                  precedents.
                </p>

                <div className="flex items-center gap-2">
                  <Input
                    placeholder="Search query (e.g. 'He smiled softly')..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                    className="text-xs h-9"
                  />
                  <Button
                    size="sm"
                    onClick={handleSearch}
                    disabled={searching}
                    className="gap-1.5 text-xs h-9 shrink-0"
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
                  <div className="py-8 flex justify-center">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="p-8 text-center rounded-xl border border-dashed border-border text-xs text-muted-foreground">
                    Enter a phrase above to search semantic memory.
                  </div>
                ) : (
                  searchResults.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl border border-border bg-card space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">
                          Match: {Math.round(item.similarity * 100)}%
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          Used: {item.use_count}x
                        </span>
                      </div>
                      <div className="space-y-1">
                        <p className="font-medium text-foreground">
                          {item.source_text}
                        </p>
                        <p className="text-primary">{item.translated_text}</p>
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
