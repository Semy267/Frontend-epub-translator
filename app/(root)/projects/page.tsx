import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import ProjectsView from "@/components/module/project/projects-view";
import { projectQueries } from "@/services/projectQueries";
import { getProjects } from "@/services/server/projects";
import { getSession } from "@/services/server/session";

export default async function ProjectsPage() {
  const session = await getSession().catch(() => null);
  if (!session) return null;

  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: projectQueries.list(),
    queryFn: () => getProjects(session.token),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ProjectsView />
    </HydrationBoundary>
  );
}
