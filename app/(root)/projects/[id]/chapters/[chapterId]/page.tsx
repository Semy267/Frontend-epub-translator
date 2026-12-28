import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import ChapterPreview from "@/components/module/project/chapter-preview";
import { projectQueries } from "@/services/projectQueries";
import {
  getChapterChunks,
  getChapterPreview,
} from "@/services/server/projects";
import { getSession } from "@/services/server/session";

export default async function ChapterPreviewPage({
  params,
}: {
  params: Promise<{ id: string; chapterId: string }>;
}) {
  const [{ id, chapterId }, session] = await Promise.all([
    params,
    getSession().catch(() => null),
  ]);
  if (!session) return null;

  const queryClient = new QueryClient();
  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: projectQueries.preview(id, chapterId),
      queryFn: () => getChapterPreview(session.token, id, chapterId),
    }),
    queryClient.prefetchQuery({
      queryKey: projectQueries.chunks(id, chapterId),
      queryFn: () => getChapterChunks(session.token, id, chapterId),
    }),
  ]);
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ChapterPreview projectId={id} chapterId={chapterId} />
    </HydrationBoundary>
  );
}
