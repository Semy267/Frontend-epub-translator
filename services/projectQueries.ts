export type ProjectListParams = { limit?: number; offset?: number };

export const projectQueries = {
  list: (params?: ProjectListParams) => ["projects", params] as const,
  detail: (id: string) => ["project", id] as const,
  chapters: (id: string) => ["chapters", id] as const,
  preview: (id: string, chapterId: string) =>
    ["chapterPreview", id, chapterId] as const,
  jobs: (id: string) => ["jobs", id] as const,
  glossary: (id: string) => ["glossary", id] as const,
  readerState: (id: string) => ["readerState", id] as const,
  chunks: (id: string, chapterId: string) =>
    ["chapterChunks", id, chapterId] as const,
};
