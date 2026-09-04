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
  Sparkles,
  Download,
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
    refetch: refetchProject,
  } = useGetProject(projectId, {
    refetchInterval: (query: any) => {
      const pStatus = query.state.data?.status;
      return pStatus === "QUEUED" || pStatus === "TRANSLATING" ? 2500 : false;
    },
  });

  const { jobs, refetch: refetchJobs } = useGetJobs(projectId, {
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

  // React immediately to job status transitions so download button appears instantly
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
        <p className="text-xs text-muted-foreground">Loading project...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="container py-20 text-center text-muted-foreground space-y-3">
        <p>Project not found or may have been removed.</p>
        <Link href="/projects">
          <Button variant="outline" size="sm">
            Back to Projects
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
    activeJob?.status === "TRANSLATING";

  return (
    <div className="container py-8 pt-20 space-y-7">
      {/* Header & Breadcrumbs */}
      <div>
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-3 px-2.5 py-1 rounded-lg hover:bg-secondary transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to projects
        </Link>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="h-12 w-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0 shadow-xs">
              <Book className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
                  {project.name}
                </h1>
                {isJobActive ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-2.5 py-0.5 text-xs font-medium text-blue-600 dark:text-blue-400 border border-blue-500/20 backdrop-blur-xs">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-blue-500" />
                    </span>
                    Translating
                  </span>
                ) : project.status === "COMPLETED" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                  </span>
                ) : null}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {project.original_filename || "Draft — No EPUB uploaded yet"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <TMDialog projectId={project.id} />
            <Link href={`/projects/${project.id}/glossary`}>
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 text-xs border-border/70 bg-card/60 hover:bg-secondary"
              >
                <List className="h-3.5 w-3.5 text-primary" /> Glossary
              </Button>
            </Link>
            <Link href={`/projects/${project.id}/settings`}>
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 text-xs border-border/70 bg-card/60 hover:bg-secondary"
              >
                <Settings className="h-3.5 w-3.5 text-primary" /> Settings
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Upload Dropzone if Draft */}
      {project.status === "DRAFT" && (
        <div className="rounded-3xl border border-border/70 bg-card/60 backdrop-blur-md p-6 sm:p-8 space-y-4 shadow-sm">
          <div className="space-y-1">
            <h3 className="font-semibold text-lg text-foreground">
              Upload Source EPUB File
            </h3>
            <p className="text-xs text-muted-foreground max-w-lg">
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
          {/* Metadata Cards Grid (Glassmorphism) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <div className="rounded-2xl border border-border/70 bg-card/60 backdrop-blur-md p-4 space-y-1 shadow-xs">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Language Pair</span>
                <Globe className="h-4 w-4 text-primary" />
              </div>
              <p className="text-lg font-bold text-foreground">
                {project.source_language}{" "}
                <span className="text-primary font-normal">→</span>{" "}
                {project.target_language}
              </p>
            </div>

            <div className="rounded-2xl border border-border/70 bg-card/60 backdrop-blur-md p-4 space-y-1 shadow-xs">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Chapter Progress</span>
                <BookOpen className="h-4 w-4 text-primary" />
              </div>
              <p className="text-lg font-bold text-foreground">
                {completedChaptersCount}{" "}
                <span className="text-sm text-muted-foreground font-normal">
                  / {chapters?.length || 0} chapters
                </span>
              </p>
            </div>

            <div className="rounded-2xl border border-border/70 bg-card/60 backdrop-blur-md p-4 space-y-1 shadow-xs">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Submit Mode</span>
                <FileText className="h-4 w-4 text-primary" />
              </div>
              <p className="text-lg font-bold text-foreground">
                {project.submit_kind}{" "}
                <span className="text-xs text-muted-foreground font-normal">
                  (In-place XML)
                </span>
              </p>
            </div>
          </div>

          {/* Job Controls & Real-time Progress Container */}
          <div className="rounded-3xl border border-border/70 bg-card/60 backdrop-blur-md p-6 space-y-5 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold text-base text-foreground">
                  Translation Controls
                </h3>
                <p className="text-xs text-muted-foreground">
                  Start, cancel, retry, or download the translated EPUB.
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

          {/* Token Analytics Card */}
          <TokenAnalytics projectId={project.id} />

          {/* Chapter Multi-Select List */}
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
