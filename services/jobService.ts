import {
  useQuery,
  useMutation,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { Apis } from "./core";
import { projectQueries } from "./projectQueries";

export const useGetJobs = (
  projectId: string,
  options?: Pick<UseQueryOptions<ITranslationJob[]>, "refetchInterval">,
) => {
  const { data, isLoading, refetch, error } = useQuery<ITranslationJob[]>({
    queryKey: projectQueries.jobs(projectId),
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
  const mutation = useMutation({
    mutationFn: (projectId: string) => Apis.jobs.startTranslation(projectId),
    meta: {
      invalidatesQuery: (_, projectId) => [
        ["jobs", projectId],
        ["project", projectId],
      ],
      successMsg: "Translation job queued",
    },
  });

  return {
    startTranslation: mutation.mutateAsync,
    isLoading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    reset: mutation.reset,
  };
};

export const useCancelJob = () => {
  const mutation = useMutation({
    mutationFn: ({ jobId, projectId }: { jobId: string; projectId?: string }) =>
      Apis.jobs.cancel(jobId),
    meta: {
      invalidatesQuery: (_, { projectId }) =>
        projectId
          ? [
              ["jobs", projectId],
              ["project", projectId],
            ]
          : [],
      successMsg: "Job cancelled",
    },
  });

  return {
    cancelJob: mutation.mutateAsync,
    isLoading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    reset: mutation.reset,
  };
};

export const useRetryJob = () => {
  const mutation = useMutation({
    mutationFn: ({ jobId, projectId }: { jobId: string; projectId?: string }) =>
      Apis.jobs.retry(jobId),
    meta: {
      invalidatesQuery: (_, { projectId }) =>
        projectId
          ? [
              ["jobs", projectId],
              ["project", projectId],
            ]
          : [],
      successMsg: "Job retry queued",
    },
  });

  return {
    retryJob: mutation.mutateAsync,
    isLoading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    reset: mutation.reset,
  };
};
