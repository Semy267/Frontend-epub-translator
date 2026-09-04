import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Apis } from "./core";

export const useGetChapterChunks = (projectId: string, chapterId: string) => {
  const { data, isLoading, refetch, error } = useQuery<IChunkDetail[]>({
    queryKey: ["chapterChunks", projectId, chapterId],
    queryFn: () => Apis.revisions.listChunks(projectId, chapterId),
    enabled: !!projectId && !!chapterId,
  });
  return { chunks: data || [], isLoading, refetch, error };
};

export const useReviseChunk = (projectId: string, chapterId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      chunkId,
      revisedText,
      comment,
    }: {
      chunkId: string;
      revisedText: string;
      comment?: string;
    }) =>
      Apis.revisions.reviseChunk(projectId, chapterId, chunkId, {
        revised_text: revisedText,
        comment,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["chapterChunks", projectId, chapterId],
      });
      queryClient.invalidateQueries({
        queryKey: ["chapterPreview", projectId, chapterId],
      });
    },
  });
};

export const useGetChunkRevisions = (
  projectId: string,
  chapterId: string,
  chunkId: string | null,
) => {
  const { data, isLoading, refetch, error } = useQuery<IChunkRevision[]>({
    queryKey: ["chunkRevisions", projectId, chapterId, chunkId],
    queryFn: () =>
      chunkId
        ? Apis.revisions.getRevisions(projectId, chapterId, chunkId)
        : Promise.resolve([]),
    enabled: !!projectId && !!chapterId && !!chunkId,
  });
  return { revisions: data || [], isLoading, refetch, error };
};

export const useRecompileProject = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (projectId: string) => Apis.projects.recompile(projectId),
    onSuccess: (_, projectId) => {
      queryClient.invalidateQueries({ queryKey: ["project", projectId] });
      queryClient.invalidateQueries({
        queryKey: ["chapterPreview", projectId],
      });
    },
  });
};

export const revisionService = {
  listChunks: (projectId: string, chapterId: string) =>
    Apis.revisions.listChunks(projectId, chapterId),
  reviseChunk: (
    projectId: string,
    chapterId: string,
    chunkId: string,
    data: { revised_text: string; comment?: string },
  ) => Apis.revisions.reviseChunk(projectId, chapterId, chunkId, data),
  getRevisions: (projectId: string, chapterId: string, chunkId: string) =>
    Apis.revisions.getRevisions(projectId, chapterId, chunkId),
  recompile: (projectId: string) => Apis.projects.recompile(projectId),
};
