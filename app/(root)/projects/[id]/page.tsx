import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { ProjectDetailContent } from "@/components/module/project/project-detail";
import { SocketProvider } from "@/components/shared/socket/socket-provider";
import { projectQueries } from "@/services/projectQueries";
import { getChapters, getJobs, getProject } from "@/services/server/projects";
import { getSession } from "@/services/server/session";
import { BackendError } from "@/services/server/backend";
import { notFound } from "next/navigation";

export default async function ProjectDetailPage({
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
  const project = queryClient.getQueryData<IProject>(projectQueries.detail(id));
  const error = queryClient.getQueryState(projectQueries.detail(id))?.error;
  if (error instanceof BackendError && error.status === 404) notFound();
  if (project) {
    await Promise.all([
      queryClient.prefetchQuery({
        queryKey: projectQueries.jobs(id),
        queryFn: () => getJobs(session.token, id),
      }),
      project.source_file_path &&
        queryClient.prefetchQuery({
          queryKey: projectQueries.chapters(id),
          queryFn: () => getChapters(session.token, id),
        }),
    ]);
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <SocketProvider>
        <ProjectDetailContent projectId={id} />
      </SocketProvider>
    </HydrationBoundary>
  );
}
