"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  BookOpen,
  Loader2,
  Search,
  CheckCircle2,
  Clock,
  Sparkles,
  FileText,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProjectCard } from "@/components/module/project/project-card";
import { useGetProjects } from "@/services/projectService";
import { DemoBanner } from "@/components/shared/demo-banner";

type FilterStatus = "ALL" | "COMPLETED" | "TRANSLATING" | "DRAFT";

export default function ProjectsPage() {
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
    <div className="pt-16">
      <DemoBanner />
      <div className="container py-6 space-y-7">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
                Translation Projects
              </h1>
              <span className="inline-flex items-center rounded-full bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-xs font-semibold text-primary">
                {stats.total} Books
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Manage, translate, and recompile your EPUB books with human-grade
              AI.
            </p>
          </div>
          <Link href="/projects/new">
            <Button className="gap-2 shadow-sm">
              <Plus className="h-4 w-4" /> New Translation
            </Button>
          </Link>
        </div>

        {/* Stats Summary Cards (Glassmorphism) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <div className="rounded-2xl border border-border/70 bg-card/60 backdrop-blur-md p-4 space-y-1 shadow-xs transition-all hover:bg-card/80">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Total Projects</span>
              <BookOpen className="h-4 w-4 text-primary" />
            </div>
            <p className="text-2xl font-bold text-foreground">{stats.total}</p>
          </div>

          <div className="rounded-2xl border border-border/70 bg-card/60 backdrop-blur-md p-4 space-y-1 shadow-xs transition-all hover:bg-card/80">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Completed</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </div>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {stats.completed}
            </p>
          </div>

          <div className="rounded-2xl border border-border/70 bg-card/60 backdrop-blur-md p-4 space-y-1 shadow-xs transition-all hover:bg-card/80">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>In Progress</span>
              <Clock className="h-4 w-4 text-blue-500 animate-pulse" />
            </div>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {stats.active}
            </p>
          </div>

          <div className="rounded-2xl border border-border/70 bg-card/60 backdrop-blur-md p-4 space-y-1 shadow-xs transition-all hover:bg-card/80">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Ready / Draft</span>
              <Sparkles className="h-4 w-4 text-amber-500" />
            </div>
            <p className="text-2xl font-bold text-foreground">
              {stats.readyOrDraft}
            </p>
          </div>
        </div>

        {/* Filter & Search Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-2 rounded-2xl border border-border/60 bg-card/40 backdrop-blur-md">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search book title, filename..."
              className="pl-9 pr-8 h-9 text-xs bg-background/50 border-border/70"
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
          <div className="flex items-center gap-1 overflow-x-auto p-1 bg-secondary/50 rounded-xl">
            {(
              [
                { id: "ALL", label: "All" },
                { id: "COMPLETED", label: "Completed" },
                { id: "TRANSLATING", label: "Translating" },
                { id: "DRAFT", label: "Draft" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilterStatus(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  filterStatus === tab.id
                    ? "bg-card text-foreground shadow-xs font-semibold"
                    : "text-muted-foreground hover:text-foreground"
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
            <p className="text-xs text-muted-foreground">Loading projects...</p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-8 text-center text-destructive">
            Failed to load projects. Make sure backend service is running.
          </div>
        ) : !projects || projects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border/80 bg-card/40 backdrop-blur-md p-14 text-center flex flex-col items-center justify-center gap-3">
            <div className="h-14 w-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-xs">
              <BookOpen className="h-7 w-7" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">
              No projects yet
            </h3>
            <p className="text-sm text-muted-foreground max-w-md">
              Create your first translation workspace and upload an EPUB file to
              start translating into Indonesian with full format preservation.
            </p>
            <Link href="/projects/new" className="mt-2">
              <Button className="gap-2">
                <Plus className="h-4 w-4" /> Start New Translation
              </Button>
            </Link>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="rounded-2xl border border-border/70 bg-card/40 backdrop-blur-md p-12 text-center flex flex-col items-center justify-center gap-2">
            <SlidersHorizontal className="h-6 w-6 text-muted-foreground mb-1" />
            <p className="text-sm font-medium text-foreground">
              No projects matching your search criteria
            </p>
            <p className="text-xs text-muted-foreground">
              Try adjusting your search query or status filter.
            </p>
            <Button
              variant="ghost"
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
