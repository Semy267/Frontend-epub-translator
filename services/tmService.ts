import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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

export const tmService = {
  getExportUrl: (projectId: string, format = "tmx") =>
    Apis.tm.getExportUrl(projectId, format),
  importTmx: (projectId: string, file: File) =>
    Apis.tm.importTmx(projectId, file),
  semanticSearch: (
    projectId: string,
    query: string,
    limit = 5,
    minSimilarity = 0.7,
  ) => Apis.tm.semanticSearch(projectId, query, limit, minSimilarity),
};
