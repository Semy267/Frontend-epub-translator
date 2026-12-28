import { Http } from "@/configs/http/http-method";

export const readerApi = {
  search: (
    projectId: string,
    params: {
      q: string;
      scope?: "all" | "source" | "translated";
      limit?: number;
    },
  ) => Http.get<ISearchResponse>(`/api/projects/${projectId}/search`, params),

  replaceTerms: (projectId: string, data: ITermReplaceRequest) =>
    Http.post<ITermReplaceResponse>(
      `/api/projects/${projectId}/terms/replace`,
      data,
    ),

  getState: (projectId: string) =>
    Http.get<IReaderState>(`/api/projects/${projectId}/reader-state`),

  updateState: (projectId: string, data: IReaderState) =>
    Http.put<IReaderState>(`/api/projects/${projectId}/reader-state`, data),

  getExportUrl: (projectId: string, format: "txt" | "md" | "html" = "md") =>
    `/api/backend/projects/${projectId}/export?format=${format}`,
};
