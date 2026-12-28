"use client";

import { useDownloadProjectEpub } from "@/services/downloadService";
import {
  Play,
  Download,
  RefreshCw,
  XCircle,
  Loader2,
  Hammer,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  useStartTranslation,
  useCancelJob,
  useRetryJob,
} from "@/services/jobService";
import { useRecompileProject } from "@/services/projectService";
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
  const { downloadProjectEpub } = useDownloadProjectEpub();
  const { startTranslation, isLoading: isStarting } = useStartTranslation();
  const { cancelJob, isLoading: isCancelling } = useCancelJob();
  const { retryJob, isLoading: isRetrying } = useRetryJob();
  const { recompileProject, isLoading: isRecompiling } = useRecompileProject();

  const loading = isStarting || isCancelling || isRetrying || isRecompiling;

  const handleStart = async () => {
    try {
      await startTranslation(project.id);
      if (project.is_guest) {
        toast.info(
          "🎮 Mode Tamu: Translasi dimulai dengan batas maksimal 5.000 karakter demo.",
        );
      }
      onJobUpdate();
    } catch {
      // Handled globally
    }
  };

  const handleCancel = async () => {
    if (!activeJob) return;
    try {
      await cancelJob({ jobId: activeJob.id, projectId: project.id });
      onJobUpdate();
    } catch {
      // Handled globally
    }
  };

  const handleRetry = async () => {
    if (!activeJob) return;
    try {
      await retryJob({ jobId: activeJob.id, projectId: project.id });
      onJobUpdate();
    } catch {
      // Handled globally
    }
  };

  const handleDownload = async () => {
    try {
      await downloadProjectEpub(project.id, project.original_filename);
    } catch {
      toast.error("Failed to download translated EPUB");
    }
  };

  const isCompleted = project.status === "COMPLETED";

  return (
    <div className="flex flex-wrap items-center gap-3">
      {(project.status === "DRAFT" || project.status === "READY") && (
        <Button onClick={handleStart} disabled={loading} className="gap-2">
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4" />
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
            variant="lime"
            className="gap-2 border-2 border-border shadow-hard"
          >
            <Download className="h-4 w-4" />
            Download EPUB
          </Button>
          <Button
            onClick={async () => {
              try {
                await recompileProject(project.id);
                onJobUpdate();
              } catch {
                // Handled globally
              }
            }}
            disabled={loading}
            variant="outline"
            className="gap-2 border-2 border-border"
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
            variant="outline"
            className="gap-2 border-2 border-border"
          >
            <RefreshCw className="h-4 w-4" />
            Translate Again
          </Button>
        </>
      )}
    </div>
  );
}
