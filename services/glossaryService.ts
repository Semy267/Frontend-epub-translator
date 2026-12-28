import { useQuery, useMutation } from "@tanstack/react-query";
import { Apis } from "./core";
import { projectQueries } from "./projectQueries";

export interface IGlossaryImportResult {
  imported: number;
  updated: number;
  skipped: number;
  warnings: Array<{ row: number; reason: string }>;
}

export const useGetGlossary = (projectId: string) => {
  const { data, isLoading, refetch, error } = useQuery<IGlossaryEntry[]>({
    queryKey: projectQueries.glossary(projectId),
    queryFn: () => Apis.glossary.list(projectId),
    enabled: !!projectId,
  });
  return { entries: data || [], isLoading, refetch, error };
};

export const useAddGlossaryEntry = () => {
  const mutation = useMutation({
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
    meta: {
      invalidatesQuery: (_, { projectId }) => [["glossary", projectId]],
      successMsg: "Term added",
      closeOverlay: true,
    },
  });

  return {
    addGlossaryEntry: mutation.mutateAsync,
    isLoading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    reset: mutation.reset,
  };
};

export const useUpdateGlossaryEntry = () => {
  const mutation = useMutation({
    mutationFn: ({
      entryId,
      projectId,
      data,
    }: {
      entryId: string;
      projectId: string;
      data: Partial<IGlossaryEntry>;
    }) => Apis.glossary.update(entryId, data),
    meta: {
      invalidatesQuery: (_, { projectId }) => [["glossary", projectId]],
      successMsg: "Term updated",
      closeOverlay: true,
    },
  });

  return {
    updateGlossaryEntry: mutation.mutateAsync,
    isLoading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    reset: mutation.reset,
  };
};

export const useDeleteGlossaryEntry = () => {
  const mutation = useMutation({
    mutationFn: ({
      entryId,
      projectId,
    }: {
      entryId: string;
      projectId: string;
    }) => Apis.glossary.delete(entryId),
    meta: {
      invalidatesQuery: (_, { projectId }) => [["glossary", projectId]],
      successMsg: "Term deleted",
    },
  });

  return {
    deleteGlossaryEntry: mutation.mutateAsync,
    isLoading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    reset: mutation.reset,
  };
};

export const useImportGlossary = () => {
  const mutation = useMutation({
    mutationFn: ({ projectId, file }: { projectId: string; file: File }) =>
      Apis.glossary.import(projectId, file),
    meta: {
      invalidatesQuery: (_, { projectId }) => [["glossary", projectId]],
      successMsg: "Glossary imported successfully",
      closeOverlay: true,
    },
  });

  return {
    importGlossary: mutation.mutateAsync,
    isLoading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    reset: mutation.reset,
  };
};

export const getGlossaryExportUrl = (
  projectId: string,
  format: "csv" | "json" | "tbx" = "csv",
) => Apis.glossary.getExportUrl(projectId, format);
