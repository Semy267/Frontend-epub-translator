import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Apis } from "./core";

export const useGetJobs = (
  projectId: string,
  options?: {
    refetchInterval?: number | false | ((query: any) => number | false);
  },
) => {
  const { data, isLoading, refetch, error } = useQuery<ITranslationJob[]>({
    queryKey: ["jobs", projectId],
    queryFn: () => Apis.jobs.list(projectId),
    enabled: !!projectId,
    refetchInterval: options?.refetchInterval,
  });
  return { jobs: data || [], isLoading, refetch, error };
};

export const useGetJob = (jobId: string) => {
  const { data, isLoading, refetch, error } = useQuery<ITranslationJob>({
    queryKey: ["job", jobId],
    queryFn: () => Apis.jobs.get(jobId),
    enabled: !!jobId,
  });
  return { job: data || null, isLoading, refetch, error };
};

export const useStartTranslation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (projectId: string) => Apis.jobs.startTranslation(projectId),
    onSuccess: (_, projectId) => {
      queryClient.invalidateQueries({ queryKey: ["jobs", projectId] });
      queryClient.invalidateQueries({ queryKey: ["project", projectId] });
    },
  });
};

export const useCancelJob = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ jobId, projectId }: { jobId: string; projectId?: string }) =>
      Apis.jobs.cancel(jobId),
    onSuccess: (_, { projectId }) => {
      if (projectId) {
        queryClient.invalidateQueries({ queryKey: ["jobs", projectId] });
        queryClient.invalidateQueries({ queryKey: ["project", projectId] });
      }
    },
  });
};

export const useRetryJob = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ jobId, projectId }: { jobId: string; projectId?: string }) =>
      Apis.jobs.retry(jobId),
    onSuccess: (_, { projectId }) => {
      if (projectId) {
        queryClient.invalidateQueries({ queryKey: ["jobs", projectId] });
        queryClient.invalidateQueries({ queryKey: ["project", projectId] });
      }
    },
  });
};

export const jobService = {
  startTranslation: (projectId: string) =>
    Apis.jobs.startTranslation(projectId),
  listJobs: (projectId: string) => Apis.jobs.list(projectId),
  getJob: (jobId: string) => Apis.jobs.get(jobId),
  cancelJob: (jobId: string) => Apis.jobs.cancel(jobId),
  retryJob: (jobId: string) => Apis.jobs.retry(jobId),
};
