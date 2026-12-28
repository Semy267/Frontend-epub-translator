import { Http } from "@/configs/http/http-method";

export const tmApi = {
  getExportUrl: (projectId: string, format = "tmx") =>
    `/api/backend/projects/${projectId}/tm/export?format=${format}`,

  importTmx: async (projectId: string, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(`/api/backend/projects/${projectId}/tm/import`, {
      method: "POST",
      body: formData,
    });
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
};
