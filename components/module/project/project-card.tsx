"use client";

import Link from "next/link";
import { Book, ChevronRight, Download, FileText, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { projectService } from "@/services/projectService";

interface ProjectCardProps {
  project: IProject;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 backdrop-blur-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Completed
          </span>
        );
      case "TRANSLATING":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-600 dark:text-blue-400 border border-blue-500/20 backdrop-blur-xs">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-blue-500" />
            </span>
            Translating
          </span>
        );
      case "QUEUED":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-600 dark:text-amber-400 border border-amber-500/20 backdrop-blur-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            Queued
          </span>
        );
      case "FAILED":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive/10 px-2.5 py-1 text-xs font-medium text-destructive border border-destructive/20 backdrop-blur-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-destructive" />
            Failed
          </span>
        );
      case "READY":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary/80 px-2.5 py-1 text-xs font-medium text-secondary-foreground border border-border backdrop-blur-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            Ready
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center rounded-full bg-secondary/60 px-2.5 py-1 text-xs font-medium text-muted-foreground border border-border/60">
            Draft
          </span>
        );
    }
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const url = projectService.getDownloadUrl(project.id);
    window.open(url, "_blank");
  };

  return (
    <div className="group rounded-2xl border border-border/70 bg-card/60 backdrop-blur-md p-5 shadow-xs transition-all duration-300 hover:border-primary/50 hover:bg-card/85 hover:shadow-lg flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-3 mb-3.5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0 transition-transform duration-300 group-hover:scale-105">
              <Book className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-base text-foreground truncate group-hover:text-primary transition-colors">
                {project.name}
              </h3>
              <p className="text-xs text-muted-foreground truncate">
                {project.original_filename || "Draft — No EPUB uploaded"}
              </p>
            </div>
          </div>
          {getStatusBadge(project.status)}
        </div>

        {project.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 mb-4 leading-relaxed">
            {project.description}
          </p>
        )}

        <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground mb-4 pt-1">
          <div className="flex items-center gap-1.5 bg-secondary/40 border border-border/50 rounded-lg px-2.5 py-1.5">
            <Globe className="h-3.5 w-3.5 text-primary shrink-0" />
            <span className="truncate font-medium text-foreground">
              {project.source_language} → {project.target_language}
            </span>
          </div>
          <div className="flex items-center gap-1.5 bg-secondary/40 border border-border/50 rounded-lg px-2.5 py-1.5">
            <FileText className="h-3.5 w-3.5 text-primary shrink-0" />
            <span className="truncate">{project.submit_kind} Mode</span>
          </div>
        </div>
      </div>

      <div className="pt-3.5 border-t border-border/50 flex items-center justify-between gap-2">
        <span className="text-[11px] text-muted-foreground">
          {new Date(project.created_at).toLocaleDateString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </span>
        <div className="flex items-center gap-1.5">
          {project.status === "COMPLETED" && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleDownload}
              className="h-8 px-2.5 text-xs text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 border-emerald-500/30 gap-1.5"
            >
              <Download className="h-3.5 w-3.5" /> EPUB
            </Button>
          )}
          <Link href={`/projects/${project.id}`}>
            <Button
              size="sm"
              variant="ghost"
              className="h-8 px-3 text-xs gap-1 group-hover:bg-primary/10 group-hover:text-primary transition-colors"
            >
              Detail <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
