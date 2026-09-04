import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Apis } from "./core";

export interface IGlossaryImportResult {
  imported: number;
  updated: number;
  skipped: number;
  warnings: Array<{ row: number; reason: string }>;
}

export const useGetGlossary = (projectId: string) => {
  const { data, isLoading, refetch, error } = useQuery<IGlossaryEntry[]>({
    queryKey: ["glossary", projectId],
    queryFn: () => Apis.glossary.list(projectId),
    enabled: !!projectId,
  });
  return { entries: data || [], isLoading, refetch, error };
};

export const useAddGlossaryEntry = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      projectId,
      data,
    }: {
      projectId: string;
      data: {
        source_term: string;
        target_term: string;
        description?: string;
        enabled?: boolean;
      };
    }) => Apis.glossary.add(projectId, data),
    onSuccess: (_, { projectId }) => {
      queryClient.invalidateQueries({ queryKey: ["glossary", projectId] });
    },
  });
};

export const useUpdateGlossaryEntry = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      entryId,
      projectId,
      data,
    }: {
      entryId: string;
      projectId: string;
      data: Partial<IGlossaryEntry>;
    }) => Apis.glossary.update(entryId, data),
    onSuccess: (_, { projectId }) => {
      queryClient.invalidateQueries({ queryKey: ["glossary", projectId] });
    },
  });
};

export const useDeleteGlossaryEntry = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      entryId,
      projectId,
    }: {
      entryId: string;
      projectId: string;
    }) => Apis.glossary.delete(entryId),
    onSuccess: (_, { projectId }) => {
      queryClient.invalidateQueries({ queryKey: ["glossary", projectId] });
    },
  });
};

export const useImportGlossary = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, file }: { projectId: string; file: File }) =>
      Apis.glossary.import(projectId, file),
    onSuccess: (_, { projectId }) => {
      queryClient.invalidateQueries({ queryKey: ["glossary", projectId] });
    },
  });
};

export const glossaryService = {
  listEntries: (projectId: string) => Apis.glossary.list(projectId),
  addEntry: (
    projectId: string,
    data: Parameters<typeof Apis.glossary.add>[1],
  ) => Apis.glossary.add(projectId, data),
  updateEntry: (entryId: string, data: Partial<IGlossaryEntry>) =>
    Apis.glossary.update(entryId, data),
  deleteEntry: (entryId: string) => Apis.glossary.delete(entryId),
  getExportUrl: (projectId: string, format: "csv" | "json" | "tbx" = "csv") =>
    Apis.glossary.getExportUrl(projectId, format),
  importGlossary: (projectId: string, file: File) =>
    Apis.glossary.import(projectId, file),
};
