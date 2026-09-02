"use client";

import Link from "next/link";
import { Book, ChevronRight, FileText, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProjectCardProps {
  project: IProject;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return (
          <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-500 border border-emerald-500/20">
            Completed
          </span>
        );
      case "TRANSLATING":
        return (
          <span className="inline-flex items-center rounded-full bg-blue-500/10 px-2.5 py-0.5 text-xs font-medium text-blue-500 border border-blue-500/20">
            Translating
          </span>
        );
      case "QUEUED":
        return (
          <span className="inline-flex items-center rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-500 border border-amber-500/20">
            Queued
          </span>
        );
      case "FAILED":
        return (
          <span className="inline-flex items-center rounded-full bg-rose-500/10 px-2.5 py-0.5 text-xs font-medium text-rose-500 border border-rose-500/20">
            Failed
          </span>
        );
      case "READY":
        return (
          <span className="inline-flex items-center rounded-full bg-slate-500/10 px-2.5 py-0.5 text-xs font-medium text-slate-400 border border-slate-500/20">
            Ready to Translate
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center rounded-full bg-slate-500/10 px-2.5 py-0.5 text-xs font-medium text-slate-400 border border-slate-500/20">
            Draft (Needs Upload)
          </span>
        );
    }
  };

  return (
    <div className="group rounded-xl border border-border bg-card p-5 shadow-xs transition-all hover:border-primary/50 hover:shadow-md flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <Book className="h-5 w-5 text-primary shrink-0" />
            <h3 className="font-semibold text-lg text-foreground line-clamp-1 group-hover:text-primary transition-colors">
              {project.name}
            </h3>
          </div>
          {getStatusBadge(project.status)}
        </div>

        {project.description && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
            {project.description}
          </p>
        )}

        <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground mb-4">
          <div className="flex items-center gap-1.5">
            <Globe className="h-3.5 w-3.5" />
            <span>
              {project.source_language} → {project.target_language}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5" />
            <span className="truncate">
              {project.original_filename || "No file uploaded"}
            </span>
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-border/50 flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          Created {new Date(project.created_at).toLocaleDateString()}
        </span>
        <Link href={`/projects/${project.id}`}>
          <Button size="sm" variant="ghost" className="gap-1 text-xs">
            Open <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
