import { useEffect, useState } from "react";
import { skipToken, useQuery } from "@tanstack/react-query";
import { Http } from "@/configs/http/http-method";
import { Apis } from "./core";

function useMediaUrl(path: string | null) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["projectMedia", path],
    queryFn: path ? ({ signal }) => Http.getBlob(path, signal) : skipToken,
    gcTime: 60_000,
  });
  const [asset, setAsset] = useState<{ blob: Blob; url: string } | null>(null);

  useEffect(() => {
    if (!data) return;
    const url = URL.createObjectURL(data);
    setAsset({ blob: data, url });
    return () => URL.revokeObjectURL(url);
  }, [data]);

  return {
    url: asset && asset.blob === data ? asset.url : null,
    isLoading,
    isError,
  };
}

export function useProjectCoverUrl(
  projectId: string,
  hasCover: boolean,
  version: number,
) {
  return useMediaUrl(
    hasCover ? `/api/projects/${projectId}/cover?v=${version}` : null,
  );
}

export function useProjectImageUrl(
  projectId: string,
  imagePath: string | null,
  variant: "original" | "translated",
  version: number,
) {
  return useMediaUrl(
    imagePath
      ? `${Apis.images.getFileUrl(projectId, imagePath, variant)}&v=${version}`
      : null,
  );
}
