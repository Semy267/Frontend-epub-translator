"use client";

import { BookOpen, FileText, Globe } from "lucide-react";
import { ProgressBar } from "@/components/module/project/progress-bar";
import { JobControls } from "@/components/module/project/job-controls";
import { ErrorBanner } from "@/components/module/project/error-banner";
import { TokenAnalytics } from "@/components/module/project/token-analytics";
import { ChapterList } from "@/components/module/project/chapter-list";

export function ProjectDetailWorkspace({
  project,
  activeJob,
  isJobActive,
  chapters,
  completedChaptersCount,
  onJobUpdate,
  onChaptersUpdate,
}: {
  project: IProject;
  activeJob: ITranslationJob | null;
  isJobActive: boolean;
  chapters: IChapter[];
  completedChaptersCount: number;
  onJobUpdate: () => void;
  onChaptersUpdate: () => void;
}) {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-3 border-2 border-border divide-y-2 sm:divide-y-0 sm:divide-x-2 divide-border bg-card shadow-hard">
        <div className="p-4 sm:p-5 flex flex-col justify-between">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Language Pair
          </span>
          <p className="font-[family-name:var(--font-space-grotesk)] font-bold text-xl uppercase text-foreground mt-2 flex items-center gap-2">
            <Globe className="h-4 w-4 text-primary shrink-0" />
            {project.source_language}{" "}
            <span className="text-primary font-normal">→</span>{" "}
            {project.target_language}
          </p>
        </div>

        <div className="p-4 sm:p-5 flex flex-col justify-between">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Chapter Progress
          </span>
          <p className="font-[family-name:var(--font-space-grotesk)] font-bold text-xl uppercase text-foreground mt-2 flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-primary shrink-0" />
            {completedChaptersCount}{" "}
            <span className="font-mono text-xs text-muted-foreground font-normal">
              / {chapters?.length || 0} chapters
            </span>
          </p>
        </div>

        <div className="p-4 sm:p-5 flex flex-col justify-between">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Submit Mode
          </span>
          <p className="font-[family-name:var(--font-space-grotesk)] font-bold text-xl uppercase text-foreground mt-2 flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary shrink-0" />
            {project.submit_kind}{" "}
            <span className="font-mono text-[11px] text-muted-foreground font-normal">
              (In-place XML)
            </span>
          </p>
        </div>
      </div>

      {/* Translation Controls & Real-time Progress Container */}
      <div className="border-2 border-border bg-card p-6 space-y-5 shadow-hard">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-lg uppercase tracking-tight text-foreground font-[family-name:var(--font-space-grotesk)]">
              Translation Controls
            </h3>
            <p className="font-mono text-xs text-muted-foreground">
              Start, cancel, retry, or download the translated publication.
            </p>
          </div>

          <JobControls
            project={project}
            activeJob={activeJob}
            onJobUpdate={onJobUpdate}
          />
        </div>

        {isJobActive && <ProgressBar job={activeJob} />}

        <ErrorBanner
          job={activeJob}
          projectId={project.id}
          onJobUpdate={onJobUpdate}
        />
      </div>

      {/* Token Analytics */}
      <TokenAnalytics projectId={project.id} />

      {/* Chapter List */}
      <ChapterList
        projectId={project.id}
        chapters={chapters || []}
        onRefresh={onChaptersUpdate}
      />
    </>
  );
}
