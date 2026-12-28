import { Http } from "@/configs/http/http-method";

export const extractionsApi = {
  start: (projectId: string, tokenBudget = 3000) =>
    Http.post<{ id: string; status: string }>(
      `/api/v1/projects/${projectId}/extractions`,
      { sample_budget_tokens: tokenBudget },
    ),

  listCandidates: (projectId: string, statusFilter?: string) =>
    Http.get<ICandidateTerm[]>(
      `/api/v1/projects/${projectId}/extractions/candidates`,
      statusFilter ? { status: statusFilter } : undefined,
    ),

  review: (
    projectId: string,
    candidateId: string,
    action: "ACCEPT" | "REJECT" | "EDIT",
    editData?: {
      source_term?: string;
      suggested_translation?: string;
      notes?: string;
      accept_after_edit?: boolean;
    },
  ) =>
    Http.post<ICandidateTerm>(
      `/api/v1/projects/${projectId}/extractions/candidates/${candidateId}/review`,
      {
        action,
        edited_source_term: editData?.source_term,
        edited_suggested_translation: editData?.suggested_translation,
        edited_notes: editData?.notes,
        accept_after_edit: editData?.accept_after_edit ?? true,
      },
    ),
};
