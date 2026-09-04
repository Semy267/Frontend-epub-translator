"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { jobService } from "@/services/jobService";
import { toast } from "sonner";

interface ErrorBannerProps {
  job: ITranslationJob | null;
  projectId: string;
  onJobUpdate: () => void;
}

export function ErrorBanner({ job, projectId, onJobUpdate }: ErrorBannerProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [retrying, setRetrying] = useState(false);

  if (!job || job.status !== "FAILED" || !job.error_message) {
    return null;
  }

  const rawError = job.error_message;
  const isRateLimit =
    rawError.includes("429") ||
    rawError.toLowerCase().includes("quota") ||
    rawError.toLowerCase().includes("resource_exhausted") ||
    rawError.toLowerCase().includes("rate limit");

  const formattedTitle = isRateLimit
    ? "AI Model Rate Limit / Quota Exceeded"
    : "Translation Job Failed";

  const userFriendlyMessage = isRateLimit
    ? "Batas penggunaan API (Rate Limit / Quota) pada model Gemini telah tercapai. Sistem telah dikonfigurasi untuk secara otomatis mengalihkan (fallback) ke Qwen / NVIDIA NIM provider pada percobaan ulang."
    : "Terjadi kesalahan saat memproses translasi dokumen EPUB ini. Silakan periksa detail kesalahan di bawah atau coba ulang pekerjaan translasi.";

  const handleRetry = async () => {
    setRetrying(true);
    try {
      if (job) {
        await jobService.retryJob(job.id);
      } else {
        await jobService.startTranslation(projectId);
      }
      toast.success("Mencoba ulang proses translasi...");
      onJobUpdate();
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      let errMsg = "Gagal melakukan retry translasi";
      if (typeof detail === "string") {
        errMsg = detail;
      } else if (detail && typeof detail === "object") {
        errMsg = detail.message || detail.error || JSON.stringify(detail);
      }
      toast.error(errMsg);
    } finally {
      setRetrying(false);
    }
  };

  return (
    <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-5 space-y-4 shadow-sm backdrop-blur-xs">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-destructive/15 text-destructive shrink-0 border border-destructive/20">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-destructive flex items-center gap-2">
              {formattedTitle}
            </h4>
            <p className="text-xs text-foreground/80 leading-relaxed max-w-2xl">
              {userFriendlyMessage}
            </p>
          </div>
        </div>

        <Button
          onClick={handleRetry}
          disabled={retrying}
          size="sm"
          variant="destructive"
          className="gap-2 shrink-0 self-start text-xs shadow-sm"
        >
          {retrying ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <RefreshCw className="h-3.5 w-3.5" />
          )}
          Coba Ulang (Retry)
        </Button>
      </div>

      <div className="pt-2 border-t border-destructive/20">
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="inline-flex items-center gap-1.5 text-xs text-destructive hover:underline transition-colors font-medium"
        >
          {showDetails ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" /> Sembunyikan Detail Technical
              Error
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" /> Tampilkan Detail Technical
              Error
            </>
          )}
        </button>

        {showDetails && (
          <div className="mt-2.5 p-3.5 rounded-xl bg-black/40 border border-rose-500/20 font-mono text-[11px] text-rose-300/90 whitespace-pre-wrap break-all max-h-48 overflow-y-auto leading-normal select-all">
            {rawError}
          </div>
        )}
      </div>
    </div>
  );
}
