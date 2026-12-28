"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  BookOpen,
  Loader2,
  Search,
  SlidersHorizontal,
  X,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProjectCard } from "@/components/module/project/project-card";
import { useGetProjects } from "@/services/projectService";
import { DemoBanner } from "@/components/shared/demo-banner";

type FilterStatus = "ALL" | "COMPLETED" | "TRANSLATING" | "DRAFT";

export default function ProjectsView() {
  const { projects, isLoading, error } = useGetProjects();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("ALL");

  const stats = useMemo(() => {
    const total = projects?.length || 0;
    const completed =
      projects?.filter((p) => p.status === "COMPLETED").length || 0;
    const active =
      projects?.filter(
        (p) => p.status === "TRANSLATING" || p.status === "QUEUED",
      ).length || 0;
    const readyOrDraft = total - completed - active;
    return { total, completed, active, readyOrDraft };
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (!projects) return [];
    return projects.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.original_filename &&
          p.original_filename
            .toLowerCase()
            .includes(searchQuery.toLowerCase())) ||
        (p.description &&
          p.description.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchesSearch) return false;

      if (filterStatus === "ALL") return true;
      if (filterStatus === "COMPLETED") return p.status === "COMPLETED";
      if (filterStatus === "TRANSLATING")
        return p.status === "TRANSLATING" || p.status === "QUEUED";
      if (filterStatus === "DRAFT")
        return p.status === "DRAFT" || p.status === "READY";
      return true;
    });
  }, [projects, searchQuery, filterStatus]);

  return (
    <div className="pt-16 min-h-screen">
      <DemoBanner />
      <div className="container py-8 space-y-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-3">
              <h1 className="text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-foreground font-[family-name:var(--font-space-grotesk)] leading-none">
                Translation
                <br />
                Projects
              </h1>
              <span className="self-start px-2.5 py-1 text-xs font-mono font-bold uppercase bg-secondary text-foreground border-2 border-border shadow-hard">
                [{stats.total} BOOKS]
              </span>
            </div>
            <p className="text-sm text-muted-foreground max-w-lg">
              Manage, translate, and recompile your EPUB books with human-grade
              AI and full format preservation.
            </p>
          </div>
          <Button asChild size="lg" className="gap-2 shadow-hard shrink-0">
            <Link href="/projects/new">
              <Plus className="h-4 w-4" /> New Translation{" "}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {/* Stats Strip (Flat 4 cols, separated by border-right) */}
        <div className="grid grid-cols-2 md:grid-cols-4 border-y-2 border-border divide-y-2 md:divide-y-0 md:divide-x-2 divide-border py-2 bg-card/40">
          <div className="p-4 sm:p-5 flex flex-col justify-between">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground">
              ■ Total Projects
            </span>
            <p className="font-mono text-3xl sm:text-4xl font-extrabold text-foreground mt-2">
              {stats.total}
            </p>
          </div>

          <div className="p-4 sm:p-5 flex flex-col justify-between">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-accent-foreground dark:text-accent">
              ■ Completed
            </span>
            <p className="font-mono text-3xl sm:text-4xl font-extrabold text-foreground mt-2">
              {stats.completed}
            </p>
          </div>

          <div className="p-4 sm:p-5 flex flex-col justify-between">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-primary">
              ◆ In Progress
            </span>
            <p className="font-mono text-3xl sm:text-4xl font-extrabold text-primary mt-2">
              {stats.active}
            </p>
          </div>

          <div className="p-4 sm:p-5 flex flex-col justify-between">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground">
              ○ Ready / Draft
            </span>
            <p className="font-mono text-3xl sm:text-4xl font-extrabold text-foreground mt-2">
              {stats.readyOrDraft}
            </p>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="SEARCH BOOK TITLE, FILENAME..."
              className="pl-9 pr-8 h-10 text-xs font-mono uppercase bg-background border-2 border-border shadow-hard rounded-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Status Filter Tabs */}
          <div className="grid grid-cols-2 gap-px border-2 border-border bg-border shadow-hard sm:inline-flex">
            {(
              [
                { id: "ALL", label: "ALL" },
                { id: "COMPLETED", label: "COMPLETED" },
                { id: "TRANSLATING", label: "TRANSLATING" },
                { id: "DRAFT", label: "DRAFT" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                aria-pressed={filterStatus === tab.id}
                onClick={() => setFilterStatus(tab.id)}
                className={`min-h-11 px-2 py-2 text-xs font-mono font-bold uppercase transition-colors sm:px-4 ${
                  filterStatus === tab.id
                    ? "bg-foreground text-background"
                    : "bg-background text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Projects Content Grid */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
              Loading Projects...
            </p>
          </div>
        ) : error ? (
          <div className="border-2 border-destructive bg-destructive/10 p-6 text-center text-destructive font-mono text-xs font-bold uppercase shadow-hard">
            Failed to load projects. Make sure backend service is running.
          </div>
        ) : !projects || projects.length === 0 ? (
          <div className="border-2 border-dashed border-border p-14 text-center flex flex-col items-center justify-center gap-4 bg-card/40">
            <div className="h-14 w-14 bg-foreground text-background border-2 border-border shadow-hard flex items-center justify-center">
              <BookOpen className="h-7 w-7" />
            </div>
            <h3 className="text-xl font-bold uppercase tracking-tight text-foreground font-[family-name:var(--font-space-grotesk)]">
              No Projects Found
            </h3>
            <p className="text-sm text-muted-foreground max-w-md">
              Create your first translation workspace and upload an EPUB file to
              start translating with complete XML structure preservation.
            </p>
            <Button asChild size="lg" className="mt-2 gap-2 shadow-hard">
              <Link href="/projects/new">
                <Plus className="h-4 w-4" /> Start New Translation
              </Link>
            </Button>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="border-2 border-border bg-card p-12 text-center flex flex-col items-center justify-center gap-3 shadow-hard">
            <SlidersHorizontal className="h-6 w-6 text-muted-foreground mb-1" />
            <p className="font-bold text-sm uppercase text-foreground">
              No projects match query
            </p>
            <p className="font-mono text-xs text-muted-foreground">
              Try adjusting your search keywords or active status filter.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery("");
                setFilterStatus("ALL");
              }}
              className="mt-2 text-xs"
            >
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
