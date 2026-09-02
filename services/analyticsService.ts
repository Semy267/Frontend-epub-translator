import { useQuery } from "@tanstack/react-query";
import { Apis } from "./core";

export const useGetAnalytics = (projectId: string) => {
  const { data, isLoading, refetch, error } = useQuery<IProjectAnalytics>({
    queryKey: ["analytics", projectId],
    queryFn: () => Apis.analytics.get(projectId),
    enabled: !!projectId,
  });

  return {
    analytics: data || null,
    isLoading,
    refetch,
    error,
  };
};

export const analyticsService = {
  getAnalytics: (projectId: string) => Apis.analytics.get(projectId),
};
