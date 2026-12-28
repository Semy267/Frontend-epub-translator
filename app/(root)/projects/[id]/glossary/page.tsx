import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import GlossaryView from "@/components/module/glossary/glossary-view";
import { projectQueries } from "@/services/projectQueries";
import { getGlossary } from "@/services/server/projects";
import { getSession } from "@/services/server/session";

export default async function GlossaryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, session] = await Promise.all([
    params,
    getSession().catch(() => null),
  ]);
  if (!session) return null;

  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: projectQueries.glossary(id),
    queryFn: () => getGlossary(session.token, id),
  });
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <GlossaryView projectId={id} />
    </HydrationBoundary>
  );
}
