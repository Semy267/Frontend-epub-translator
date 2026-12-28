import { Http } from "@/configs/http/http-method";

export const analyticsApi = {
  get: (projectId: string) =>
    Http.get<IProjectAnalytics>(`/api/projects/${projectId}/analytics`),
};
