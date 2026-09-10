"use client";

import { useState } from "react";
import { Upload, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  glossaryService,
  IGlossaryImportResult,
} from "@/services/glossaryService";
import { toast } from "sonner";

interface GlossaryImportDialogProps {
  projectId: string;
  onSuccess: () => void;
}

export function GlossaryImportDialog({
  projectId,
  onSuccess,
}: GlossaryImportDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<IGlossaryImportResult | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setResult(null);

    try {
      const res = await glossaryService.importGlossary(projectId, file);
      setResult(res);
      toast.success(
        `Berhasil mengimpor ${res.imported} istilah baru (${res.updated} diperbarui)`,
      );
      onSuccess();
    } catch (err: any) {
      toast.error(err?.message || "Gagal mengimpor berkas glosarium");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(true)}
        className="gap-2 text-xs font-mono font-bold uppercase border-2 border-border shadow-hard"
      >
        <Upload className="h-3.5 w-3.5" /> Import (CSV/TBX)
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md border-2 border-border bg-card p-6 space-y-4 shadow-hard-xl rounded-none">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold uppercase tracking-tight text-foreground flex items-center gap-2 font-[family-name:var(--font-space-grotesk)]">
                <FileText className="h-5 w-5 text-primary" /> Import Glossary
              </h3>
              <button
                onClick={() => {
                  setIsOpen(false);
                  setResult(null);
                }}
                className="text-foreground hover:bg-secondary border-2 border-border p-1 font-mono font-bold text-xs"
              >
                ✕
              </button>
            </div>

            <p className="text-xs font-mono text-muted-foreground leading-relaxed">
              Upload file in <strong>CSV</strong> or <strong>JSON/TBX</strong>{" "}
              format with columns{" "}
              <code className="text-primary font-bold">
                source_term, target_term, description
              </code>
              .
            </p>

            <div className="border-2 border-dashed border-border p-6 text-center bg-background shadow-hard">
              <input
                type="file"
                accept=".csv,.json,.tbx"
                id="glossary-file-input"
                className="hidden"
                onChange={handleFileChange}
                disabled={uploading}
              />
              <label
                htmlFor="glossary-file-input"
                className="cursor-pointer flex flex-col items-center gap-2"
              >
                <div className="p-2.5 bg-secondary border-2 border-border text-foreground shadow-hard">
                  <Upload className="h-5 w-5" />
                </div>
                <span className="text-xs font-mono font-bold uppercase text-foreground">
                  {uploading
                    ? "Uploading & Parsing..."
                    : "Click to select CSV/TBX file"}
                </span>
                <span className="text-[10px] font-mono text-muted-foreground">
                  Max 5MB
                </span>
              </label>
            </div>

            {result && (
              <div className="p-3 border-2 border-border bg-accent/20 text-xs font-mono space-y-1">
                <p className="font-bold text-accent-foreground">
                  ✓ Import Complete
                </p>
                <p className="text-muted-foreground">
                  New terms: <b>{result.imported}</b> | Updated:{" "}
                  <b>{result.updated}</b>
                </p>
              </div>
            )}

            <div className="flex justify-end pt-2 border-t-2 border-border font-mono">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsOpen(false);
                  setResult(null);
                }}
                className="text-xs uppercase font-bold border-2 border-border"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
