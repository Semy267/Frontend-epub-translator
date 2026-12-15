import { useQuery, useMutation } from "@tanstack/react-query";
import { Apis } from "./core";
import { Http } from "@/configs/http/http-method";

export const useGetProjects = (params?: {
  limit?: number;
  offset?: number;
}) => {
  const { data, isLoading, refetch, error } = useQuery<IProject[]>({
    queryKey: ["projects", params],
    queryFn: () => Apis.projects.list(params),
  });
  return { projects: data || [], isLoading, refetch, error };
};

export const useGetProject = (id: string, options?: Record<string, any>) => {
  const { data, isLoading, refetch, error } = useQuery<IProject>({
    queryKey: ["project", id],
    queryFn: () => Apis.projects.get(id),
    enabled: !!id,
    ...options,
  });
  return { project: data || null, isLoading, refetch, error };
};

export const useGetChapters = (projectId: string) => {
  const { data, isLoading, refetch, error } = useQuery<IChapter[]>({
    queryKey: ["chapters", projectId],
    queryFn: () => Apis.projects.listChapters(projectId),
    enabled: !!projectId,
  });
  return { chapters: data || [], isLoading, refetch, error };
};

export const useGetChapterPreview = (projectId: string, chapterId: string) => {
  const { data, isLoading, refetch, error } = useQuery<IChapterPreview>({
    queryKey: ["chapterPreview", projectId, chapterId],
    queryFn: () => Apis.projects.previewChapter(projectId, chapterId),
    enabled: !!projectId && !!chapterId,
  });
  return { preview: data || null, isLoading, refetch, error };
};

export const useCreateProject = () => {
  const mutation = useMutation({
    mutationFn: (data: {
      name: string;
      description?: string;
      source_language?: string;
      target_language?: string;
      submit_kind?: string;
      custom_instructions?: string;
      translate_illustrations?: boolean;
    }) => Apis.projects.create(data),
    meta: {
      invalidatesQuery: [["projects"]],
      successMsg: "Project created successfully",
    },
  });

  return {
    createProject: mutation.mutateAsync,
    isLoading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    reset: mutation.reset,
  };
};

export const useUpdateProject = () => {
  const mutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<IProject> }) =>
      Apis.projects.update(id, data),
    meta: {
      invalidatesQuery: (_, { id }) => [["project", id], ["projects"]],
      successMsg: "Project updated",
    },
  });

  return {
    updateProject: mutation.mutateAsync,
    isLoading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    reset: mutation.reset,
  };
};

export const useDeleteProject = () => {
  const mutation = useMutation({
    mutationFn: (id: string) => Apis.projects.delete(id),
    meta: {
      invalidatesQuery: [["projects"]],
      successMsg: "Project deleted",
    },
  });

  return {
    deleteProject: mutation.mutateAsync,
    isLoading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    reset: mutation.reset,
  };
};

export const useUploadEpub = () => {
  const mutation = useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) =>
      Apis.projects.uploadEpub(id, file),
    meta: {
      invalidatesQuery: (_, { id }) => [
        ["project", id],
        ["chapters", id],
      ],
      successMsg: "EPUB uploaded successfully",
    },
  });

  return {
    uploadEpub: mutation.mutateAsync,
    isLoading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    reset: mutation.reset,
  };
};

export const useGetProjectRuns = (projectId: string) => {
  const { data, isLoading, refetch, error } = useQuery<ITranslationRun[]>({
    queryKey: ["runs", projectId],
    queryFn: () => Apis.projects.listRuns(projectId),
    enabled: !!projectId,
  });
  return { runs: data || [], isLoading, refetch, error };
};

export const useRetranslateChapters = () => {
  const mutation = useMutation({
    mutationFn: ({
      projectId,
      payload,
    }: {
      projectId: string;
      payload: IRetranslateChaptersPayload;
    }) => Apis.projects.retranslateChapters(projectId, payload),
    meta: {
      invalidatesQuery: (_, { projectId }) => [
        ["project", projectId],
        ["chapters", projectId],
        ["jobs", projectId],
        ["runs", projectId],
      ],
      successMsg: "Re-translation started",
    },
  });

  return {
    retranslateChapters: mutation.mutateAsync,
    isLoading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    reset: mutation.reset,
  };
};

export const useRetryFailedChapters = () => {
  const mutation = useMutation({
    mutationFn: ({
      projectId,
      payload,
    }: {
      projectId: string;
      payload?: IRetryFailedChaptersPayload;
    }) => Apis.projects.retryFailedChapters(projectId, payload),
    meta: {
      invalidatesQuery: (_, { projectId }) => [
        ["project", projectId],
        ["chapters", projectId],
        ["jobs", projectId],
        ["runs", projectId],
      ],
      successMsg: "Retrying failed chapters",
    },
  });

  return {
    retryFailedChapters: mutation.mutateAsync,
    isLoading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    reset: mutation.reset,
  };
};

export const useResumeTranslation = () => {
  const mutation = useMutation({
    mutationFn: (projectId: string) => Apis.projects.resume(projectId),
    meta: {
      invalidatesQuery: (_, projectId) => [
        ["project", projectId],
        ["chapters", projectId],
        ["jobs", projectId],
        ["runs", projectId],
      ],
      successMsg: "Translation resumed",
    },
  });

  return {
    resumeTranslation: mutation.mutateAsync,
    isLoading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    reset: mutation.reset,
  };
};

export const useRecompileProject = () => {
  const mutation = useMutation({
    mutationFn: (projectId: string) => Apis.projects.recompile(projectId),
    meta: {
      invalidatesQuery: (_, projectId) => [
        ["project", projectId],
        ["chapters", projectId],
        ["jobs", projectId],
        ["runs", projectId],
      ],
      successMsg: "EPUB recompiled successfully",
    },
  });

  return {
    recompileProject: mutation.mutateAsync,
    isLoading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    reset: mutation.reset,
  };
};

export const getProjectDownloadUrl = (id: string) =>
  Apis.projects.getDownloadUrl(id);

export const downloadProjectEpub = (
  id: string,
  originalFilename?: string | null,
) =>
  Http.download(
    `/api/projects/${id}/download`,
    `translated_${originalFilename || "book.epub"}`,
  );

export const useUploadProjectCover = () => {
  const mutation = useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) =>
      Apis.projects.uploadCover(id, file),
    meta: {
      invalidatesQuery: (_, { id }) => [["project", id], ["projects"]],
      successMsg: "Book cover updated",
    },
  });

  return {
    uploadCover: mutation.mutateAsync,
    isLoading: mutation.isPending,
  };
};

export const useExtractProjectCover = () => {
  const mutation = useMutation({
    mutationFn: (id: string) => Apis.projects.extractCover(id),
    meta: {
      invalidatesQuery: (_, id) => [["project", id], ["projects"]],
      successMsg: "Cover extracted from EPUB",
    },
  });

  return {
    extractCover: mutation.mutateAsync,
    isLoading: mutation.isPending,
  };
};
