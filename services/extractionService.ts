import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (tokenBudget?: number) =>
      Apis.extractions.start(projectId, tokenBudget),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["extractionCandidates", projectId],
      });
    },
  });
};

export const useReviewCandidate = (projectId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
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
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["extractionCandidates", projectId],
      });
      queryClient.invalidateQueries({ queryKey: ["glossary", projectId] });
    },
  });
};

export const extractionService = {
  start: (projectId: string, tokenBudget = 3000) =>
    Apis.extractions.start(projectId, tokenBudget),
  listCandidates: (projectId: string, status?: string) =>
    Apis.extractions.listCandidates(projectId, status),
  review: (
    projectId: string,
    candidateId: string,
    action: "ACCEPT" | "REJECT" | "EDIT",
    editData?: any,
  ) => Apis.extractions.review(projectId, candidateId, action, editData),
};
