import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import ProjectSettings from "@/components/module/project/project-settings";
import { projectQueries } from "@/services/projectQueries";
import { getProject } from "@/services/server/projects";
import { getSession } from "@/services/server/session";

export default async function ProjectSettingsPage({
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
    queryKey: projectQueries.detail(id),
    queryFn: () => getProject(session.token, id),
  });
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ProjectSettings projectId={id} />
    </HydrationBoundary>
  );
}
