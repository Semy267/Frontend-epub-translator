import { useMutation } from "@tanstack/react-query";
import { Http } from "@/configs/http/http-method";
import { getProjectDownloadUrl } from "./projectService";

export function useDownloadFile() {
  const mutation = useMutation({
    mutationFn: ({ url, filename }: { url: string; filename: string }) =>
      Http.download(url, filename),
    meta: { silent: true },
  });
  return {
    downloadFile: mutation.mutateAsync,
    isDownloading: mutation.isPending,
  };
}

export function useDownloadProjectEpub() {
  const { downloadFile, isDownloading } = useDownloadFile();
  return {
    downloadProjectEpub: (id: string, originalFilename?: string | null) =>
      downloadFile({
        url: getProjectDownloadUrl(id),
        filename: `translated_${originalFilename || "book.epub"}`,
      }),
    isDownloading,
  };
}
