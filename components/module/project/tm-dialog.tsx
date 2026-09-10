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
        <div className="space-y-5 pt-2">
          {/* Tabs */}
          <div className="inline-flex w-full border-2 border-border shadow-hard bg-background divide-x-2 divide-border">
            <button
              type="button"
              onClick={() => setActiveTab("interop")}
              className={`flex-1 py-2 text-xs font-mono font-bold uppercase transition-colors ${
                activeTab === "interop"
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              TMX Standards Interop
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("semantic")}
              className={`flex-1 py-2 text-xs font-mono font-bold uppercase transition-colors ${
                activeTab === "semantic"
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              Semantic Vector Explorer
            </button>
          </div>

          {activeTab === "interop" ? (
            <div className="space-y-4">
              <div className="p-4 border-2 border-border bg-card shadow-hard space-y-2">
                <div className="flex items-center gap-2">
                  <FileCode className="h-4 w-4 text-primary" />
                  <h4 className="font-mono text-xs font-bold text-foreground uppercase tracking-wider">
                    OSCAR TMX 1.4b Export
                  </h4>
                </div>
                <p className="font-mono text-xs text-muted-foreground">
                  Export your project's Translation Memory to standard TMX
                  format compatible with SDL Trados, MemoQ, OmegaT, and CAT
                  tools.
                </p>
                <div className="pt-2">
                  <Button
                    size="sm"
                    variant="lime"
                    onClick={handleExportTmx}
                    className="gap-1.5 text-xs font-mono font-bold uppercase border-2 border-border shadow-hard"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download TMX File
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
