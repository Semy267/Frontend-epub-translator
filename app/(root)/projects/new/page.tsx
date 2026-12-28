import Link from "next/link";
import { ArrowLeft, BookPlus } from "lucide-react";
import NewProjectForm from "@/components/module/project/new-project-form";
import { DemoBanner } from "@/components/shared/demo-banner";

export default function NewProjectPage() {
  return (
    <div className="pt-16 min-h-screen">
      <DemoBanner />
      <div className="container max-w-2xl py-8 space-y-6">
        <div>
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground hover:underline mb-3 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Projects
          </Link>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-foreground text-background border-2 border-border shadow-hard flex items-center justify-center shrink-0">
              <BookPlus className="h-5 w-5 text-background" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-foreground font-[family-name:var(--font-space-grotesk)]">
              Create Translation Project
            </h1>
          </div>
        </div>

        <NewProjectForm />
      </div>
    </div>
  );
}
