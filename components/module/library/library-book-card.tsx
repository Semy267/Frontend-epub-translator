"use client";

import { useDownloadProjectEpub } from "@/services/downloadService";
import { useRef, useState } from "react";
import Link from "next/link";
import { BookOpen, Download, ImagePlus, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { BookCover } from "@/components/module/library/book-cover";
import {
  useExtractProjectCover,
  useUploadProjectCover,
} from "@/services/projectService";

export function LibraryBookCard({ book }: { book: IProject }) {
  const { downloadProjectEpub } = useDownloadProjectEpub();
  const { uploadCover } = useUploadProjectCover();
  const { extractCover } = useExtractProjectCover();
  const [isBusy, setBusy] = useState(false);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const fileInput = useRef<HTMLInputElement>(null);
  const title = book.epub_metadata?.title || book.name;
  const author = book.epub_metadata?.author;
  const hasCover = Boolean(book.has_cover || book.cover_image_path);

  const handleUploadCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setBusy(true);
    try {
      await uploadCover({ id: book.id, file });
      setRefreshVersion((version) => version + 1);
    } catch {
      // Handled globally
    } finally {
      setBusy(false);
    }
  };

  const handleExtractCover = async () => {
    setBusy(true);
    try {
      await extractCover(book.id);
      setRefreshVersion((version) => version + 1);
    } catch {
      // Handled globally
    } finally {
      setBusy(false);
    }
  };

  const handleDownload = async () => {
    try {
      await downloadProjectEpub(book.id, book.original_filename);
    } catch {
      toast.error("Failed to download translated EPUB");
    }
  };

  return (
    <article className="group border-2 border-border bg-card shadow-hard flex flex-col justify-between p-4 gap-4">
      <div className="space-y-3">
        <Link href={`/projects/${book.id}/read`} className="block">
          <BookCover
            project={book}
            refreshKey={refreshVersion}
            className="transition-transform duration-150 group-hover:-translate-y-0.5"
          />
        </Link>

        <div className="space-y-1">
          <Link
            href={`/projects/${book.id}/read`}
            className="font-bold text-base leading-snug line-clamp-2 hover:underline"
          >
            {title}
          </Link>
          {author && (
            <p className="text-xs text-muted-foreground truncate">{author}</p>
          )}
          <p className="text-[11px] font-mono text-muted-foreground uppercase">
            {book.source_language} → {book.target_language}
          </p>
        </div>
      </div>

      <div className="space-y-2 pt-2 border-t-2 border-border/50">
        <Button
          asChild
          size="sm"
          className="w-full gap-2 font-mono text-xs uppercase font-bold"
        >
          <Link href={`/projects/${book.id}/read`}>
            <BookOpen className="h-3.5 w-3.5" />
            Read Book
          </Link>
        </Button>

        <div className="grid grid-cols-2 gap-2">
          <input
            ref={fileInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => handleUploadCover(e)}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isBusy}
            onClick={() => fileInput.current?.click()}
            className="gap-1.5 font-mono text-[11px] border-2 border-border"
            title="Upload custom cover image"
          >
            {isBusy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ImagePlus className="h-3.5 w-3.5" />
            )}
            Cover
          </Button>

          {!hasCover && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isBusy}
              onClick={() => handleExtractCover()}
              className="gap-1.5 font-mono text-[11px] border-2 border-border"
              title="Extract cover from EPUB"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Extract
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleDownload()}
            className={`gap-1.5 font-mono text-[11px] border-2 border-border ${!hasCover ? "col-span-2" : ""}`}
            title="Download translated EPUB"
          >
            <Download className="h-3.5 w-3.5" />
            EPUB
          </Button>
        </div>
      </div>
    </article>
  );
}
