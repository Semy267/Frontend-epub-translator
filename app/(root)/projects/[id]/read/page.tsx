"use client";

import { use, Suspense } from "react";
import { Loader2 } from "lucide-react";
import { NovelReader } from "@/components/module/reader/novel-reader";

export default function ProjectReadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);

  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      }
    >
      <NovelReader projectId={resolvedParams.id} />
    </Suspense>
  );
}
