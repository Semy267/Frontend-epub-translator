import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NeoReveal } from "./NeoMotion";
import { HeroSimulation } from "./HeroSimulation";

export function LandingHero() {
  return (
    <section className="container py-16 sm:py-24 lg:py-28">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-14 items-center">
        {/* Left Column: Typography & CTAs */}
        <div className="space-y-6">
          {/* Monospace System Tag */}
          <NeoReveal direction="down" delay={0.05}>
            <div className="inline-flex items-center gap-2 border-2 border-border bg-card px-3 py-1 shadow-hard text-xs font-[family-name:var(--font-geist-mono)] font-bold uppercase tracking-wider text-foreground">
              <span className="w-2 h-2 bg-accent inline-block" />
              <span>EPUB TRANSLATION SYSTEM</span>
            </div>
          </NeoReveal>

          {/* Giant Brutalist Heading */}
          <NeoReveal direction="up" delay={0.1}>
            <h1 className="text-5xl sm:text-7xl lg:text-8xl font-extrabold uppercase leading-[0.92] tracking-tight text-foreground">
              TRANSLATE
              <br />
              ENTIRE
              <br />
              EPUB BOOKS
            </h1>
          </NeoReveal>

          {/* Solid Neo-Brutalist Highlight Badge */}
          <NeoReveal direction="up" delay={0.15}>
            <div className="bg-primary border-[3px] border-border px-5 py-2.5 inline-block shadow-hard">
              <span className="text-primary-foreground font-extrabold text-base sm:text-xl uppercase tracking-wider">
                WITHOUT BREAKING FORMAT
              </span>
            </div>
          </NeoReveal>

          {/* Factual Subtitle */}
          <NeoReveal direction="up" delay={0.2}>
            <p className="text-base sm:text-lg text-muted-foreground max-w-lg leading-relaxed">
              Translate entire EPUB books into natural, fluent prose.
              Formatting, images, chapters, and styling remain completely
              untouched.
            </p>
          </NeoReveal>

          {/* CTAs with Press Effects */}
          <NeoReveal direction="up" delay={0.25}>
            <div className="flex flex-wrap gap-3.5 pt-1">
              <Button
                asChild
                size="lg"
                className="gap-2 text-base font-bold shadow-hard hover:shadow-hard-lg active:translate-x-0.5 active:translate-y-0.5 transition-all"
              >
                <Link href="/projects/new">
                  Start Translating <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="gap-2 text-base font-bold shadow-hard hover:shadow-hard-lg active:translate-x-0.5 active:translate-y-0.5 transition-all"
              >
                <Link href="/projects">
                  <BookOpen className="h-4 w-4" /> Open Workspace
                </Link>
              </Button>
            </div>
          </NeoReveal>

          {/* Factual Stat Strip */}
          <NeoReveal direction="up" delay={0.3}>
            <div className="grid grid-cols-3 border-2 border-border divide-x-2 divide-border bg-card shadow-hard mt-6">
              <div className="flex flex-col gap-0.5 p-3.5 sm:p-4 text-center sm:text-left">
                <span className="font-[family-name:var(--font-geist-mono)] font-extrabold text-xl sm:text-2xl text-foreground">
                  100%
                </span>
                <span className="font-[family-name:var(--font-geist-mono)] text-[10px] uppercase tracking-wider text-muted-foreground font-bold">
                  Layout Safe
                </span>
              </div>
              <div className="flex flex-col gap-0.5 p-3.5 sm:p-4 text-center sm:text-left">
                <span className="font-[family-name:var(--font-geist-mono)] font-extrabold text-xl sm:text-2xl text-foreground">
                  EPUB 3/2
                </span>
                <span className="font-[family-name:var(--font-geist-mono)] text-[10px] uppercase tracking-wider text-muted-foreground font-bold">
                  Full Spec
                </span>
              </div>
              <div className="flex flex-col gap-0.5 p-3.5 sm:p-4 text-center sm:text-left">
                <span className="font-[family-name:var(--font-geist-mono)] font-extrabold text-xl sm:text-2xl text-foreground">
                  DIRECT
                </span>
                <span className="font-[family-name:var(--font-geist-mono)] text-[10px] uppercase tracking-wider text-muted-foreground font-bold">
                  Clean Export
                </span>
              </div>
            </div>
          </NeoReveal>
        </div>

        {/* Right Column: Interactive Neo-Brutalist Hero Simulation */}
        <NeoReveal direction="left" delay={0.15}>
          <HeroSimulation />
        </NeoReveal>
      </div>
    </section>
  );
}
