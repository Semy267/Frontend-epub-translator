import { Http } from "@/configs/http/http-method";

export const jobsApi = {
  startTranslation: (projectId: string) =>
    Http.post<ITranslationJob>(`/api/projects/${projectId}/translate`, {}),

  list: (projectId: string) =>
    Http.get<ITranslationJob[]>(`/api/projects/${projectId}/jobs`),

  get: (jobId: string) => Http.get<ITranslationJob>(`/api/jobs/${jobId}`),

  cancel: (jobId: string) =>
    Http.post<ITranslationJob>(`/api/jobs/${jobId}/cancel`, {}),

  retry: (jobId: string) =>
    Http.post<ITranslationJob>(`/api/jobs/${jobId}/retry`, {}),
};
