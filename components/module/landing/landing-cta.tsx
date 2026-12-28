import Link from "next/link";
import { ArrowRight, BookMarked, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NeoReveal } from "./NeoMotion";

export function LandingCta() {
  return (
    <section className="container py-16 pb-28">
      <NeoReveal direction="up" delay={0.1}>
        <div className="border-[3px] border-border shadow-hard-xl p-8 sm:p-14 bg-card relative overflow-hidden">
          {/* Background Monospace Watermark */}
          <span
            className="absolute bottom-2 right-4 font-[family-name:var(--font-geist-mono)] font-extrabold text-foreground select-none pointer-events-none"
            style={{ fontSize: "clamp(36px, 8vw, 80px)", opacity: 0.05 }}
          >
            EPUB.TRANSLATE
          </span>

          <div className="relative space-y-6 max-w-2xl">
            <div className="inline-flex items-center gap-2 border-2 border-border bg-accent-yellow px-3 py-1 text-xs font-bold font-[family-name:var(--font-geist-mono)] uppercase">
              <BookMarked className="h-3.5 w-3.5 text-foreground" />
              <span>READY WHEN YOU ARE</span>
            </div>

            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase leading-[0.95] tracking-tight text-foreground">
              READY TO TRANSLATE
              <br />
              YOUR NEXT BOOK?
            </h2>

            <p className="text-sm sm:text-base text-muted-foreground max-w-md leading-relaxed">
              Upload your EPUB, choose your language, and let the translation
              pipeline deliver a pristine, reader-ready book in minutes.
            </p>

            <div className="flex flex-wrap gap-3.5 pt-2">
              <Button
                asChild
                size="lg"
                className="gap-2 font-bold text-base shadow-hard hover:shadow-hard-lg active:translate-x-0.5 active:translate-y-0.5 transition-all"
              >
                <Link href="/projects/new">
                  Create New Project <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="gap-2 font-bold text-base shadow-hard hover:shadow-hard-lg active:translate-x-0.5 active:translate-y-0.5 transition-all"
              >
                <Link href="/projects">
                  <Download className="h-4 w-4" /> Go to Workspace
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </NeoReveal>
    </section>
  );
}
