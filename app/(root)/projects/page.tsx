"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Plus, BookOpen, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProjectCard } from "@/components/module/project/project-card";
import { useGetProjects } from "@/services/projectService";

export default function ProjectsPage() {
  const { projects, isLoading, error } = useGetProjects();

  return (
    <div className="container py-8 pt-20 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">
            Translation Projects
          </h1>
          <p className="text-sm text-muted-foreground">
            Upload, manage, and translate your EPUB books with AI.
          </p>
        </div>
        <Link href="/projects/new">
          <Button className="gap-2 shadow-xs">
            <Plus className="h-4 w-4" /> New Translation
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center text-destructive">
          Failed to load projects. Make sure backend service is running.
        </div>
      ) : !projects || projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center flex flex-col items-center justify-center gap-3">
          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <BookOpen className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">
            No projects yet
          </h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            Create your first project and upload an EPUB file to start
            translating into Indonesian.
          </p>
          <Link href="/projects/new" className="mt-2">
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> Start New Translation
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
