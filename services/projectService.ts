import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Apis } from "./core";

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
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      name: string;
      description?: string;
      source_language?: string;
      target_language?: string;
      submit_kind?: string;
      custom_instructions?: string;
    }) => Apis.projects.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });
};

export const useUpdateProject = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<IProject> }) =>
      Apis.projects.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["project", id] });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });
};

export const useDeleteProject = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => Apis.projects.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });
};

export const useUploadEpub = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) =>
      Apis.projects.uploadEpub(id, file),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["project", id] });
      queryClient.invalidateQueries({ queryKey: ["chapters", id] });
    },
  });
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
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      projectId,
      payload,
    }: {
      projectId: string;
      payload: IRetranslateChaptersPayload;
    }) => Apis.projects.retranslateChapters(projectId, payload),
    onSuccess: (_, { projectId }) => {
      queryClient.invalidateQueries({ queryKey: ["project", projectId] });
      queryClient.invalidateQueries({ queryKey: ["chapters", projectId] });
      queryClient.invalidateQueries({ queryKey: ["jobs", projectId] });
      queryClient.invalidateQueries({ queryKey: ["runs", projectId] });
    },
  });
};

export const useRetryFailedChapters = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      projectId,
      payload,
    }: {
      projectId: string;
      payload?: IRetryFailedChaptersPayload;
    }) => Apis.projects.retryFailedChapters(projectId, payload),
    onSuccess: (_, { projectId }) => {
      queryClient.invalidateQueries({ queryKey: ["project", projectId] });
      queryClient.invalidateQueries({ queryKey: ["chapters", projectId] });
      queryClient.invalidateQueries({ queryKey: ["jobs", projectId] });
      queryClient.invalidateQueries({ queryKey: ["runs", projectId] });
    },
  });
};

export const useResumeTranslation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (projectId: string) => Apis.projects.resume(projectId),
    onSuccess: (_, projectId) => {
      queryClient.invalidateQueries({ queryKey: ["project", projectId] });
      queryClient.invalidateQueries({ queryKey: ["chapters", projectId] });
      queryClient.invalidateQueries({ queryKey: ["jobs", projectId] });
      queryClient.invalidateQueries({ queryKey: ["runs", projectId] });
    },
  });
};

export const useRecompileProject = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (projectId: string) => Apis.projects.recompile(projectId),
    onSuccess: (_, projectId) => {
      queryClient.invalidateQueries({ queryKey: ["project", projectId] });
      queryClient.invalidateQueries({ queryKey: ["chapters", projectId] });
      queryClient.invalidateQueries({ queryKey: ["jobs", projectId] });
      queryClient.invalidateQueries({ queryKey: ["runs", projectId] });
    },
  });
};

export const getProjectDownloadUrl = (id: string) =>
  Apis.projects.getDownloadUrl(id);

/**
 * @deprecated Prefer using TanStack Query hooks (e.g. useGetProject, useUpdateProject) or getProjectDownloadUrl directly.
 */
export const projectService = {
  createProject: (data: Parameters<typeof Apis.projects.create>[0]) =>
    Apis.projects.create(data),
  listProjects: (params?: Parameters<typeof Apis.projects.list>[0]) =>
    Apis.projects.list(params),
  getProject: (id: string) => Apis.projects.get(id),
  updateProject: (id: string, data: Partial<IProject>) =>
    Apis.projects.update(id, data),
  deleteProject: (id: string) => Apis.projects.delete(id),
  uploadEpub: (id: string, file: File) => Apis.projects.uploadEpub(id, file),
  listChapters: (id: string) => Apis.projects.listChapters(id),
  previewChapter: (projectId: string, chapterId: string) =>
    Apis.projects.previewChapter(projectId, chapterId),
  recompile: (id: string) => Apis.projects.recompile(id),
  retranslateChapters: (
    projectId: string,
    payload: IRetranslateChaptersPayload,
  ) => Apis.projects.retranslateChapters(projectId, payload),
  retryFailedChapters: (
    projectId: string,
    payload?: IRetryFailedChaptersPayload,
  ) => Apis.projects.retryFailedChapters(projectId, payload),
  resume: (projectId: string) => Apis.projects.resume(projectId),
  listRuns: (projectId: string) => Apis.projects.listRuns(projectId),
  getDownloadUrl: (id: string) => Apis.projects.getDownloadUrl(id),
};
