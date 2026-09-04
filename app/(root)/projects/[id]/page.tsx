"use client";

import { use, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import {
  ArrowLeft,
  Book,
  BookOpen,
  FileText,
  Globe,
  Settings,
  List,
  Eye,
  Loader2,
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
  } = useGetProject(projectId);

  const { jobs, refetch: refetchJobs } = useGetJobs(projectId, {
    refetchInterval: (query: any) => {
      const active = query.state.data?.find(
        (j: any) => j.status === "QUEUED" || j.status === "TRANSLATING",
      );
      return active ? 3000 : false;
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
  }, [socket, projectId, activeJob?.id]);

  if (loadingProject) {
    return (
      <div className="container py-20 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="container py-20 text-center text-muted-foreground">
        Project not found.
      </div>
    );
  }

  return (
    <div className="container py-8 pt-20 space-y-6">
      <div>
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-3 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to projects
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Book className="h-7 w-7 text-primary shrink-0" />
            <div>
              <h1 className="text-2xl font-bold text-foreground tracking-tight">
                {project.name}
              </h1>
              <p className="text-xs text-muted-foreground">
                {project.original_filename || "No EPUB file uploaded yet"}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <TMDialog projectId={project.id} />
            <Link href={`/projects/${project.id}/glossary`}>
              <Button size="sm" variant="outline" className="gap-1.5 text-xs">
                <List className="h-3.5 w-3.5" /> Glossary
              </Button>
            </Link>
            <Link href={`/projects/${project.id}/settings`}>
              <Button size="sm" variant="outline" className="gap-1.5 text-xs">
                <Settings className="h-3.5 w-3.5" /> Settings
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {project.status === "DRAFT" && (
        <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
          <div className="space-y-1">
            <h3 className="font-semibold text-foreground">Upload EPUB File</h3>
            <p className="text-xs text-muted-foreground">
              Select or drop your EPUB book to extract chapters and prepare for
              translation.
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

      {project.status !== "DRAFT" && (
        <>
          <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <Globe className="h-4 w-4 text-primary" />
                  <span>
                    {project.source_language} → {project.target_language}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <span>{chapters?.length || 0} Chapters</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <FileText className="h-4 w-4 text-primary" />
                  <span>Mode: {project.submit_kind}</span>
                </div>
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

            {(project.status === "TRANSLATING" ||
              project.status === "QUEUED" ||
              activeJob?.status === "TRANSLATING") && (
              <ProgressBar job={activeJob} />
            )}

            <ErrorBanner
              job={activeJob}
              projectId={project.id}
              onJobUpdate={() => {
                refetchJobs();
                refetchProject();
              }}
            />
          </div>

          <TokenAnalytics projectId={project.id} />

          <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
            <h3 className="font-semibold text-foreground text-lg">
              Book Chapters
            </h3>
            {!chapters || chapters.length === 0 ? (
              <p className="text-xs text-muted-foreground py-4">
                No chapters extracted yet.
              </p>
            ) : (
              <div className="divide-y divide-border/50 border border-border rounded-xl overflow-hidden">
                {chapters.map((ch) => (
                  <div
                    key={ch.id}
                    className="p-3.5 flex items-center justify-between hover:bg-secondary/20 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono text-muted-foreground w-6">
                        #{ch.order + 1}
                      </span>
                      <span className="font-medium text-sm text-foreground">
                        {ch.title || `Chapter ${ch.order + 1}`}
                      </span>
                    </div>
                    <Link href={`/projects/${project.id}/chapters/${ch.id}`}>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="gap-1.5 text-xs"
                      >
                        <Eye className="h-3.5 w-3.5" /> Preview
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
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
