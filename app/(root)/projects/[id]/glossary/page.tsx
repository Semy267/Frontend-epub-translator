"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ArrowLeft, BookMarked, Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { glossaryService, useGetGlossary } from "@/services/glossaryService";
import { GlossaryTable } from "@/components/module/glossary/glossary-table";
import { GlossaryImportDialog } from "@/components/module/glossary/glossary-import-dialog";
import { AIExtractDialog } from "@/components/module/glossary/ai-extract-dialog";

export default function GlossaryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);

  const { entries, isLoading, refetch } = useGetGlossary(resolvedParams.id);

  return (
    <div className="container max-w-4xl py-8 pt-20 space-y-6">
      <div>
        <Link
          href={`/projects/${resolvedParams.id}`}
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-3 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to project
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <BookMarked className="h-6 w-6 text-primary" />
            <div>
              <h1 className="text-2xl font-bold text-foreground tracking-tight">
                Glossary & Terminology
              </h1>
              <p className="text-xs text-muted-foreground">
                Define character names and fantasy terms to ensure consistent
                translation across all chapters.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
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
              <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                <Download className="h-3.5 w-3.5" /> Export CSV
              </Button>
            </a>
            <a
              href={glossaryService.getExportUrl(resolvedParams.id, "tbx")}
              download
            >
              <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                <Download className="h-3.5 w-3.5" /> Export TBX
              </Button>
            </a>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="py-20 flex justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card p-6">
          <GlossaryTable
            projectId={resolvedParams.id}
            entries={entries || []}
            onRefresh={refetch}
          />
        </div>
      )}
    </div>
  );
}
