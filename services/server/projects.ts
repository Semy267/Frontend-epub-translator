import "server-only";

import { readBackend } from "./backend";

export const getProjects = (token: string) =>
  readBackend<IProject[]>("/api/projects", token);

export const getProject = (token: string, id: string) =>
  readBackend<IProject>(`/api/projects/${encodeURIComponent(id)}`, token);

export const getChapters = (token: string, id: string) =>
  readBackend<IChapter[]>(
    `/api/projects/${encodeURIComponent(id)}/chapters`,
    token,
  );

export const getJobs = (token: string, id: string) =>
  readBackend<ITranslationJob[]>(
    `/api/projects/${encodeURIComponent(id)}/jobs`,
    token,
  );

export const getGlossary = (token: string, id: string) =>
  readBackend<IGlossaryEntry[]>(
    `/api/projects/${encodeURIComponent(id)}/glossary`,
    token,
  );

export const getReaderState = (token: string, id: string) =>
  readBackend<IReaderState>(
    `/api/projects/${encodeURIComponent(id)}/reader-state`,
    token,
  );

export const getChapterPreview = (
  token: string,
  id: string,
  chapterId: string,
) =>
  readBackend<IChapterPreview>(
    `/api/projects/${encodeURIComponent(id)}/chapters/${encodeURIComponent(chapterId)}/preview`,
    token,
  );

export const getChapterChunks = (
  token: string,
  id: string,
  chapterId: string,
) =>
  readBackend<IChunkDetail[]>(
    `/api/projects/${encodeURIComponent(id)}/chapters/${encodeURIComponent(chapterId)}/chunks`,
    token,
  );
