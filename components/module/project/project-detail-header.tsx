"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Book,
  BookOpen,
  Settings,
  List,
  CheckCircle2,
  Clock,
  ArrowRight,
  ImageIcon,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { TMDialog } from "@/components/module/project/tm-dialog";

export function ProjectDetailHeader({
  project,
  activeJob,
  isJobActive,
  canRead,
}: {
  project: IProject;
  activeJob: ITranslationJob | null;
  isJobActive: boolean;
  canRead: boolean;
}) {
  return (
    <div className="space-y-4">
      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground hover:underline transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Projects
      </Link>

      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="h-14 w-14 bg-foreground text-background border-2 border-border shadow-hard flex items-center justify-center shrink-0">
            <Book className="h-7 w-7 text-background" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-foreground font-[family-name:var(--font-space-grotesk)]">
                {project.name}
              </h1>
              {isJobActive ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-bold uppercase bg-primary text-primary-foreground border-2 border-border shadow-hard">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full bg-white opacity-75" />
                    <span className="relative inline-flex h-2 w-2 bg-white" />
                  </span>
                  {activeJob?.status === "QUEUED" ? "Queued" : "Translating"}
                </span>
              ) : project.status === "COMPLETED" ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-bold uppercase bg-accent text-accent-foreground border-2 border-border shadow-hard">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                </span>
              ) : project.status === "FAILED" ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-bold uppercase bg-destructive text-destructive-foreground border-2 border-border shadow-hard">
                  <AlertTriangle className="h-3.5 w-3.5" /> Failed
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-bold uppercase bg-secondary text-foreground border-2 border-border shadow-hard">
                  <Clock className="h-3.5 w-3.5" /> {project.status}
                </span>
              )}
            </div>
            <p className="font-mono text-xs text-muted-foreground">
              {project.original_filename || "Draft — No EPUB uploaded yet"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {project.source_file_path &&
            (canRead ? (
              <Button
                asChild
                size="sm"
                className="gap-1.5 text-xs font-mono font-bold uppercase border-2 border-border shadow-hard"
              >
                <Link href={`/projects/${project.id}/read`}>
                  <BookOpen className="h-3.5 w-3.5" /> Read Novel{" "}
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </Button>
            ) : (
              <Button
                size="sm"
                disabled
                title="Translate at least 1 chapter before reading"
                className="gap-1.5 text-xs font-mono font-bold uppercase border-2 border-border opacity-60 cursor-not-allowed"
              >
                <BookOpen className="h-3.5 w-3.5" /> Read Novel (Not Ready)
              </Button>
            ))}
          <Button
            asChild
            size="sm"
            variant="outline"
            className="gap-1.5 text-xs font-mono font-bold uppercase border-2 border-border shadow-hard"
          >
            <Link href={`/projects/${project.id}/settings`}>
              <Settings className="h-3.5 w-3.5 text-primary" /> Settings
            </Link>
          </Button>
        </div>
      </div>

      {/* Secondary Tools Bar */}
      {project.source_file_path && (
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/60">
          <span className="font-mono text-[11px] font-bold uppercase text-muted-foreground mr-1">
            Tools:
          </span>
          <Button
            asChild
            size="sm"
            variant="outline"
            className="gap-1.5 text-xs font-mono font-bold uppercase border-2 border-border"
          >
            <Link href={`/projects/${project.id}/glossary`}>
              <List className="h-3.5 w-3.5 text-primary" /> Glossary
            </Link>
          </Button>
          <TMDialog projectId={project.id} />
          <Button
            asChild
            size="sm"
            variant="outline"
            className="gap-1.5 text-xs font-mono font-bold uppercase border-2 border-border"
          >
            <Link href={`/projects/${project.id}/read?drawer=images`}>
              <ImageIcon className="h-3.5 w-3.5 text-primary" /> Illustrations
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
