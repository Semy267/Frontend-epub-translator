import { useQuery, useMutation } from "@tanstack/react-query";
import { Apis } from "./core";

export const useGetCandidates = (projectId: string, status?: string) => {
  const { data, isLoading, refetch, error } = useQuery<ICandidateTerm[]>({
    queryKey: ["extractionCandidates", projectId, status],
    queryFn: () => Apis.extractions.listCandidates(projectId, status),
    enabled: !!projectId,
  });
  return { candidates: data || [], isLoading, refetch, error };
};

export const useStartExtraction = (projectId: string) => {
  const mutation = useMutation({
    mutationFn: (tokenBudget?: number) =>
      Apis.extractions.start(projectId, tokenBudget),
    meta: {
      invalidatesQuery: [["extractionCandidates", projectId]],
      successMsg: "Extraction started",
    },
  });

  return {
    startExtraction: mutation.mutateAsync,
    isLoading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    reset: mutation.reset,
  };
};

export const useReviewCandidate = (projectId: string) => {
  const mutation = useMutation({
    mutationFn: ({
      candidateId,
      action,
      editData,
    }: {
      candidateId: string;
      action: "ACCEPT" | "REJECT" | "EDIT";
      editData?: {
        source_term?: string;
        suggested_translation?: string;
        notes?: string;
        accept_after_edit?: boolean;
      };
    }) => Apis.extractions.review(projectId, candidateId, action, editData),
    meta: {
      invalidatesQuery: [
        ["extractionCandidates", projectId],
        ["glossary", projectId],
      ],
    },
  });

  return {
    reviewCandidate: mutation.mutateAsync,
    isLoading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    reset: mutation.reset,
  };
};
