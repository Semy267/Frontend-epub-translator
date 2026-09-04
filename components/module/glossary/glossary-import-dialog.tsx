"use client";

import { useState } from "react";
import { Upload, AlertCircle, CheckCircle2, FileText } from "lucide-react";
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
        className="gap-2 text-xs border-border bg-card hover:bg-secondary text-foreground"
      >
        <Upload className="h-3.5 w-3.5" /> Impor (CSV / JSON)
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" /> Impor Berkas
                Glosarium
              </h3>
              <button
                onClick={() => {
                  setIsOpen(false);
                  setResult(null);
                }}
                className="text-muted-foreground hover:text-foreground text-sm font-semibold p-1"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              Pilih berkas format <strong>CSV</strong> atau{" "}
              <strong>JSON</strong> dengan kolom{" "}
              <code className="text-primary font-mono">
                source_term, target_term, description, enabled
              </code>
              .
            </p>

            <div className="relative border-2 border-dashed border-border hover:border-primary/50 transition-colors rounded-xl p-6 text-center space-y-2 bg-secondary/30">
              <Upload className="h-8 w-8 text-muted-foreground mx-auto" />
              <div className="text-xs text-foreground font-medium">
                Klik untuk memilih berkas CSV / JSON
              </div>
              <input
                type="file"
                accept=".csv,.json"
                onChange={handleFileChange}
                disabled={uploading}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
            </div>

            {result && (
              <div className="p-3.5 rounded-xl bg-secondary/40 border border-border space-y-2 text-xs">
                <div className="flex items-center gap-2 text-emerald-500 font-medium">
                  <CheckCircle2 className="h-4 w-4" /> Hasil Impor:
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-foreground font-mono">
                  <div className="bg-card border border-border p-2 rounded-lg">
                    <span className="text-emerald-500 font-bold">
                      {result.imported}
                    </span>{" "}
                    baru
                  </div>
                  <div className="bg-card border border-border p-2 rounded-lg">
                    <span className="text-amber-500 font-bold">
                      {result.updated}
                    </span>{" "}
                    update
                  </div>
                  <div className="bg-card border border-border p-2 rounded-lg">
                    <span className="text-muted-foreground font-bold">
                      {result.skipped}
                    </span>{" "}
                    skip
                  </div>
                </div>

                {result.warnings.length > 0 && (
                  <div className="mt-2 space-y-1">
                    <div className="text-[11px] text-amber-500 font-medium flex items-center gap-1">
                      <AlertCircle className="h-3.5 w-3.5" /> Peringatan:
                    </div>
                    <div className="max-h-28 overflow-y-auto space-y-1 font-mono text-[10px] text-amber-600 dark:text-amber-300 bg-card border border-border p-2 rounded-lg">
                      {result.warnings.map((w, idx) => (
                        <div key={idx}>
                          Baris {w.row}: {w.reason}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setIsOpen(false);
                  setResult(null);
                }}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Tutup
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
