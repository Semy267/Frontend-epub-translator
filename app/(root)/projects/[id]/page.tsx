"use client";

import { use, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import {
  ArrowLeft,
  Book,
  BookOpen,
  FileText,
  Globe,
  Settings,
  List,
  Loader2,
  CheckCircle2,
  Clock,
  ArrowRight,
  ImageIcon,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetProject, useGetChapters } from "@/services/projectService";
import { useGetJobs } from "@/services/jobService";
import { EpubUpload } from "@/components/module/project/epub-upload";
import { ProgressBar } from "@/components/module/project/progress-bar";
import { JobControls } from "@/components/module/project/job-controls";
import { ErrorBanner } from "@/components/module/project/error-banner";
import { TokenAnalytics } from "@/components/module/project/token-analytics";
import { TMDialog } from "@/components/module/project/tm-dialog";
import { ChapterList } from "@/components/module/project/chapter-list";
import { DemoBanner } from "@/components/shared/demo-banner";
import {
  SocketProvider,
  useSocket,
} from "@/components/shared/socket/socket-provider";

function ProjectDetailContent({ projectId }: { projectId: string }) {
  const queryClient = useQueryClient();
  const socket = useSocket();

  const {
    project,
    isLoading: loadingProject,
    error: projectError,
    refetch: refetchProject,
  } = useGetProject(projectId, {
    refetchInterval: (query: any) => {
      const pStatus = query.state.data?.status;
      return pStatus === "QUEUED" || pStatus === "TRANSLATING" ? 2500 : false;
    },
  });

  const {
    jobs,
    error: jobsError,
    refetch: refetchJobs,
  } = useGetJobs(projectId, {
    refetchInterval: (query: any) => {
      const active = query.state.data?.find(
        (j: any) => j.status === "QUEUED" || j.status === "TRANSLATING",
      );
      return active ? 2500 : false;
    },
  });

  const { chapters } = useGetChapters(
    project?.source_file_path ? projectId : "",
  );

  const activeJob =
    jobs?.find(
      (j) =>
        j.status === "QUEUED" ||
        j.status === "TRANSLATING" ||
        j.status === "CANCEL_REQUESTED",
    ) ||
    jobs?.[0] ||
    null;

  // React immediately to job status transitions
  useEffect(() => {
    if (activeJob?.status === "COMPLETED" || activeJob?.status === "FAILED") {
      refetchProject();
      queryClient.invalidateQueries({ queryKey: ["project", projectId] });
      queryClient.invalidateQueries({ queryKey: ["chapters", projectId] });
    }
  }, [activeJob?.status, projectId, queryClient, refetchProject]);

  useEffect(() => {
    if (!socket || !projectId) return;

    socket.emit("join", { room: `job:${activeJob?.id || projectId}` });

    const handleProgress = () => {
      refetchJobs();
      refetchProject();
    };

    const handleCompleted = () => {
      refetchJobs();
      refetchProject();
      queryClient.invalidateQueries({ queryKey: ["project", projectId] });
      queryClient.invalidateQueries({ queryKey: ["chapters", projectId] });
    };

    socket.on("job:progress", handleProgress);
    socket.on("job:completed", handleCompleted);
    socket.on("job:failed", handleProgress);

    return () => {
      socket.off("job:progress", handleProgress);
      socket.off("job:completed", handleCompleted);
      socket.off("job:failed", handleProgress);
    };
  }, [
    socket,
    projectId,
    activeJob?.id,
    queryClient,
    refetchJobs,
    refetchProject,
  ]);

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

  const completedChaptersCount =
    chapters?.filter((c) => c.status === "COMPLETED").length || 0;
  const isJobActive =
    project.status === "TRANSLATING" ||
    project.status === "QUEUED" ||
    activeJob?.status === "TRANSLATING" ||
    activeJob?.status === "QUEUED";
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
        {/* Header & Back Link */}
        <div className="space-y-4">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground hover:underline transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Projects
          </Link>

          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="h-14 w-14 bg-foreground text-background border-2 border-border shadow-hard flex items-center justify-center shrink-0">
                <Book className="h-7 w-7 text-background" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-foreground font-[family-name:var(--font-space-grotesk)]">
                    {project.name}
                  </h1>
                  {isJobActive ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-bold uppercase bg-primary text-primary-foreground border-2 border-border shadow-hard">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full bg-white opacity-75" />
                        <span className="relative inline-flex h-2 w-2 bg-white" />
                      </span>
                      {activeJob?.status === "QUEUED"
                        ? "Queued"
                        : "Translating"}
                    </span>
                  ) : project.status === "COMPLETED" ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-bold uppercase bg-accent text-accent-foreground border-2 border-border shadow-hard">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                    </span>
                  ) : project.status === "FAILED" ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-bold uppercase bg-destructive text-destructive-foreground border-2 border-border shadow-hard">
                      <AlertTriangle className="h-3.5 w-3.5" /> Failed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-bold uppercase bg-secondary text-foreground border-2 border-border shadow-hard">
                      <Clock className="h-3.5 w-3.5" /> {project.status}
                    </span>
                  )}
                </div>
                <p className="font-mono text-xs text-muted-foreground">
                  {project.original_filename || "Draft — No EPUB uploaded yet"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {project.source_file_path &&
                (canRead ? (
                  <Button
                    asChild
                    size="sm"
                    className="gap-1.5 text-xs font-mono font-bold uppercase border-2 border-border shadow-hard"
                  >
                    <Link href={`/projects/${project.id}/read`}>
                      <BookOpen className="h-3.5 w-3.5" /> Read Novel{" "}
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    disabled
                    title="Translate at least 1 chapter before reading"
                    className="gap-1.5 text-xs font-mono font-bold uppercase border-2 border-border opacity-60 cursor-not-allowed"
                  >
                    <BookOpen className="h-3.5 w-3.5" /> Read Novel (Not Ready)
                  </Button>
                ))}
              <Button
                asChild
                size="sm"
                variant="outline"
                className="gap-1.5 text-xs font-mono font-bold uppercase border-2 border-border shadow-hard"
              >
                <Link href={`/projects/${project.id}/settings`}>
                  <Settings className="h-3.5 w-3.5 text-primary" /> Settings
                </Link>
              </Button>
            </div>
          </div>

          {/* Secondary Tools Bar */}
          {project.source_file_path && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/60">
              <span className="font-mono text-[11px] font-bold uppercase text-muted-foreground mr-1">
                Tools:
              </span>
              <Button
                asChild
                size="sm"
                variant="outline"
                className="gap-1.5 text-xs font-mono font-bold uppercase border-2 border-border"
              >
                <Link href={`/projects/${project.id}/glossary`}>
                  <List className="h-3.5 w-3.5 text-primary" /> Glossary
                </Link>
              </Button>
              <TMDialog projectId={project.id} />
              <Button
                asChild
                size="sm"
                variant="outline"
                className="gap-1.5 text-xs font-mono font-bold uppercase border-2 border-border"
              >
                <Link href={`/projects/${project.id}/read?drawer=images`}>
                  <ImageIcon className="h-3.5 w-3.5 text-primary" />{" "}
                  Illustrations
                </Link>
              </Button>
            </div>
          )}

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
                queryClient.invalidateQueries({
                  queryKey: ["chapters", project.id],
                });
              }}
            />
          </div>
        )}

        {/* Main Workspace if File Uploaded */}
        {project.status !== "DRAFT" && (
          <>
            {/* Metadata Strip (Flat 3 cols outer wrapper border-2 black, divide-x-2) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 border-2 border-border divide-y-2 sm:divide-y-0 sm:divide-x-2 divide-border bg-card shadow-hard">
              <div className="p-4 sm:p-5 flex flex-col justify-between">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Language Pair
                </span>
                <p className="font-[family-name:var(--font-space-grotesk)] font-bold text-xl uppercase text-foreground mt-2 flex items-center gap-2">
                  <Globe className="h-4 w-4 text-primary shrink-0" />
                  {project.source_language}{" "}
                  <span className="text-primary font-normal">→</span>{" "}
                  {project.target_language}
                </p>
              </div>

              <div className="p-4 sm:p-5 flex flex-col justify-between">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Chapter Progress
                </span>
                <p className="font-[family-name:var(--font-space-grotesk)] font-bold text-xl uppercase text-foreground mt-2 flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-primary shrink-0" />
                  {completedChaptersCount}{" "}
                  <span className="font-mono text-xs text-muted-foreground font-normal">
                    / {chapters?.length || 0} chapters
                  </span>
                </p>
              </div>

              <div className="p-4 sm:p-5 flex flex-col justify-between">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Submit Mode
                </span>
                <p className="font-[family-name:var(--font-space-grotesk)] font-bold text-xl uppercase text-foreground mt-2 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-primary shrink-0" />
                  {project.submit_kind}{" "}
                  <span className="font-mono text-[11px] text-muted-foreground font-normal">
                    (In-place XML)
                  </span>
                </p>
              </div>
            </div>

            {/* Translation Controls & Real-time Progress Container */}
            <div className="border-2 border-border bg-card p-6 space-y-5 shadow-hard">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-lg uppercase tracking-tight text-foreground font-[family-name:var(--font-space-grotesk)]">
                    Translation Controls
                  </h3>
                  <p className="font-mono text-xs text-muted-foreground">
                    Start, cancel, retry, or download the translated
                    publication.
                  </p>
                </div>

                <JobControls
                  project={project}
                  activeJob={activeJob}
                  onJobUpdate={() => {
                    refetchJobs();
                    refetchProject();
                  }}
                />
              </div>

              {isJobActive && <ProgressBar job={activeJob} />}

              <ErrorBanner
                job={activeJob}
                projectId={project.id}
                onJobUpdate={() => {
                  refetchJobs();
                  refetchProject();
                }}
              />
            </div>

            {/* Token Analytics */}
            <TokenAnalytics projectId={project.id} />

            {/* Chapter List */}
            <ChapterList
              projectId={project.id}
              chapters={chapters || []}
              onRefresh={() => {
                refetchJobs();
                refetchProject();
                queryClient.invalidateQueries({
                  queryKey: ["chapters", project.id],
                });
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  return (
    <SocketProvider>
      <ProjectDetailContent projectId={resolvedParams.id} />
    </SocketProvider>
  );
}
