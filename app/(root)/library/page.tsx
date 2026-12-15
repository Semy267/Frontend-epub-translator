"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Download,
  ImagePlus,
  Loader2,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DemoBanner } from "@/components/shared/demo-banner";
import { BookCover } from "@/components/module/library/book-cover";
import {
  downloadProjectEpub,
  useExtractProjectCover,
  useGetProjects,
  useUploadProjectCover,
} from "@/services/projectService";

type CoverFilter = "ALL" | "WITH_COVER" | "NO_COVER";

export default function LibraryPage() {
  const { projects, isLoading, error } = useGetProjects();
  const { uploadCover } = useUploadProjectCover();
  const { extractCover } = useExtractProjectCover();

  const [searchQuery, setSearchQuery] = useState("");
  const [coverFilter, setCoverFilter] = useState<CoverFilter>("ALL");
  const [busyProjectId, setBusyProjectId] = useState<string | null>(null);
  const [refreshMap, setRefreshMap] = useState<Record<string, number>>({});
  const fileInputsRef = useRef<Record<string, HTMLInputElement | null>>({});

  const completedBooks = useMemo(() => {
    if (!projects) return [];
    return projects.filter((p) => p.status === "COMPLETED");
  }, [projects]);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return completedBooks.filter((p) => {
      const hasCover = Boolean(p.has_cover || p.cover_image_path);
      if (coverFilter === "WITH_COVER" && !hasCover) return false;
      if (coverFilter === "NO_COVER" && hasCover) return false;

      if (!q) return true;
      const title = (p.epub_metadata?.title || p.name || "").toLowerCase();
      const author = (p.epub_metadata?.author || "").toLowerCase();
      const file = (p.original_filename || "").toLowerCase();
      return title.includes(q) || author.includes(q) || file.includes(q);
    });
  }, [completedBooks, searchQuery, coverFilter]);

  const bumpRefresh = (projectId: string) => {
    setRefreshMap((prev) => ({
      ...prev,
      [projectId]: (prev[projectId] || 0) + 1,
    }));
  };

  const handleUploadCover = async (
    projectId: string,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setBusyProjectId(projectId);
    try {
      await uploadCover({ id: projectId, file });
      bumpRefresh(projectId);
    } catch {
      // Handled globally
    } finally {
      setBusyProjectId(null);
    }
  };

  const handleExtractCover = async (projectId: string) => {
    setBusyProjectId(projectId);
    try {
      await extractCover(projectId);
      bumpRefresh(projectId);
    } catch {
      // Handled globally
    } finally {
      setBusyProjectId(null);
    }
  };

  const handleDownload = async (project: IProject) => {
    try {
      await downloadProjectEpub(project.id, project.original_filename);
    } catch {
      toast.error("Failed to download translated EPUB");
    }
  };

  return (
    <div className="pt-16 min-h-screen">
      <DemoBanner />
      <div className="container py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-foreground font-[family-name:var(--font-space-grotesk)] leading-none">
                Translated
                <br />
                Library
              </h1>
              <span className="self-start px-2.5 py-1 text-xs font-mono font-bold uppercase bg-secondary text-foreground border-2 border-border shadow-hard">
                [{completedBooks.length} READY]
              </span>
            </div>
            <p className="text-sm text-muted-foreground max-w-lg">
              Your finished EPUB translations ready to read. Covers are
              extracted automatically from EPUB files or can be uploaded
              manually.
            </p>
          </div>

          <Button asChild variant="outline" className="border-2 border-border">
            <Link href="/projects">All Projects</Link>
          </Button>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between border-2 border-border bg-card p-4 shadow-hard">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, author, or filename..."
              className="pl-9 pr-8 h-9 text-xs font-mono border-2 border-border rounded-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 font-mono text-xs">
            {(
              [
                ["ALL", "All Books"],
                ["WITH_COVER", "With Cover"],
                ["NO_COVER", "No Cover"],
              ] as const
            ).map(([key, label]) => (
              <Button
                key={key}
                type="button"
                size="sm"
                variant={coverFilter === key ? "default" : "outline"}
                onClick={() => setCoverFilter(key)}
                className="text-xs font-bold uppercase border-2 border-border"
              >
                {label}
              </Button>
            ))}
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="py-24 flex justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : error ? (
          <div className="border-2 border-border bg-card p-8 text-center font-mono text-sm text-destructive">
            Failed to load library books.
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="border-2 border-border bg-card p-12 text-center space-y-4 shadow-hard">
            <BookOpen className="h-10 w-10 mx-auto text-muted-foreground" />
            <div className="space-y-1">
              <h2 className="text-lg font-bold">
                {completedBooks.length === 0
                  ? "No completed translations yet"
                  : "No books match your filter"}
              </h2>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                {completedBooks.length === 0
                  ? "Finish translating an EPUB in Projects and it will appear here on your bookshelf."
                  : "Try clearing your search or switching the cover filter."}
              </p>
            </div>
            {completedBooks.length === 0 && (
              <Button asChild>
                <Link href="/projects">Go to Projects</Link>
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredBooks.map((book) => {
              const title = book.epub_metadata?.title || book.name;
              const author = book.epub_metadata?.author;
              const isBusy = busyProjectId === book.id;
              const hasCover = Boolean(book.has_cover || book.cover_image_path);

              return (
                <article
                  key={book.id}
                  className="group border-2 border-border bg-card shadow-hard flex flex-col justify-between p-4 gap-4"
                >
                  <div className="space-y-3">
                    <Link href={`/projects/${book.id}/read`} className="block">
                      <BookCover
                        project={book}
                        refreshKey={refreshMap[book.id] || 0}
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
                        <p className="text-xs text-muted-foreground truncate">
                          {author}
                        </p>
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
                        ref={(el) => {
                          fileInputsRef.current[book.id] = el;
                        }}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => handleUploadCover(book.id, e)}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isBusy}
                        onClick={() => fileInputsRef.current[book.id]?.click()}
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

                      {!hasCover ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => handleExtractCover(book.id)}
                          className="gap-1.5 font-mono text-[11px] border-2 border-border"
                          title="Extract cover from EPUB"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          Extract
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleDownload(book)}
                          className="gap-1.5 font-mono text-[11px] border-2 border-border"
                          title="Download translated EPUB"
                        >
                          <Download className="h-3.5 w-3.5" />
                          EPUB
                        </Button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
