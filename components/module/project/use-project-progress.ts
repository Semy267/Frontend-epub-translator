import { useCallback, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSocket } from "@/components/shared/socket/socket-provider";
import { useGetJobs } from "@/services/jobService";
import { projectQueries } from "@/services/projectQueries";
import { useGetChapters, useGetProject } from "@/services/projectService";

function isRunning(status?: string) {
  return (
    status === "QUEUED" ||
    status === "TRANSLATING" ||
    status === "CANCEL_REQUESTED"
  );
}

export function useProjectProgress(projectId: string) {
  const queryClient = useQueryClient();
  const socket = useSocket();
  const {
    project,
    isLoading: loadingProject,
    error: projectError,
    refetch: refetchProject,
  } = useGetProject(projectId, {
    refetchInterval: (query) =>
      isRunning(query.state.data?.status) ? 2500 : false,
  });
  const {
    jobs,
    error: jobsError,
    refetch: refetchJobs,
  } = useGetJobs(projectId, {
    refetchInterval: (query) =>
      query.state.data?.some((job) => isRunning(job.status)) ? 2500 : false,
  });
  const { chapters } = useGetChapters(
    project?.source_file_path ? projectId : "",
  );
  const activeJob =
    jobs.find((job) => isRunning(job.status)) ?? jobs[0] ?? null;
  const isJobActive =
    isRunning(project?.status) || isRunning(activeJob?.status);
  const completedChaptersCount = chapters.filter(
    (chapter) => chapter.status === "COMPLETED",
  ).length;
  const previousStatus = useRef(activeJob?.status);

  const refreshJob = useCallback(() => {
    void refetchJobs();
    void refetchProject();
  }, [refetchJobs, refetchProject]);

  const refreshChapters = useCallback(() => {
    void queryClient.invalidateQueries({
      queryKey: projectQueries.chapters(projectId),
    });
  }, [projectId, queryClient]);

  useEffect(() => {
    const status = activeJob?.status;
    if (isRunning(previousStatus.current) && status && !isRunning(status)) {
      void refetchProject();
      refreshChapters();
    }
    previousStatus.current = status;
  }, [activeJob?.status, refetchProject, refreshChapters]);

  const room = `job:${activeJob?.id || projectId}`;
  useEffect(() => {
    if (!socket || !projectId) return;
    const join = () => {
      socket.emit("join", { room });
    };
    const complete = () => {
      refreshJob();
      refreshChapters();
    };

    if (socket.connected) join();
    socket.on("connect", join);
    socket.on("job:progress", refreshJob);
    socket.on("job:completed", complete);
    socket.on("job:failed", complete);

    return () => {
      if (socket.connected) socket.emit("leave", { room });
      socket.off("connect", join);
      socket.off("job:progress", refreshJob);
      socket.off("job:completed", complete);
      socket.off("job:failed", complete);
    };
  }, [socket, projectId, room, refreshJob, refreshChapters]);

  return {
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
  };
}
