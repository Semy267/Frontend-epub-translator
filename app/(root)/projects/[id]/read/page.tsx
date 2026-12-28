import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { NovelReader } from "@/components/module/reader/novel-reader";
import { projectQueries } from "@/services/projectQueries";
import {
  getChapterChunks,
  getChapters,
  getGlossary,
  getProject,
  getReaderState,
} from "@/services/server/projects";
import { getSession } from "@/services/server/session";

export default async function ProjectReadPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ chapterId?: string | string[] }>;
}) {
  const [{ id }, search, session] = await Promise.all([
    params,
    searchParams,
    getSession().catch(() => null),
  ]);
  if (!session) return null;

  const queryClient = new QueryClient();
  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: projectQueries.detail(id),
      queryFn: () => getProject(session.token, id),
    }),
    queryClient.prefetchQuery({
      queryKey: projectQueries.glossary(id),
      queryFn: () => getGlossary(session.token, id),
    }),
    queryClient.prefetchQuery({
      queryKey: projectQueries.readerState(id),
      queryFn: () => getReaderState(session.token, id),
    }),
  ]);

  let initialChapterId: string | undefined;
  if (
    queryClient.getQueryData<IProject>(projectQueries.detail(id))
      ?.source_file_path
  ) {
    await queryClient.prefetchQuery({
      queryKey: projectQueries.chapters(id),
      queryFn: () => getChapters(session.token, id),
    });
    const chapters = queryClient.getQueryData<IChapter[]>(
      projectQueries.chapters(id),
    );
    const state = queryClient.getQueryData<IReaderState>(
      projectQueries.readerState(id),
    );
    const requested = Array.isArray(search.chapterId)
      ? search.chapterId[0]
      : search.chapterId;
    initialChapterId =
      chapters?.find((chapter) => chapter.id === requested)?.id ??
      chapters?.find((chapter) => chapter.id === state?.last_chapter_id)?.id ??
      chapters?.[0]?.id;
    if (initialChapterId) {
      const chapterId = initialChapterId;
      await queryClient.prefetchQuery({
        queryKey: projectQueries.chunks(id, chapterId),
        queryFn: () => getChapterChunks(session.token, id, chapterId),
      });
    }
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <NovelReader projectId={id} prefetchedChapterId={initialChapterId} />
    </HydrationBoundary>
  );
}
