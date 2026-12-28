import { useQuery, useMutation } from "@tanstack/react-query";
import { Apis } from "./core";

export const useSemanticSearchTM = (
  projectId: string,
  query: string,
  enabled = false,
) => {
  const { data, isLoading, refetch, error } = useQuery<ISemanticTMResult[]>({
    queryKey: ["semanticTM", projectId, query],
    queryFn: () => Apis.tm.semanticSearch(projectId, query),
    enabled: !!projectId && !!query && enabled,
  });
  return { results: data || [], isLoading, refetch, error };
};

export const useImportTmx = () => {
  const mutation = useMutation({
    mutationFn: ({ projectId, file }: { projectId: string; file: File }) =>
      Apis.tm.importTmx(projectId, file),
    meta: {
      invalidatesQuery: (_, { projectId }) => [["project", projectId]],
      successMsg: "TMX imported successfully",
    },
  });

  return {
    importTmx: mutation.mutateAsync,
    isLoading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    reset: mutation.reset,
  };
};

export const getTmExportUrl = (projectId: string, format = "tmx") =>
  Apis.tm.getExportUrl(projectId, format);

export function useSearchTranslationMemory(projectId: string) {
  const mutation = useMutation({
    mutationFn: ({
      query,
      minSimilarity,
    }: {
      query: string;
      minSimilarity: number;
    }) => Apis.tm.semanticSearch(projectId, query, 5, minSimilarity),
    meta: { silent: true },
  });
  return {
    searchTranslationMemory: mutation.mutateAsync,
    isSearching: mutation.isPending,
  };
}
