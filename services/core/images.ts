import { Http } from "@/configs/http/http-method";

export const imagesApi = {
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
    `/api/backend/projects/${projectId}/images/file?path=${encodeURIComponent(path)}&variant=${variant}`,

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
};
