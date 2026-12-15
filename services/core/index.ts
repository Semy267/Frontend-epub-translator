import { configs } from "@/configs";
import { Http } from "@/configs/http/http-method";
import { IGlossaryImportResult } from "../glossaryService";

export const Apis = {
  auth: {
    login: (payload: any) =>
      Http.post<{ access_token: string; user: any }>(
        "/api/auth/login",
        payload,
      ),
    guestLogin: () =>
      Http.post<{ access_token: string; user: any }>("/api/auth/guest", {}),
    me: () => Http.get<any>("/api/auth/me"),
  },

  projects: {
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

    getDownloadUrl: (id: string) =>
      `${configs.API_BASE}/api/projects/${id}/download`,

    fetchCoverBlob: (id: string) => Http.getBlob(`/api/projects/${id}/cover`),

    uploadCover: (id: string, file: File) =>
      Http.postForm<IProject>(`/api/projects/${id}/cover`, { file }),

    extractCover: (id: string) =>
      Http.post<IProject>(`/api/projects/${id}/cover/extract`, {}),
  },

  revisions: {
    listChunks: (projectId: string, chapterId: string) =>
      Http.get<IChunkDetail[]>(
        `/api/projects/${projectId}/chapters/${chapterId}/chunks`,
      ),

    reviseChunk: (
      projectId: string,
      chapterId: string,
      chunkId: string,
      data: { revised_text: string; comment?: string },
    ) =>
      Http.post<IChunkRevision>(
        `/api/projects/${projectId}/chapters/${chapterId}/chunks/${chunkId}/revise`,
        data,
      ),

    getRevisions: (projectId: string, chapterId: string, chunkId: string) =>
      Http.get<IChunkRevision[]>(
        `/api/projects/${projectId}/chapters/${chapterId}/chunks/${chunkId}/revisions`,
      ),

    retranslateChunk: (
      projectId: string,
      chapterId: string,
      chunkId: string,
      data: { note?: string },
    ) =>
      Http.post<IChunkRetranslateResponse>(
        `/api/projects/${projectId}/chapters/${chapterId}/chunks/${chunkId}/retranslate`,
        data,
      ),
  },

  extractions: {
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
  },

  tm: {
    getExportUrl: (projectId: string, format = "tmx") =>
      `${configs.API_BASE}/api/projects/${projectId}/tm/export?format=${format}`,

    importTmx: async (projectId: string, file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(
        `${configs.API_BASE}/api/projects/${projectId}/tm/import`,
        {
          method: "POST",
          body: formData,
        },
      );
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "TM Import failed");
      }
      return res.json();
    },

    semanticSearch: (
      projectId: string,
      query: string,
      limit = 5,
      minSimilarity = 0.7,
    ) =>
      Http.get<ISemanticTMResult[]>(
        `/api/projects/${projectId}/tm/semantic-search`,
        {
          query,
          limit,
          min_similarity: minSimilarity,
        },
      ),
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

    getExportUrl: (projectId: string, format: "csv" | "json" | "tbx" = "csv") =>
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

  reader: {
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
      `${configs.API_BASE}/api/projects/${projectId}/export?format=${format}`,
  },

  images: {
    list: (projectId: string, chapterId?: string) =>
      Http.get<IProjectImageItem[]>(
        `/api/projects/${projectId}/images`,
        chapterId ? { chapter_id: chapterId } : undefined,
      ),

    getMeta: (projectId: string, path: string) =>
      Http.get<IImageTranslateResponse>(
        `/api/projects/${projectId}/images/meta`,
        { path },
      ),

    getFileUrl: (
      projectId: string,
      path: string,
      variant: "original" | "translated" = "original",
    ) =>
      `${configs.API_BASE}/api/projects/${projectId}/images/file?path=${encodeURIComponent(path)}&variant=${variant}`,

    translate: (projectId: string, path: string) =>
      Http.post<IImageTranslateResponse>(
        `/api/projects/${projectId}/images/translate`,
        { path },
      ),

    compose: (projectId: string, path: string, blocks: IImageTextBlock[]) =>
      Http.post<IImageTranslateResponse>(
        `/api/projects/${projectId}/images/compose`,
        { path, blocks },
      ),
  },
};
