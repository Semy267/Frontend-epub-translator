"use client";

import { useState } from "react";
import {
  Play,
  Download,
  RefreshCw,
  XCircle,
  Loader2,
  Hammer,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { jobService } from "@/services/jobService";
import { projectService } from "@/services/projectService";
import { toast } from "sonner";

interface JobControlsProps {
  project: IProject;
  activeJob: ITranslationJob | null;
  onJobUpdate: () => void;
}

export function JobControls({
  project,
  activeJob,
  onJobUpdate,
}: JobControlsProps) {
  const [loading, setLoading] = useState(false);

  const handleStart = async () => {
    setLoading(true);
    try {
      await jobService.startTranslation(project.id);
      if (project.is_guest) {
        toast.info(
          "🎮 Mode Tamu: Translasi dimulai dengan batas maksimal 5.000 karakter demo.",
        );
      } else {
        toast.success("Translation job enqueued!");
      }
      onJobUpdate();
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      if (
        detail &&
        typeof detail === "object" &&
        detail.error === "PROJECT_ALREADY_TRANSLATING"
      ) {
        toast.error(
          "Project already has an active translation job in progress.",
        );
      } else {
        toast.error(
          typeof detail === "string"
            ? detail
            : "Failed to start translation job",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!activeJob) return;
    setLoading(true);
    try {
      await jobService.cancelJob(activeJob.id);
      toast.info("Cancellation requested. Stopping safely...");
      onJobUpdate();
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      const msg =
        typeof detail === "string"
          ? detail
          : detail?.message || detail?.error || "Failed to cancel job";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = async () => {
    if (!activeJob) return;
    setLoading(true);
    try {
      await jobService.retryJob(activeJob.id);
      toast.success("Retrying translation job...");
      onJobUpdate();
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      const msg =
        typeof detail === "string"
          ? detail
          : detail?.message || detail?.error || "Failed to retry job";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    const url = projectService.getDownloadUrl(project.id);
    window.open(url, "_blank");
  };

  if (project.status === "DRAFT") {
    return null;
  }

  const isCompleted =
    project.status === "COMPLETED" ||
    (activeJob?.status === "COMPLETED" &&
      (!!project.output_file_path || (activeJob?.progress ?? 0) >= 1));

  return (
    <div className="flex flex-wrap items-center gap-3">
      {project.status === "READY" && !isCompleted && (
        <Button onClick={handleStart} disabled={loading} className="gap-2">
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4 fill-current" />
          )}
          Start Translation
        </Button>
      )}

      {(project.status === "QUEUED" || project.status === "TRANSLATING") &&
        !isCompleted && (
          <Button
            onClick={handleCancel}
            disabled={loading || activeJob?.status === "CANCEL_REQUESTED"}
            variant="destructive"
            className="gap-2"
          >
            {loading || activeJob?.status === "CANCEL_REQUESTED" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <XCircle className="h-4 w-4" />
            )}
            {activeJob?.status === "CANCEL_REQUESTED"
              ? "Cancelling..."
              : "Cancel Job"}
          </Button>
        )}

      {project.status === "FAILED" && !isCompleted && (
        <Button onClick={handleRetry} disabled={loading} className="gap-2">
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          Retry Translation
        </Button>
      )}

      {isCompleted && (
        <>
          <Button
            onClick={handleDownload}
            variant="default"
            className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all animate-in fade-in zoom-in-95 duration-200"
          >
            <Download className="h-4 w-4" />
            Download EPUB
          </Button>
          <Button
            onClick={async () => {
              setLoading(true);
              try {
                toast.info("Recompiling EPUB with latest revisions...");
                await projectService.recompile(project.id);
                toast.success("EPUB recompiled successfully!");
                onJobUpdate();
              } catch (err: any) {
                toast.error(
                  err?.response?.data?.detail || "Recompilation failed",
                );
              } finally {
                setLoading(false);
              }
            }}
            disabled={loading}
            variant="outline"
            className="gap-2"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Hammer className="h-4 w-4" />
            )}
            Recompile EPUB
          </Button>
          <Button
            onClick={handleStart}
            disabled={loading}
            variant="ghost"
            className="gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Translate Again
          </Button>
        </>
      )}
    </div>
  );
}
