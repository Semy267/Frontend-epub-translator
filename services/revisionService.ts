import { useQuery, useMutation } from "@tanstack/react-query";
import { Apis } from "./core";
import { projectQueries } from "./projectQueries";

export const useGetChapterChunks = (projectId: string, chapterId: string) => {
  const { data, isLoading, refetch, error } = useQuery<IChunkDetail[]>({
    queryKey: projectQueries.chunks(projectId, chapterId),
    queryFn: () => Apis.revisions.listChunks(projectId, chapterId),
    enabled: !!projectId && !!chapterId,
  });
  return { chunks: data || [], isLoading, refetch, error };
};

export const useReviseChunk = (projectId: string, chapterId: string) => {
  const mutation = useMutation({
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
    meta: {
      invalidatesQuery: [
        ["chapterChunks", projectId, chapterId],
        ["chapterPreview", projectId, chapterId],
      ],
      successMsg: "Chunk updated",
    },
  });

  return {
    reviseChunk: mutation.mutateAsync,
    isLoading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    reset: mutation.reset,
  };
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
  const mutation = useMutation({
    mutationFn: (projectId: string) => Apis.projects.recompile(projectId),
    meta: {
      invalidatesQuery: (_, projectId) => [
        ["project", projectId],
        ["chapterPreview", projectId],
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
