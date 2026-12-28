import { Http } from "@/configs/http/http-method";

export const revisionsApi = {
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
};
