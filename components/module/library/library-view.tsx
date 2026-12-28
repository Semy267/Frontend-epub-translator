"use client";

import { LibraryBookCard } from "./library-book-card";
import { useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, Loader2, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DemoBanner } from "@/components/shared/demo-banner";
import { useGetProjects } from "@/services/projectService";

type CoverFilter = "ALL" | "WITH_COVER" | "NO_COVER";

export default function LibraryView() {
  const { projects, isLoading, error } = useGetProjects();

  const [searchQuery, setSearchQuery] = useState("");
  const [coverFilter, setCoverFilter] = useState<CoverFilter>("ALL");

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
  return (
    <div className="pt-16 min-h-screen">
      <DemoBanner />
      <div className="container py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-3">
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

          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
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
                aria-pressed={coverFilter === key}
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
            {filteredBooks.map((book) => (
              <LibraryBookCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
