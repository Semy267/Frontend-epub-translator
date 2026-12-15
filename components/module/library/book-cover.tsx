"use client";

import { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";
import { Apis } from "@/services/core";
import { cn } from "@/lib/utils";

const CLOTH_PALETTES = [
  "bg-[#1e3a34] text-[#f5efe2]",
  "bg-[#4a1e24] text-[#f7eee7]",
  "bg-[#1c2942] text-[#edf1f7]",
  "bg-[#3d2e1e] text-[#f6efe4]",
  "bg-[#2d2640] text-[#f0edf7]",
];

function pickPalette(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return CLOTH_PALETTES[hash % CLOTH_PALETTES.length];
}

interface BookCoverProps {
  project: IProject;
  refreshKey?: number;
  className?: string;
}

export function BookCover({
  project,
  refreshKey = 0,
  className,
}: BookCoverProps) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  const hasCover = Boolean(project.has_cover || project.cover_image_path);

  useEffect(() => {
    if (!hasCover) {
      setBlobUrl(null);
      return;
    }

    let cancelled = false;
    let createdUrl: string | null = null;
    setFailed(false);

    Apis.projects
      .fetchCoverBlob(project.id)
      .then((blob) => {
        if (cancelled || !blob) return;
        createdUrl = URL.createObjectURL(blob);
        setBlobUrl(createdUrl);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [project.id, hasCover, refreshKey]);

  const title = project.epub_metadata?.title || project.name;
  const author = project.epub_metadata?.author || "Unknown Author";
  const palette = pickPalette(project.id);

  return (
    <div
      className={cn(
        "relative aspect-[2/3] w-full overflow-hidden border-2 border-border bg-muted select-none",
        className,
      )}
    >
      {/* Subtle spine crease */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/25 via-black/10 to-transparent z-10"
      />

      {blobUrl && !failed ? (
        <img
          src={blobUrl}
          alt={title}
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <div
          className={cn(
            "flex h-full w-full flex-col justify-between p-5 pl-6",
            palette,
          )}
        >
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest opacity-75">
            <span>
              {project.source_language} → {project.target_language}
            </span>
            <BookOpen className="h-3.5 w-3.5" />
          </div>

          <div className="space-y-2 my-auto py-3 border-y border-current/20">
            <h3 className="font-serif text-lg font-bold leading-snug line-clamp-4">
              {title}
            </h3>
          </div>

          <div className="text-xs font-serif italic opacity-85 truncate">
            {author}
          </div>
        </div>
      )}
    </div>
  );
}
