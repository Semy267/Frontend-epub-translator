"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft, BookMarked, Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { glossaryService, useGetGlossary } from "@/services/glossaryService";
import { GlossaryTable } from "@/components/module/glossary/glossary-table";
import { GlossaryImportDialog } from "@/components/module/glossary/glossary-import-dialog";
import { AIExtractDialog } from "@/components/module/glossary/ai-extract-dialog";
import { DemoBanner } from "@/components/shared/demo-banner";

export default function GlossaryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);

  const { entries, isLoading, refetch } = useGetGlossary(resolvedParams.id);

  return (
    <div className="pt-16 min-h-screen">
      <DemoBanner />
      <div className="container max-w-5xl py-8 space-y-6">
        <div>
          <Link
            href={`/projects/${resolvedParams.id}`}
            className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground hover:underline mb-3 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Project
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-foreground text-background border-2 border-border shadow-hard flex items-center justify-center shrink-0">
                <BookMarked className="h-5 w-5 text-background" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-foreground font-[family-name:var(--font-space-grotesk)]">
                  Glossary & Terminology
                </h1>
                <p className="font-mono text-xs text-muted-foreground">
                  Define character names and fantasy terms to ensure consistent
                  translation across all chapters.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 font-mono">
              <AIExtractDialog
                projectId={resolvedParams.id}
                onGlossaryUpdated={refetch}
              />
              <GlossaryImportDialog
                projectId={resolvedParams.id}
                onSuccess={refetch}
              />
              <a
                href={glossaryService.getExportUrl(resolvedParams.id, "csv")}
                download
              >
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 text-xs font-bold uppercase border-2 border-border shadow-hard"
                >
                  <Download className="h-3.5 w-3.5" /> Export CSV
                </Button>
              </a>
              <a
                href={glossaryService.getExportUrl(resolvedParams.id, "tbx")}
                download
              >
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 text-xs font-bold uppercase border-2 border-border shadow-hard"
                >
                  <Download className="h-3.5 w-3.5" /> Export TBX
                </Button>
              </a>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="py-20 flex justify-center font-mono text-xs uppercase tracking-widest text-muted-foreground">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="border-2 border-border bg-card p-6 shadow-hard">
            <GlossaryTable
              projectId={resolvedParams.id}
              entries={entries || []}
              onRefresh={refetch}
            />
          </div>
        )}
      </div>
    </div>
  );
}
