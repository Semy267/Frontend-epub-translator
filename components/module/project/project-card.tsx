"use client";

import Link from "next/link";
import { Book, ChevronRight, Download, Globe, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDownloadProjectEpub } from "@/services/downloadService";
import { toast } from "sonner";

interface ProjectCardProps {
  project: IProject;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const { downloadProjectEpub } = useDownloadProjectEpub();
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-mono font-bold uppercase bg-accent text-accent-foreground border-2 border-border">
            <span className="h-2 w-2 bg-accent-foreground" />
            Completed
          </span>
        );
      case "TRANSLATING":
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-mono font-bold uppercase bg-primary text-primary-foreground border-2 border-border">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full bg-white opacity-75" />
              <span className="relative inline-flex h-2 w-2 bg-white" />
            </span>
            Translating
          </span>
        );
      case "QUEUED":
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-mono font-bold uppercase bg-accent-yellow text-foreground border-2 border-border">
            <span className="h-2 w-2 bg-foreground" />
            Queued
          </span>
        );
      case "FAILED":
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-mono font-bold uppercase bg-destructive text-destructive-foreground border-2 border-border">
            <span className="h-2 w-2 bg-white" />
            Failed
          </span>
        );
      case "READY":
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-mono font-bold uppercase bg-secondary text-secondary-foreground border-2 border-border">
            <span className="h-2 w-2 bg-primary" />
            Ready
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 text-xs font-mono font-bold uppercase bg-secondary text-muted-foreground border-2 border-border">
            Draft
          </span>
        );
    }
  };

  const handleDownload = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await downloadProjectEpub(project.id, project.original_filename);
    } catch {
      toast.error("Failed to download translated EPUB");
    }
  };

  return (
    <div className="group bg-card border-2 border-border shadow-hard transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-hard-lg flex flex-col justify-between">
      {/* Top section: Title and Badge */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 bg-foreground text-background border-2 border-border flex items-center justify-center shrink-0">
              <Book className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-base uppercase text-foreground truncate group-hover:text-primary transition-colors font-[family-name:var(--font-space-grotesk)]">
                {project.name}
              </h3>
              <p className="font-mono text-xs text-muted-foreground truncate">
                {project.original_filename || "Draft — No EPUB uploaded"}
              </p>
            </div>
          </div>
          {getStatusBadge(project.status)}
        </div>

        {project.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 mt-2 leading-relaxed">
            {project.description}
          </p>
        )}
      </div>

      {/* Middle section: Metadata */}
      <div className="border-t-2 border-border grid grid-cols-2 divide-x-2 divide-border bg-secondary/30">
        <div className="flex items-center gap-1.5 px-3 py-2 text-xs font-mono text-foreground font-semibold">
          <Globe className="h-3.5 w-3.5 text-primary shrink-0" />
          <span className="truncate">
            {project.source_language} → {project.target_language}
          </span>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-2 text-xs font-mono text-muted-foreground">
          <FileText className="h-3.5 w-3.5 text-foreground shrink-0" />
          <span className="truncate uppercase">{project.submit_kind} MODE</span>
        </div>
      </div>

      {/* Bottom section: Date & CTAs */}
      <div className="border-t-2 border-border p-3 flex flex-wrap items-center justify-between gap-2 bg-card">
        <span className="font-mono text-[11px] text-muted-foreground">
          {new Date(project.created_at).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            timeZone: "UTC",
          })}
        </span>
        <div className="flex items-center gap-2">
          {project.status === "COMPLETED" && (
            <Button
              size="sm"
              variant="lime"
              onClick={handleDownload}
              className="h-8 px-2.5 text-xs gap-1"
            >
              <Download className="h-3.5 w-3.5" /> EPUB
            </Button>
          )}
          <Button
            asChild
            size="sm"
            variant="outline"
            className="h-8 px-3 text-xs gap-1"
          >
            <Link href={`/projects/${project.id}`}>
              Detail <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
