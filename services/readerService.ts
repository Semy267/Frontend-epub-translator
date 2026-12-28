import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Apis } from "./core";
import { projectQueries } from "./projectQueries";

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

export const getReaderExportUrl = (
  projectId: string,
  format: "txt" | "md" | "html",
) => Apis.reader.getExportUrl(projectId, format);

export const useGetReaderState = (projectId: string) => {
  const { data, isLoading, refetch, error } = useQuery<IReaderState>({
    queryKey: projectQueries.readerState(projectId),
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
    scope: { id: `reader-state-${projectId}` },
    meta: { disableGlobalLoading: true },
    mutationFn: (state: IReaderState) =>
      Apis.reader.updateState(projectId, state),
    onSuccess: (updated) => {
      queryClient.setQueryData(projectQueries.readerState(projectId), updated);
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

export const useListProjectImages = (projectId: string, chapterId?: string) => {
  const { data, isLoading, refetch, error } = useQuery<IProjectImageItem[]>({
    queryKey: ["projectImages", projectId, chapterId || "all"],
    queryFn: () => Apis.images.list(projectId, chapterId),
    enabled: !!projectId,
  });
  return { images: data || [], isLoading, refetch, error };
};

export const useGetImageMeta = (projectId: string, path: string | null) => {
  const { data, isLoading, refetch } = useQuery<IImageTranslateResponse>({
    queryKey: ["imageMeta", projectId, path],
    queryFn: () =>
      path
        ? Apis.images.getMeta(projectId, path)
        : Promise.resolve({ path: "", blocks: [], has_translated: false }),
    enabled: !!projectId && !!path,
  });
  return { meta: data, isLoading, refetch };
};

export const useTranslateImage = (projectId: string) => {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (path: string) => Apis.images.translate(projectId, path),
    onSuccess: (res) => {
      queryClient.setQueryData(["imageMeta", projectId, res.path], res);
      queryClient.invalidateQueries({ queryKey: ["projectImages", projectId] });
    },
  });
  return {
    translateImage: mutation.mutateAsync,
    isTranslating: mutation.isPending,
  };
};

export const useComposeImage = (projectId: string) => {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: ({
      path,
      blocks,
    }: {
      path: string;
      blocks: IImageTextBlock[];
    }) => Apis.images.compose(projectId, path, blocks),
    onSuccess: (res) => {
      queryClient.setQueryData(["imageMeta", projectId, res.path], res);
      queryClient.invalidateQueries({ queryKey: ["projectImages", projectId] });
    },
  });
  return {
    composeImage: mutation.mutateAsync,
    isComposing: mutation.isPending,
  };
};
