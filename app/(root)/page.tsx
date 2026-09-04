"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  Download,
  FileCode2,
  FileText,
  Globe2,
  History,
  Layers,
  Repeat2,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const SAMPLES = [
  {
    id: "novel",
    title: "Fantasy Fiction",
    source:
      "The moonlight poured through the broken stained-glass window, illuminating the ancient grimoire resting upon the obsidian altar. A faint crimson aura pulsed from its leather-bound spine.",
    translation:
      "Cahaya rembulan menembus jendela kaca patri yang retak, menyinari grimoire kuno yang tergeletak di atas altar obsidian. Aura merah tipis berdenyut pelan dari jilid kulitnya.",
    terms: ["grimoire", "altar obsidian"],
  },
  {
    id: "scifi",
    title: "Sci-Fi Cyberpunk",
    source:
      "Neural link established. Synaptic latency stabilized at 1.4 milliseconds across the decentralized quantum mesh network. Initiating hyper-jump telemetry sequence.",
    translation:
      "Tautan neural terhubung. Latensi sinaptik stabil di 1,4 milidetik di seluruh jaringan kuantum terdesentralisasi. Memulai sekuens telemetri lompatan-hiper.",
    terms: ["tautan neural", "jaringan kuantum"],
  },
  {
    id: "tech",
    title: "Technical Manual",
    source:
      "Deterministic recompilation ensures that all XML tag identifiers and styling hierarchies remain strictly conserved across asynchronous processing pipelines.",
    translation:
      "Rekomplikasi deterministik memastikan seluruh identifier tag XML dan hierarki tata gaya tetap dipertahankan secara ketat di sepanjang pipeline pemrosesan asinkron.",
    terms: ["rekomplikasi deterministik", "tag XML"],
  },
];

export default function LandingPage() {
  const [activeSampleIndex, setActiveSampleIndex] = useState(0);
  const activeSample = SAMPLES[activeSampleIndex];

  return (
    <div className="min-h-screen pt-16 pb-20 space-y-24">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-24">
        {/* Subtle Frosted Background Blobs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[350px] bg-primary/10 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="container px-4 text-center max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border/70 bg-card/60 backdrop-blur-md text-xs font-medium text-foreground shadow-xs">
            <Sparkles className="h-3.5 w-3.5 text-primary shrink-0" />
            <span>Next-Gen EPUB Localization Platform</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-foreground tracking-tight leading-[1.15]">
            Translate Entire EPUB Books{" "}
            <span className="text-primary">Without Breaking Format</span>
          </h1>

          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Preserve 100% of formatting, images, CSS stylesheets, and chapter
            hierarchy. Powered by flexible BYOK models, dual Translation Memory,
            and non-destructive post-editing.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
            <Link href="/projects/new">
              <Button size="lg" className="gap-2 h-11 px-6 shadow-sm">
                Start Translating Free <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/projects">
              <Button
                size="lg"
                variant="outline"
                className="gap-2 h-11 px-6 border-border/70 bg-card/60 backdrop-blur-md hover:bg-secondary"
              >
                <BookOpen className="h-4 w-4 text-primary" /> Explore Workspace
              </Button>
            </Link>
          </div>

          {/* Quick Glass Stat Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-8 max-w-3xl mx-auto text-left">
            <div className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-md p-4 space-y-1 shadow-xs">
              <div className="flex items-center gap-2 text-primary text-xs font-semibold">
                <FileCode2 className="h-4 w-4" /> 100% XML Preserved
              </div>
              <p className="text-xs text-muted-foreground">
                XHTML markup, custom fonts, and table of contents remain
                strictly intact.
              </p>
            </div>

            <div className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-md p-4 space-y-1 shadow-xs">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
                <Zap className="h-4 w-4" /> 0-Token Recompilation
              </div>
              <p className="text-xs text-muted-foreground">
                Edit translations segment-by-segment and assemble the EPUB with
                zero API cost.
              </p>
            </div>

            <div className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-md p-4 space-y-1 shadow-xs">
              <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 text-xs font-semibold">
                <Layers className="h-4 w-4" /> Dual Memory Cache
              </div>
              <p className="text-xs text-muted-foreground">
                Exact hash and vector semantic matching cut redundant token
                spend across chapters.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive Bilingual Reader Showcase (Frosted Glass Card) */}
      <section className="container px-4 max-w-5xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
            Human-Grade Bilingual Precision
          </h2>
          <p className="text-sm text-muted-foreground max-w-lg mx-auto">
            See how the translation engine enforces context, terminology, and
            natural Indonesian phrasing.
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex justify-center">
          <div className="inline-flex p-1 rounded-xl bg-secondary/60 border border-border/60 backdrop-blur-md gap-1">
            {SAMPLES.map((sample, idx) => (
              <button
                key={sample.id}
                onClick={() => setActiveSampleIndex(idx)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  activeSampleIndex === idx
                    ? "bg-card text-foreground shadow-xs font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {sample.title}
              </button>
            ))}
          </div>
        </div>

        {/* Showcase Glass Card */}
        <div className="rounded-2xl border border-border/70 bg-card/75 backdrop-blur-xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-border/50 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-semibold text-foreground">
                Active Translation Segment
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
              <span className="px-2 py-0.5 rounded bg-secondary/60 border border-border/50">
                English (Original) → Indonesian (Target)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left: Original */}
            <div className="space-y-2.5 p-4 rounded-xl bg-background/50 border border-border/50">
              <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                Source Segment
              </span>
              <p className="text-sm text-foreground/90 leading-relaxed italic">
                "{activeSample.source}"
              </p>
            </div>

            {/* Right: Translated */}
            <div className="space-y-2.5 p-4 rounded-xl bg-primary/5 border border-primary/20">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-primary uppercase tracking-wider">
                  AI Translation Result
                </span>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                  ✓ Quality Verified
                </span>
              </div>
              <p className="text-sm text-foreground font-medium leading-relaxed">
                "{activeSample.translation}"
              </p>
              {activeSample.terms.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-primary/10">
                  <span className="text-[10px] text-muted-foreground">
                    Enforced Glossary:
                  </span>
                  {activeSample.terms.map((t, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded-md bg-card border border-border text-[11px] text-primary font-medium"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Core Features Grid (Frosted Glass Cards) */}
      <section
        id="features"
        className="container px-4 max-w-6xl mx-auto space-y-10"
      >
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
            Built for Serious Readers & Publishers
          </h2>
          <p className="text-sm text-muted-foreground max-w-xl mx-auto">
            Enterprise-grade translation architecture designed specifically for
            EPUB standards and complex book layouts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Card 1 */}
          <div className="rounded-2xl border border-border/70 bg-card/60 backdrop-blur-md p-6 space-y-3 shadow-xs hover:bg-card/80 hover:border-primary/50 transition-all duration-300">
            <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
              <Cpu className="h-5 w-5" />
            </div>
            <h3 className="font-semibold text-base text-foreground">
              BYOK & Local LLM Freedom
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Bring your own API keys for Gemini, Claude, OpenAI, DeepSeek, or
              connect self-hosted local Ollama & vLLM models without cloud
              vendor lock-in.
            </p>
          </div>

          {/* Card 2 */}
          <div className="rounded-2xl border border-border/70 bg-card/60 backdrop-blur-md p-6 space-y-3 shadow-xs hover:bg-card/80 hover:border-primary/50 transition-all duration-300">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Layers className="h-5 w-5" />
            </div>
            <h3 className="font-semibold text-base text-foreground">
              Dual Translation Memory
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Combines exact SHA-256 sentence hashing with PostgreSQL pgvector
              cosine similarity to recall previous translations and cut token
              costs.
            </p>
          </div>

          {/* Card 3 */}
          <div className="rounded-2xl border border-border/70 bg-card/60 backdrop-blur-md p-6 space-y-3 shadow-xs hover:bg-card/80 hover:border-primary/50 transition-all duration-300">
            <div className="h-10 w-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Globe2 className="h-5 w-5" />
            </div>
            <h3 className="font-semibold text-base text-foreground">
              CAT Standards (TBX & TMX)
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Full industry interoperability: import and export TBX (ISO 30042)
              glossaries and TMX translation memories with your favorite CAT
              tools like Trados and OmegaT.
            </p>
          </div>

          {/* Card 4 */}
          <div className="rounded-2xl border border-border/70 bg-card/60 backdrop-blur-md p-6 space-y-3 shadow-xs hover:bg-card/80 hover:border-primary/50 transition-all duration-300">
            <div className="h-10 w-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <History className="h-5 w-5" />
            </div>
            <h3 className="font-semibold text-base text-foreground">
              Bilingual Post-Editor & Audit
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Review and edit translations chunk by chunk. Every edit creates an
              immutable revision history with zero data loss and automated
              auditing.
            </p>
          </div>

          {/* Card 5 */}
          <div className="rounded-2xl border border-border/70 bg-card/60 backdrop-blur-md p-6 space-y-3 shadow-xs hover:bg-card/80 hover:border-primary/50 transition-all duration-300">
            <div className="h-10 w-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Repeat2 className="h-5 w-5" />
            </div>
            <h3 className="font-semibold text-base text-foreground">
              Selective Chapter Re-translation
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Select one or multiple chapters to re-translate with custom
              prompts or bypassed cache, with instant in-place zip merging.
            </p>
          </div>

          {/* Card 6 */}
          <div className="rounded-2xl border border-border/70 bg-card/60 backdrop-blur-md p-6 space-y-3 shadow-xs hover:bg-card/80 hover:border-primary/50 transition-all duration-300">
            <div className="h-10 w-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-600 dark:text-rose-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="font-semibold text-base text-foreground">
              Integrity & Refusal Safety
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Automated quality gates detect AI model refusal or truncated
              responses, safely falling back to preserve source text rather than
              corrupting the book.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Workflow Section */}
      <section className="container px-4 max-w-5xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
            How It Works
          </h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            From raw EPUB to publication-ready translated ebook in three simple
            steps.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-border/70 bg-card/60 backdrop-blur-md p-6 space-y-3 shadow-xs">
            <div className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center font-bold text-sm text-foreground">
              1
            </div>
            <h4 className="font-semibold text-sm text-foreground">
              Upload EPUB
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Drag & drop your EPUB file. The system parses spine paths,
              chapters, and calculates estimated tokens.
            </p>
          </div>

          <div className="rounded-2xl border border-border/70 bg-card/60 backdrop-blur-md p-6 space-y-3 shadow-xs">
            <div className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center font-bold text-sm text-foreground">
              2
            </div>
            <h4 className="font-semibold text-sm text-foreground">
              AI Translation & Memory
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              The worker streams translations chunk-by-chunk with terminology
              enforcement and live progress tracking.
            </p>
          </div>

          <div className="rounded-2xl border border-border/70 bg-card/60 backdrop-blur-md p-6 space-y-3 shadow-xs">
            <div className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center font-bold text-sm text-foreground">
              3
            </div>
            <h4 className="font-semibold text-sm text-foreground">
              Instant EPUB Download
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Download your finalized EPUB file instantly with 100% preserved
              layout, or fine-tune with the Post-Editor.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Bottom Call to Action (Frosted Glass) */}
      <section className="container px-4 max-w-4xl mx-auto">
        <div className="rounded-3xl border border-border/70 bg-card/75 backdrop-blur-xl p-8 sm:p-12 text-center space-y-6 shadow-xl">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-4xl font-extrabold text-foreground tracking-tight">
              Ready to Translate Your First Book?
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground max-w-lg mx-auto">
              Start your translation project now and experience human-grade
              Indonesian localization with zero format corruption.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link href="/projects/new">
              <Button size="lg" className="gap-2 shadow-sm">
                Create New Project <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/projects">
              <Button
                size="lg"
                variant="outline"
                className="gap-2 border-border/70 bg-card/60 hover:bg-secondary"
              >
                Go to Workspace
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
