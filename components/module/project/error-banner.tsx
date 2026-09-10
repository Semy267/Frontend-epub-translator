"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Loader2,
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
    ? "AI MODEL RATE LIMIT / QUOTA EXCEEDED"
    : "TRANSLATION JOB FAILED";

  const userFriendlyMessage = isRateLimit
    ? "Batas penggunaan API (Rate Limit / Quota) pada model telah tercapai. Sistem telah dikonfigurasi untuk secara otomatis mengalihkan (fallback) ke provider cadangan pada percobaan ulang."
    : "Terjadi kesalahan saat memproses translasi dokumen EPUB ini. Silakan periksa detail teknis di bawah atau coba ulang pekerjaan translasi.";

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
    <div className="border-2 border-border bg-destructive/15 p-5 space-y-4 shadow-hard text-foreground">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-destructive text-destructive-foreground border-2 border-border shrink-0 shadow-hard">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h4 className="font-mono text-sm font-extrabold uppercase text-destructive flex items-center gap-2">
              {formattedTitle}
            </h4>
            <p className="text-xs text-foreground/90 leading-relaxed max-w-2xl font-mono">
              {userFriendlyMessage}
            </p>
          </div>
        </div>

        <Button
          onClick={handleRetry}
          disabled={retrying}
          size="sm"
          variant="destructive"
          className="gap-2 shrink-0 self-start text-xs border-2 border-border shadow-hard"
        >
          {retrying ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <RefreshCw className="h-3.5 w-3.5" />
          )}
          Coba Ulang (Retry)
        </Button>
      </div>

      <div className="pt-2 border-t-2 border-border">
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-destructive hover:underline cursor-pointer"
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
          <div className="mt-2.5 p-3 bg-background border-2 border-border font-mono text-xs text-destructive whitespace-pre-wrap break-all max-h-48 overflow-y-auto leading-normal select-all">
            {rawError}
          </div>
        )}
      </div>
    </div>
  );
}
