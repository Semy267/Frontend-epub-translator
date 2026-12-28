"use client";

import { ProjectDetailHeader } from "./project-detail-header";
import { ProjectDetailWorkspace } from "./project-detail-workspace";
import { useProjectProgress } from "./use-project-progress";

import Link from "next/link";
import { Loader2, Clock, AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EpubUpload } from "@/components/module/project/epub-upload";
import { DemoBanner } from "@/components/shared/demo-banner";

export function ProjectDetailContent({ projectId }: { projectId: string }) {
  const {
    project,
    chapters,
    activeJob,
    loadingProject,
    projectError,
    jobsError,
    isJobActive,
    completedChaptersCount,
    refetchProject,
    refetchJobs,
    refreshJob,
    refreshChapters,
  } = useProjectProgress(projectId);

  if (loadingProject) {
    return (
      <div className="container py-24 flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          Loading Project...
        </p>
      </div>
    );
  }

  const isNotFoundError = (projectError as any)?.response?.status === 404;

  if (projectError && !isNotFoundError) {
    return (
      <div className="pt-20 container max-w-2xl py-20 text-center font-mono space-y-4">
        <div className="border-2 border-destructive bg-destructive/10 p-6 space-y-3 shadow-hard">
          <AlertTriangle className="h-8 w-8 text-destructive mx-auto" />
          <p className="text-sm font-bold uppercase text-destructive">
            Unable to reach backend service
          </p>
          <p className="text-xs text-muted-foreground">
            The server may be restarting or temporarily unavailable. Please try
            again.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetchProject()}
              className="gap-1.5 font-mono uppercase font-bold border-2 border-border"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Retry
            </Button>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="font-mono uppercase font-bold border-2 border-border"
            >
              <Link href="/projects">← Back to Projects</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (isNotFoundError || !project) {
    return (
      <div className="pt-20 container py-20 text-center font-mono space-y-4">
        <p className="text-sm uppercase text-muted-foreground">
          Project not found, expired, or belongs to a different session.
        </p>
        <Link href="/projects">
          <Button
            variant="outline"
            size="sm"
            className="font-mono uppercase font-bold border-2 border-border shadow-hard"
          >
            ← Back to Projects
          </Button>
        </Link>
      </div>
    );
  }

  const canRead =
    Boolean(project.source_file_path) &&
    (completedChaptersCount > 0 || project.status === "COMPLETED");

  const queuedTooLong =
    activeJob?.status === "QUEUED" &&
    activeJob.created_at &&
    Date.now() - new Date(activeJob.created_at).getTime() > 90_000;

  return (
    <div className="pt-16 min-h-screen">
      <DemoBanner />
      <div className="container py-8 space-y-8">
        <ProjectDetailHeader
          project={project}
          activeJob={activeJob}
          isJobActive={isJobActive}
          canRead={canRead}
        />
        <div className="space-y-3">
          {/* System Validation Banners */}
          {jobsError && (
            <div className="border-2 border-destructive bg-destructive/10 p-3 text-xs font-mono text-destructive flex items-center justify-between gap-3">
              <span className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                Failed to fetch live translation job status from the server.
              </span>
              <Button
                size="sm"
                variant="outline"
                onClick={() => refetchJobs()}
                className="h-7 text-xs border-border"
              >
                Retry
              </Button>
            </div>
          )}
          {project.status !== "DRAFT" && chapters && chapters.length === 0 && (
            <div className="border-2 border-amber-500 bg-amber-500/10 p-3 text-xs font-mono text-amber-700 dark:text-amber-300 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              No readable text chapters were detected in this file. Ensure the
              uploaded EPUB or PDF contains selectable text.
            </div>
          )}
          {queuedTooLong && (
            <div className="border-2 border-amber-500 bg-amber-500/10 p-3 text-xs font-mono text-amber-700 dark:text-amber-300 flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0" />
              Job has been waiting in queue for over 90 seconds. The worker may
              be busy or restarting—you can wait or cancel and retry.
            </div>
          )}
        </div>

        {/* Upload Dropzone if Draft */}
        {project.status === "DRAFT" && (
          <div className="border-2 border-border bg-card p-6 sm:p-8 space-y-4 shadow-hard">
            <div className="space-y-1">
              <h3 className="font-bold text-lg uppercase tracking-tight text-foreground font-[family-name:var(--font-space-grotesk)]">
                Upload Source EPUB File
              </h3>
              <p className="font-mono text-xs text-muted-foreground max-w-lg">
                Select or drag & drop your EPUB book to extract chapters, count
                tokens, and prepare the project for translation.
              </p>
            </div>
            <EpubUpload
              projectId={project.id}
              onUploadSuccess={() => {
                refetchProject();
                refreshChapters();
              }}
            />
          </div>
        )}

        {project.status !== "DRAFT" && (
          <ProjectDetailWorkspace
            project={project}
            activeJob={activeJob}
            isJobActive={isJobActive}
            chapters={chapters}
            completedChaptersCount={completedChaptersCount}
            onJobUpdate={refreshJob}
            onChaptersUpdate={() => {
              refreshJob();
              refreshChapters();
            }}
          />
        )}
      </div>
    </div>
  );
}
