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
        className="gap-2 text-xs border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-zinc-200"
      >
        <Upload className="h-3.5 w-3.5" /> Impor (CSV / JSON)
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-zinc-100 flex items-center gap-2">
                <FileText className="h-5 w-5 text-indigo-400" /> Impor Berkas
                Glosarium
              </h3>
              <button
                onClick={() => {
                  setIsOpen(false);
                  setResult(null);
                }}
                className="text-zinc-400 hover:text-zinc-200 text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-zinc-400 leading-relaxed">
              Pilih berkas format <strong>CSV</strong> atau{" "}
              <strong>JSON</strong> dengan kolom{" "}
              <code className="text-indigo-300">
                source_term, target_term, description, enabled
              </code>
              .
            </p>

            <div className="border-2 border-dashed border-zinc-800 hover:border-indigo-500/50 transition-colors rounded-xl p-6 text-center space-y-2 bg-zinc-900/40">
              <Upload className="h-8 w-8 text-zinc-500 mx-auto" />
              <div className="text-xs text-zinc-300 font-medium">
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
              <div className="p-3.5 rounded-xl bg-zinc-900/80 border border-zinc-800 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-emerald-400 font-medium">
                  <CheckCircle2 className="h-4 w-4" /> Hasil Impor:
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-zinc-300 font-mono">
                  <div className="bg-black/40 p-2 rounded-lg">
                    <span className="text-emerald-400 font-bold">
                      {result.imported}
                    </span>{" "}
                    baru
                  </div>
                  <div className="bg-black/40 p-2 rounded-lg">
                    <span className="text-amber-400 font-bold">
                      {result.updated}
                    </span>{" "}
                    update
                  </div>
                  <div className="bg-black/40 p-2 rounded-lg">
                    <span className="text-zinc-400 font-bold">
                      {result.skipped}
                    </span>{" "}
                    skip
                  </div>
                </div>

                {result.warnings.length > 0 && (
                  <div className="mt-2 space-y-1">
                    <div className="text-[11px] text-amber-400 font-medium flex items-center gap-1">
                      <AlertCircle className="h-3.5 w-3.5" /> Peringatan:
                    </div>
                    <div className="max-h-28 overflow-y-auto space-y-1 font-mono text-[10px] text-amber-300/80 bg-black/40 p-2 rounded-lg">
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
                className="text-xs text-zinc-400"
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
