import { Http } from "@/configs/http/http-method";
import type { IGlossaryImportResult } from "../glossaryService";

export const glossaryApi = {
  list: (projectId: string) =>
    Http.get<IGlossaryEntry[]>(`/api/projects/${projectId}/glossary`),

  add: (
    projectId: string,
    data: {
      source_term: string;
      target_term: string;
      description?: string;
      enabled?: boolean;
    },
  ) => Http.post<IGlossaryEntry>(`/api/projects/${projectId}/glossary`, data),

  update: (entryId: string, data: Partial<IGlossaryEntry>) =>
    Http.patch<IGlossaryEntry>(`/api/glossary/${entryId}`, data),

  delete: (entryId: string) => Http.delete(`/api/glossary/${entryId}`),

  getExportUrl: (projectId: string, format: "csv" | "json" | "tbx" = "csv") =>
    `/api/backend/projects/${projectId}/glossary/export?format=${format}`,

  import: async (
    projectId: string,
    file: File,
  ): Promise<IGlossaryImportResult> => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(
      `/api/backend/projects/${projectId}/glossary/import`,
      {
        method: "POST",
        body: formData,
      },
    );
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || "Import failed");
    }
    return res.json();
  },
};
