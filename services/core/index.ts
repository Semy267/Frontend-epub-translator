import { configs } from "@/configs";
import { Http } from "@/configs/http/http-method";
import { IGlossaryImportResult } from "../glossaryService";

export const Apis = {
  auth: {
    login: (payload: any) => Http.post("/api/auth/signIn", payload),
    register: (payload: any) => Http.post("/api/auth/signUp", payload),
  },

  projects: {
    create: (data: {
      name: string;
      description?: string;
      source_language?: string;
      target_language?: string;
      submit_kind?: string;
      custom_instructions?: string;
    }) => Http.post<IProject>("/api/projects", data),

    list: (params?: { limit?: number; offset?: number }) =>
      Http.get<IProject[]>("/api/projects", params),

    get: (id: string) => Http.get<IProject>(`/api/projects/${id}`),

    update: (id: string, data: Partial<IProject>) =>
      Http.put<IProject>(`/api/projects/${id}`, data),

    delete: (id: string) => Http.delete(`/api/projects/${id}`),

    uploadEpub: (id: string, file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      return Http.postForm<IProject>(`/api/projects/${id}/upload`, formData);
    },

    listChapters: (id: string) =>
      Http.get<IChapter[]>(`/api/projects/${id}/chapters`),

    previewChapter: (projectId: string, chapterId: string) =>
      Http.get<IChapterPreview>(
        `/api/projects/${projectId}/chapters/${chapterId}/preview`,
      ),

    getDownloadUrl: (id: string) =>
      `${configs.API_BASE}/api/projects/${id}/download`,
  },

  jobs: {
    startTranslation: (projectId: string) =>
      Http.post<ITranslationJob>(`/api/projects/${projectId}/translate`, {}),

    list: (projectId: string) =>
      Http.get<ITranslationJob[]>(`/api/projects/${projectId}/jobs`),

    get: (jobId: string) => Http.get<ITranslationJob>(`/api/jobs/${jobId}`),

    cancel: (jobId: string) =>
      Http.post<ITranslationJob>(`/api/jobs/${jobId}/cancel`, {}),

    retry: (jobId: string) =>
      Http.post<ITranslationJob>(`/api/jobs/${jobId}/retry`, {}),
  },

  glossary: {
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

    getExportUrl: (projectId: string, format: "csv" | "json" = "csv") =>
      `${configs.API_BASE}/api/projects/${projectId}/glossary/export?format=${format}`,

    import: async (
      projectId: string,
      file: File,
    ): Promise<IGlossaryImportResult> => {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(
        `${configs.API_BASE}/api/projects/${projectId}/glossary/import`,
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
  },

  analytics: {
    get: (projectId: string) =>
      Http.get<IProjectAnalytics>(`/api/projects/${projectId}/analytics`),
  },
};
