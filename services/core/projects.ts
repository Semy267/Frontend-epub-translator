import { Http } from "@/configs/http/http-method";
import { Base } from "@/configs/http/interceptor";
import { getUploadCredentials } from "@/services/sessionService";

async function uploadFileDirect<T>(apiPath: string, file: File): Promise<T> {
  const formData = new FormData();
  formData.append("file", file);

  let credentials: { token: string; apiBase: string } | null = null;
  try {
    credentials = await getUploadCredentials();
  } catch {
    credentials = null;
  }

  if (credentials?.apiBase && credentials?.token) {
    const response = await Base.post<T>(
      `${credentials.apiBase}${apiPath}`,
      formData,
      {
        headers: { Authorization: `Bearer ${credentials.token}` },
      },
    );
    return response.data;
  }

  return Http.postForm<T>(apiPath, formData);
}

export const projectsApi = {
  create: (data: {
    name: string;
    description?: string;
    source_language?: string;
    target_language?: string;
    submit_kind?: string;
    custom_instructions?: string;
    translate_illustrations?: boolean;
  }) => Http.post<IProject>("/api/projects", data),

  list: (params?: { limit?: number; offset?: number }) =>
    Http.get<IProject[]>("/api/projects", params),

  get: (id: string) => Http.get<IProject>(`/api/projects/${id}`),

  update: (id: string, data: Partial<IProject>) =>
    Http.put<IProject>(`/api/projects/${id}`, data),

  delete: (id: string) => Http.delete(`/api/projects/${id}`),

  uploadEpub: (id: string, file: File) =>
    uploadFileDirect<IProject>(`/api/projects/${id}/upload`, file),

  listChapters: (id: string) =>
    Http.get<IChapter[]>(`/api/projects/${id}/chapters`),

  previewChapter: (projectId: string, chapterId: string) =>
    Http.get<IChapterPreview>(
      `/api/projects/${projectId}/chapters/${chapterId}/preview`,
    ),

  recompile: (id: string) =>
    Http.post<IProject>(`/api/projects/${id}/recompile`, {}),

  retranslateChapters: (
    projectId: string,
    payload: IRetranslateChaptersPayload,
  ) =>
    Http.post<ITranslationRun>(
      `/api/projects/${projectId}/chapters/retranslate`,
      payload,
    ),

  retryFailedChapters: (
    projectId: string,
    payload?: IRetryFailedChaptersPayload,
  ) =>
    Http.post<ITranslationRun>(
      `/api/projects/${projectId}/chapters/retry-failed`,
      payload || {},
    ),

  resume: (projectId: string) =>
    Http.post<ITranslationRun>(`/api/projects/${projectId}/resume`, {}),

  listRuns: (projectId: string) =>
    Http.get<ITranslationRun[]>(`/api/projects/${projectId}/runs`),

  getDownloadUrl: (id: string) => `/api/backend/projects/${id}/download`,

  uploadCover: (id: string, file: File) =>
    uploadFileDirect<IProject>(`/api/projects/${id}/cover`, file),

  extractCover: (id: string) =>
    Http.post<IProject>(`/api/projects/${id}/cover/extract`, {}),
};
