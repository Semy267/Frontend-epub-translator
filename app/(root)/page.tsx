"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Cpu,
  Download,
  FileCode2,
  Globe2,
  History,
  Layers,
  Repeat2,
  ShieldCheck,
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

const FEATURE_CARDS = [
  {
    icon: Cpu,
    title: "BYOK & Local LLM Freedom",
    body: "Bring your own API keys for Gemini, Claude, OpenAI, DeepSeek, or connect self-hosted local Ollama & vLLM models without cloud vendor lock-in.",
    bg: "bg-card",
    iconColor: "text-foreground",
    textColor: "text-foreground",
    mutedColor: "text-muted-foreground",
  },
  {
    icon: Layers,
    title: "Dual Translation Memory",
    body: "Combines exact SHA-256 sentence hashing with PostgreSQL pgvector cosine similarity to recall previous translations and cut token costs.",
    bg: "bg-accent",
    iconColor: "text-accent-foreground",
    textColor: "text-accent-foreground",
    mutedColor: "text-accent-foreground/80",
  },
  {
    icon: Globe2,
    title: "CAT Standards (TBX & TMX)",
    body: "Full industry interoperability: import and export TBX (ISO 30042) glossaries and TMX translation memories with Trados, OmegaT, and more.",
    bg: "bg-card",
    iconColor: "text-foreground",
    textColor: "text-foreground",
    mutedColor: "text-muted-foreground",
  },
  {
    icon: History,
    title: "Bilingual Post-Editor & Audit",
    body: "Review and edit translations chunk by chunk. Every edit creates an immutable revision history with zero data loss and automated auditing.",
    bg: "bg-accent-yellow",
    iconColor: "text-foreground",
    textColor: "text-foreground",
    mutedColor: "text-foreground/70",
  },
  {
    icon: Repeat2,
    title: "Selective Chapter Re-translation",
    body: "Select one or multiple chapters to re-translate with custom prompts or bypassed cache, with instant in-place zip merging.",
    bg: "bg-card",
    iconColor: "text-foreground",
    textColor: "text-foreground",
    mutedColor: "text-muted-foreground",
  },
  {
    icon: ShieldCheck,
    title: "Integrity & Refusal Safety",
    body: "Automated quality gates detect AI model refusal or truncated responses, safely falling back to preserve source text rather than corrupting the book.",
    bg: "bg-accent-coral",
    iconColor: "text-white",
    textColor: "text-white",
    mutedColor: "text-white/80",
  },
];

const HOW_IT_WORKS = [
  {
    num: "01",
    title: "Upload EPUB",
    body: "Drag & drop your EPUB file. The system parses spine paths, chapters, and calculates estimated tokens.",
  },
  {
    num: "02",
    title: "AI Translation & Memory",
    body: "The worker streams translations chunk-by-chunk with terminology enforcement and live progress tracking.",
  },
  {
    num: "03",
    title: "Download",
    body: "Download your finalized EPUB file instantly with 100% preserved layout, or fine-tune with the Post-Editor.",
  },
];

export default function LandingPage() {
  const [activeSampleIndex, setActiveSampleIndex] = useState(0);
  const activeSample = SAMPLES[activeSampleIndex];

  return (
    <div className="min-h-screen pt-16">
      {/* ── 1. HERO ──────────────────────────────────────────────── */}
      <section className="container py-20 sm:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left — Text & CTA */}
          <div className="space-y-6">
            {/* Mono label */}
            <p className="font-[family-name:var(--font-geist-mono)] text-sm text-accent uppercase tracking-widest">
              // EPUB TRANSLATION ENGINE
            </p>

            {/* H1 */}
            <h1 className="text-6xl sm:text-7xl lg:text-8xl font-extrabold uppercase leading-[0.95] tracking-tight text-foreground">
              TRANSLATE
              <br />
              ENTIRE
              <br />
              EPUB BOOKS
            </h1>

            {/* Highlight block */}
            <div className="bg-primary border-2 border-border px-5 py-3 inline-block shadow-hard">
              <span className="text-primary-foreground font-bold text-lg sm:text-xl uppercase tracking-wide">
                WITHOUT BREAKING FORMAT
              </span>
            </div>

            {/* Subtext */}
            <p className="text-base text-muted-foreground max-w-md leading-relaxed">
              Preserve 100% of formatting, images, CSS stylesheets, and chapter
              hierarchy. Powered by BYOK models, dual Translation Memory, and
              non-destructive post-editing.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap gap-3">
              <Link href="/projects/new">
                <Button size="lg" className="gap-2">
                  Start Translating <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/projects">
                <Button size="lg" variant="outline" className="gap-2">
                  <BookOpen className="h-4 w-4" /> Explore Workspace
                </Button>
              </Link>
            </div>

            {/* Stat strip */}
            <div className="flex items-stretch divide-x-2 divide-border border-y-2 border-border">
              <div className="flex flex-col gap-0.5 pr-6 py-4">
                <span className="font-[family-name:var(--font-geist-mono)] font-bold text-lg text-foreground">
                  100%
                </span>
                <span className="font-[family-name:var(--font-geist-mono)] text-[10px] uppercase tracking-widest text-muted-foreground">
                  XML Preserved
                </span>
              </div>
              <div className="flex flex-col gap-0.5 px-6 py-4">
                <span className="font-[family-name:var(--font-geist-mono)] font-bold text-lg text-foreground">
                  0-TOKEN
                </span>
                <span className="font-[family-name:var(--font-geist-mono)] text-[10px] uppercase tracking-widest text-muted-foreground">
                  Recompile
                </span>
              </div>
              <div className="flex flex-col gap-0.5 pl-6 py-4">
                <span className="font-[family-name:var(--font-geist-mono)] font-bold text-lg text-foreground">
                  DUAL
                </span>
                <span className="font-[family-name:var(--font-geist-mono)] text-[10px] uppercase tracking-widest text-muted-foreground">
                  Memory Cache
                </span>
              </div>
            </div>
          </div>

          {/* Right — EPUB Illustration */}
          <div className="flex items-center justify-center relative">
            {/* Decorative asterisk */}
            <span className="absolute top-0 right-8 text-5xl text-accent font-bold select-none hidden lg:block">
              ✦
            </span>

            {/* EPUB book box */}
            <div className="relative">
              <div
                className="w-40 h-52 bg-card border-[3px] border-border shadow-hard-xl flex flex-col items-center justify-center gap-3"
                style={{ transform: "rotate(-2deg)" }}
              >
                <BookOpen
                  className="h-14 w-14 text-primary"
                  strokeWidth={1.5}
                />
                <span className="font-[family-name:var(--font-geist-mono)] font-bold text-foreground text-sm uppercase tracking-wider">
                  EPUB
                </span>
                <div className="w-full border-t-2 border-border" />
                <span className="font-[family-name:var(--font-geist-mono)] text-[10px] text-muted-foreground uppercase tracking-widest px-3 text-center">
                  Format Intact
                </span>
              </div>

              {/* Sticker */}
              <div
                className="absolute -bottom-4 -right-8 bg-accent-yellow border-2 border-border px-3 py-1.5 shadow-hard"
                style={{ transform: "rotate(3deg)" }}
              >
                <span className="font-bold text-foreground text-xs uppercase tracking-wide whitespace-nowrap">
                  FORMAT SAFE ✓
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. BILINGUAL DEMO ────────────────────────────────────── */}
      <section className="container py-16">
        {/* Header row */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-foreground font-bold text-xl sm:text-2xl">
                ■
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold uppercase tracking-tight text-foreground">
                Human-Grade Bilingual Precision
              </h2>
            </div>
            <p className="text-sm text-muted-foreground">
              See how context, terminology, and natural flow are preserved — not
              word-for-word.
            </p>
          </div>

          {/* Sticker */}
          <div
            className="hidden sm:block bg-accent-yellow border-2 border-border px-4 py-2 shadow-hard shrink-0 self-start"
            style={{ transform: "rotate(-3deg)" }}
          >
            <div className="text-foreground font-bold text-xs uppercase leading-relaxed">
              ACCURATE.
              <br />
              NATURAL.
              <br />
              READABLE.
            </div>
          </div>
        </div>

        {/* Tab selector */}
        <div className="flex mb-4">
          <div className="inline-flex border-2 border-border overflow-hidden">
            {SAMPLES.map((sample, idx) => (
              <button
                key={sample.id}
                onClick={() => setActiveSampleIndex(idx)}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-wide transition-colors ${
                  activeSampleIndex === idx
                    ? "bg-primary text-primary-foreground"
                    : "bg-transparent text-muted-foreground hover:bg-secondary hover:text-foreground"
                } ${idx > 0 ? "border-l-2 border-border" : ""}`}
              >
                {sample.title}
              </button>
            ))}
          </div>
        </div>

        {/* Panel */}
        <div className="border-2 border-border shadow-hard-lg">
          {/* Column headers */}
          <div className="grid grid-cols-1 md:grid-cols-2 border-b-2 border-border">
            <div className="bg-secondary px-5 py-3 border-b-2 md:border-b-0 md:border-r-2 border-border">
              <span className="font-[family-name:var(--font-geist-mono)] text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                Source / English
              </span>
            </div>
            <div className="bg-secondary px-5 py-3 flex items-center justify-between">
              <span className="font-[family-name:var(--font-geist-mono)] text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                AI Translation / Indonesian
              </span>
              <span
                className="bg-accent border-2 border-border px-2 py-0.5 text-[10px] font-bold uppercase text-accent-foreground"
                style={{ transform: "rotate(-2deg)" }}
              >
                VERIFIED ✓
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="grid grid-cols-1 md:grid-cols-2">
            <div className="p-5 md:border-r-2 border-border">
              <p className="text-sm text-foreground/90 leading-relaxed italic">
                &ldquo;{activeSample.source}&rdquo;
              </p>
            </div>
            <div className="p-5 space-y-3">
              <p className="text-sm text-foreground font-medium leading-relaxed">
                &ldquo;{activeSample.translation}&rdquo;
              </p>
              {activeSample.terms.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t-2 border-border">
                  <span className="font-[family-name:var(--font-geist-mono)] text-[10px] text-muted-foreground uppercase">
                    Glossary:
                  </span>
                  {activeSample.terms.map((t, i) => (
                    <span
                      key={i}
                      className="border-2 border-border px-2 py-0.5 font-[family-name:var(--font-geist-mono)] text-[11px] font-bold text-foreground bg-secondary"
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

      {/* ── 3. FEATURE CARDS ─────────────────────────────────────── */}
      <section id="features" className="container py-16">
        {/* Section header */}
        <div className="mb-10">
          <h2 className="text-5xl sm:text-6xl font-extrabold uppercase leading-[0.95] tracking-tight text-foreground">
            BUILT FOR
            <br />
            SERIOUS READERS
            <br />
            &amp; PUBLISHERS
          </h2>
          <p className="text-sm text-muted-foreground mt-4 max-w-lg">
            Enterprise-grade translation architecture designed specifically for
            EPUB standards and complex book layouts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 border-2 border-border shadow-hard-lg">
          {FEATURE_CARDS.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={idx}
                className={`${card.bg} p-6 space-y-3 ${
                  idx < 3 ? "border-b-2" : ""
                } ${idx % 3 !== 2 ? "md:border-r-2" : ""} border-border`}
              >
                <Icon className={`h-10 w-10 ${card.iconColor}`} />
                <h3
                  className={`font-bold text-sm uppercase tracking-wide ${card.textColor}`}
                >
                  {card.title}
                </h3>
                <p className={`text-xs leading-relaxed ${card.mutedColor}`}>
                  {card.body}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── 4. HOW IT WORKS ──────────────────────────────────────── */}
      <section className="container py-16">
        <h2 className="text-5xl sm:text-6xl font-extrabold uppercase leading-[0.95] tracking-tight text-foreground mb-12">
          HOW IT
          <br />
          WORKS
        </h2>

        <div className="space-y-0">
          {HOW_IT_WORKS.map((step, idx) => (
            <div key={step.num}>
              <div className="grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-4 sm:gap-8 items-start py-8 border-t-2 border-border">
                {/* Number */}
                <span
                  className="font-extrabold leading-none select-none text-foreground"
                  style={{ fontSize: "clamp(64px, 8vw, 100px)", opacity: 0.12 }}
                >
                  {step.num}
                </span>
                {/* Content */}
                <div className="space-y-2 pt-2">
                  <h3 className="text-xl sm:text-2xl font-extrabold uppercase tracking-tight text-foreground">
                    {step.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed max-w-md">
                    {step.body}
                  </p>
                </div>
              </div>
              {idx < HOW_IT_WORKS.length - 1 && (
                <div className="flex justify-center sm:justify-start sm:pl-[152px] py-2">
                  <span className="font-[family-name:var(--font-geist-mono)] text-2xl text-muted-foreground">
                    ↓
                  </span>
                </div>
              )}
            </div>
          ))}
          {/* Bottom border */}
          <div className="border-t-2 border-border" />
        </div>
      </section>

      {/* ── 5. CTA ───────────────────────────────────────────────── */}
      <section className="container py-16 pb-24">
        <div className="border-[3px] border-border shadow-hard-xl p-8 sm:p-14 relative overflow-hidden">
          {/* Watermark */}
          <span
            className="absolute bottom-2 right-4 font-[family-name:var(--font-geist-mono)] font-bold text-foreground select-none pointer-events-none"
            style={{ fontSize: "clamp(40px, 8vw, 72px)", opacity: 0.05 }}
          >
            EPUB.ai
          </span>

          <div className="relative space-y-6 max-w-2xl">
            <h2 className="text-4xl sm:text-5xl font-extrabold uppercase leading-[0.95] tracking-tight text-foreground">
              READY TO TRANSLATE
              <br />
              YOUR FIRST BOOK?
            </h2>
            <p className="text-sm text-muted-foreground max-w-md">
              Start your translation project now and experience human-grade
              localization with zero format corruption.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/projects/new">
                <Button size="lg" className="gap-2">
                  Create New Project <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/projects">
                <Button size="lg" variant="outline" className="gap-2">
                  <Download className="h-4 w-4" /> Go to Workspace
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
