import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Apis } from "./core";

export const DEFAULT_READER_PREFS: IReaderPreferences = {
  mode: "translated",
  theme: "sepia",
  fontFamily: "serif",
  fontSize: 18,
  lineHeight: 1.8,
  maxWidth: "medium",
  textAlign: "left",
  highlightGlossary: true,
};

export const DEFAULT_READER_STATE: IReaderState = {
  read_status: "UNREAD",
  last_chapter_id: null,
  last_chunk_index: null,
  bookmarks: [],
  preferences: DEFAULT_READER_PREFS,
};

export const useGetReaderState = (projectId: string) => {
  const { data, isLoading, refetch, error } = useQuery<IReaderState>({
    queryKey: ["readerState", projectId],
    queryFn: () => Apis.reader.getState(projectId),
    enabled: !!projectId,
  });
  return {
    readerState: data || DEFAULT_READER_STATE,
    isLoading,
    refetch,
    error,
  };
};

export const useUpdateReaderState = (projectId: string) => {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (state: IReaderState) =>
      Apis.reader.updateState(projectId, state),
    onSuccess: (updated) => {
      queryClient.setQueryData(["readerState", projectId], updated);
    },
  });

  return {
    updateReaderState: mutation.mutateAsync,
    isUpdating: mutation.isPending,
  };
};

export const useSearchProject = (
  projectId: string,
  q: string,
  scope: "all" | "source" | "translated" = "all",
) => {
  const trimmed = q.trim();
  const { data, isLoading, error } = useQuery<ISearchResponse>({
    queryKey: ["projectSearch", projectId, trimmed, scope],
    queryFn: () =>
      Apis.reader.search(projectId, { q: trimmed, scope, limit: 50 }),
    enabled: !!projectId && trimmed.length >= 2,
  });
  return {
    results: data,
    isSearching: isLoading,
    error,
  };
};

export const useReplaceTerms = (projectId: string) => {
  const mutation = useMutation({
    mutationFn: (payload: ITermReplaceRequest) =>
      Apis.reader.replaceTerms(projectId, payload),
    meta: {
      invalidatesQuery: [
        ["chapterChunks", projectId],
        ["chapterPreview", projectId],
      ],
    },
  });

  return {
    replaceTerms: mutation.mutateAsync,
    isReplacing: mutation.isPending,
  };
};

export const useRetranslateChunk = (projectId: string, chapterId: string) => {
  const mutation = useMutation({
    mutationFn: ({ chunkId, note }: { chunkId: string; note?: string }) =>
      Apis.revisions.retranslateChunk(projectId, chapterId, chunkId, { note }),
    meta: {
      invalidatesQuery: [
        ["chapterChunks", projectId, chapterId],
        ["chapterPreview", projectId, chapterId],
      ],
    },
  });

  return {
    retranslateChunk: mutation.mutateAsync,
    isRetranslating: mutation.isPending,
  };
};
