"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Cpu,
  Download,
  FileCode2,
  BookmarkCheck,
  CheckSquare,
  FileCheck,
  Sparkles,
  HelpCircle,
  BookMarked,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  NeoReveal,
  NeoStaggerContainer,
  NeoStaggerItem,
  NeoCardMotion,
} from "@/components/module/landing/NeoMotion";
import { HeroSimulation } from "@/components/module/landing/HeroSimulation";

const SAMPLES = [
  {
    id: "novel",
    title: "Fiction / Novel",
    genre: "Fantasy Literature",
    source:
      "The moonlight poured through the broken stained-glass window, illuminating the ancient grimoire resting upon the obsidian altar. A faint crimson aura pulsed from its leather-bound spine.",
    translation:
      "Cahaya rembulan menembus jendela kaca patri yang retak, menyinari grimoire kuno yang tergeletak di atas altar obsidian. Aura merah tipis berdenyut pelan dari jilid kulitnya.",
    terms: ["grimoire", "altar obsidian"],
    structurePreserved: "p.dialogue, span.emphasis",
  },
  {
    id: "scifi",
    title: "Sci-Fi / Space",
    genre: "Cyberpunk & Tech",
    source:
      "Neural link established. Synaptic latency stabilized at 1.4 milliseconds across the decentralized quantum mesh network. Initiating hyper-jump telemetry sequence.",
    translation:
      "Tautan neural terhubung. Latensi sinaptik stabil di 1,4 milidetik di seluruh jaringan kuantum terdesentralisasi. Memulai sekuens telemetri lompatan-hiper.",
    terms: ["tautan neural", "jaringan kuantum"],
    structurePreserved: "code.telemetry, blockquote",
  },
  {
    id: "nonfiction",
    title: "Non-Fiction / Philosophy",
    genre: "History & Essays",
    source:
      "True craftsmanship lies in the quiet balance between mechanical precision and human intuition. When a text is translated, its soul must survive the transition intact.",
    translation:
      "Keahlian sejati terletak pada keseimbangan hening antara kepresisian mekanis dan intuisi manusia. Ketika sebuah naskah diterjemahkan, jiwanya harus tetap utuh melintasi peralihan tersebut.",
    terms: ["kepresisian mekanis", "intuisi manusia"],
    structurePreserved: "h2.subheading, p.lead",
  },
];

const TRANSLATION_FEATURES = [
  {
    icon: FileCode2,
    title: "Format-Safe Architecture",
    body: "EPUBs contain complex XHTML, CSS, and asset maps. Our parser translates only text nodes while preserving tags, stylesheets, and images with zero layout drift.",
    bg: "bg-card",
    iconColor: "text-primary",
    textColor: "text-foreground",
    mutedColor: "text-muted-foreground",
    tag: "ZERO FORMAT LOSS",
  },
  {
    icon: Sparkles,
    title: "Natural Context Flow",
    body: "AI translates sentence-by-sentence with full paragraph context awareness, preserving nuance, character voices, and idioms instead of rigid word-for-word output.",
    bg: "bg-accent",
    iconColor: "text-accent-foreground",
    textColor: "text-accent-foreground",
    mutedColor: "text-accent-foreground/85",
    tag: "CONTEXT-AWARE",
  },
  {
    icon: Cpu,
    title: "BYOK & Local LLMs",
    body: "Use your own API keys for Claude, Gemini, OpenAI, DeepSeek, or run private offline translations using local Ollama models. Zero markups on AI tokens.",
    bg: "bg-card",
    iconColor: "text-primary",
    textColor: "text-foreground",
    mutedColor: "text-muted-foreground",
    tag: "YOU OWN THE KEYS",
  },
  {
    icon: BookmarkCheck,
    title: "Terminology Consistency",
    body: "Keep character names, world-building terms, and domain vocabulary identical across every chapter with customizable project glossaries.",
    bg: "bg-accent-yellow",
    iconColor: "text-foreground",
    textColor: "text-foreground",
    mutedColor: "text-foreground/80",
    tag: "GLOSSARY LOCK",
  },
  {
    icon: CheckSquare,
    title: "Selective Chapter Scope",
    body: "Translate the entire book in one click, or test individual chapters first to calibrate tone and prompt settings before doing the full run.",
    bg: "bg-card",
    iconColor: "text-primary",
    textColor: "text-foreground",
    mutedColor: "text-muted-foreground",
    tag: "FLEXIBLE SCOPE",
  },
  {
    icon: FileCheck,
    title: "Clean .EPUB Direct Export",
    body: "Inspect translated chapters side-by-side, make quick manual edits if desired, and export a 100% compliant .epub ready for Kindle, Kobo, or Apple Books.",
    bg: "bg-accent-coral",
    iconColor: "text-white",
    textColor: "text-white",
    mutedColor: "text-white/85",
    tag: "READER READY",
  },
];

const HOW_IT_WORKS = [
  {
    num: "01",
    title: "Upload Your EPUB File",
    body: "Drop any EPUB book into the workspace. The engine automatically parses chapters, table of contents, and calculates total translation volume.",
    detail: "Supports EPUB 2.0 & 3.0 standards",
  },
  {
    num: "02",
    title: "Set Language & Model",
    body: "Pick your target language, specify optional custom terms or tone guidelines, and select your preferred AI model provider (or local Ollama).",
    detail: "Full control over API cost and privacy",
  },
  {
    num: "03",
    title: "Stream & Download",
    body: "Watch translations progress chunk-by-chunk with live status. Once complete, download your fully formatted EPUB with a single click.",
    detail: "Ready for e-readers immediately",
  },
];

const FAQS = [
  {
    q: "Will my book's images, fonts, and styling remain intact?",
    a: "Yes, 100%. The system unzips the EPUB archive, isolates pure textual elements from the XHTML tree, translates them, and reconstructs the archive without altering any CSS, image references, or spine metadata.",
  },
  {
    q: "Which AI models can I use?",
    a: "You can bring your own API key for Google Gemini, OpenAI (GPT-4o), Anthropic Claude, DeepSeek, or connect self-hosted local models through Ollama.",
  },
  {
    q: "Can I edit the translation before downloading the EPUB?",
    a: "Yes. The workspace provides a side-by-side bilingual chapter viewer where you can review, refine, or override any sentence before exporting.",
  },
];

export default function LandingPage() {
  const [activeSampleIndex, setActiveSampleIndex] = useState(0);
  const activeSample = SAMPLES[activeSampleIndex];

  return (
    <div className="min-h-screen pt-16 overflow-hidden">
      {/* ── 1. HERO SECTION ────────────────────────────────────────── */}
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
                <Link href="/projects/new">
                  <Button
                    size="lg"
                    className="gap-2 text-base font-bold shadow-hard hover:shadow-hard-lg active:translate-x-0.5 active:translate-y-0.5 transition-all"
                  >
                    Start Translating <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/projects">
                  <Button
                    size="lg"
                    variant="outline"
                    className="gap-2 text-base font-bold shadow-hard hover:shadow-hard-lg active:translate-x-0.5 active:translate-y-0.5 transition-all"
                  >
                    <BookOpen className="h-4 w-4" /> Open Workspace
                  </Button>
                </Link>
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

      {/* ── 2. BILINGUAL DEMO (ACCURACY IN ACTION) ────────────────── */}
      <section className="container py-16 sm:py-20 border-t-2 border-border">
        {/* Header row */}
        <NeoReveal direction="up">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-foreground font-extrabold text-xl sm:text-2xl">
                  ■
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-foreground">
                  Bilingual Translation Fidelity
                </h2>
              </div>
              <p className="text-sm sm:text-base text-muted-foreground max-w-xl">
                See how natural sentence flow, tone, and formatting tags are
                preserved across different book genres.
              </p>
            </div>

            {/* Sticker */}
            <div
              className="hidden sm:inline-block bg-accent-yellow border-2 border-border px-4 py-2 shadow-hard shrink-0 select-none"
              style={{ transform: "rotate(-2deg)" }}
            >
              <div className="text-foreground font-extrabold text-xs uppercase leading-tight tracking-wider">
                ACCURATE.
                <br />
                NATURAL.
                <br />
                UNBROKEN.
              </div>
            </div>
          </div>
        </NeoReveal>

        {/* Tab Selector */}
        <NeoReveal direction="up" delay={0.1}>
          <div className="flex flex-wrap gap-2 mb-4">
            {SAMPLES.map((sample, idx) => (
              <button
                key={sample.id}
                onClick={() => setActiveSampleIndex(idx)}
                className={`px-4 py-2 text-xs font-extrabold uppercase tracking-wider border-2 border-border transition-all shadow-hard active:translate-x-0.5 active:translate-y-0.5 ${
                  activeSampleIndex === idx
                    ? "bg-primary text-primary-foreground"
                    : "bg-card text-foreground hover:bg-secondary"
                }`}
              >
                {sample.title}
              </button>
            ))}
          </div>
        </NeoReveal>

        {/* Translation Comparison Panel */}
        <NeoReveal direction="up" delay={0.15}>
          <div className="border-[3px] border-border shadow-hard-lg bg-card">
            {/* Column Headers */}
            <div className="grid grid-cols-1 md:grid-cols-2 border-b-2 border-border">
              <div className="bg-secondary px-5 py-3 border-b-2 md:border-b-0 md:border-r-2 border-border flex items-center justify-between">
                <span className="font-[family-name:var(--font-geist-mono)] text-[11px] font-extrabold uppercase tracking-widest text-muted-foreground">
                  Source / English Original
                </span>
                <span className="font-[family-name:var(--font-geist-mono)] text-[10px] text-muted-foreground">
                  {activeSample.genre}
                </span>
              </div>
              <div className="bg-secondary px-5 py-3 flex items-center justify-between">
                <span className="font-[family-name:var(--font-geist-mono)] text-[11px] font-extrabold uppercase tracking-widest text-foreground">
                  Target / Indonesian Translation
                </span>
                <span
                  className="bg-accent border border-border px-2 py-0.5 text-[10px] font-extrabold uppercase text-accent-foreground"
                  style={{ transform: "rotate(-2deg)" }}
                >
                  VERIFIED FLOW ✓
                </span>
              </div>
            </div>

            {/* Content Body */}
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="p-5 sm:p-6 md:border-r-2 border-border flex flex-col justify-between">
                <div>
                  <div className="font-[family-name:var(--font-geist-mono)] text-[10px] text-muted-foreground uppercase mb-2">
                    Tag hierarchy: &lt;{activeSample.structurePreserved}&gt;
                  </div>
                  <p className="text-sm sm:text-base text-foreground/90 leading-relaxed italic">
                    &ldquo;{activeSample.source}&rdquo;
                  </p>
                </div>
              </div>
              <div className="p-5 sm:p-6 space-y-4 bg-background/50">
                <p className="text-sm sm:text-base text-foreground font-semibold leading-relaxed">
                  &ldquo;{activeSample.translation}&rdquo;
                </p>

                {activeSample.terms.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t-2 border-border">
                    <span className="font-[family-name:var(--font-geist-mono)] text-[10px] font-bold text-muted-foreground uppercase">
                      Consistent Glossary:
                    </span>
                    {activeSample.terms.map((t, i) => (
                      <span
                        key={i}
                        className="border-2 border-border px-2 py-0.5 font-[family-name:var(--font-geist-mono)] text-[11px] font-bold text-foreground bg-accent-yellow"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </NeoReveal>
      </section>

      {/* ── 3. CORE TRANSLATION FEATURES ───────────────────────────── */}
      <section id="features" className="container py-16 sm:py-20">
        {/* Section Header */}
        <NeoReveal direction="up">
          <div className="mb-10 max-w-2xl">
            <p className="font-[family-name:var(--font-geist-mono)] text-xs text-primary uppercase tracking-widest font-bold mb-2">
              // DESIGNED FOR EPUB INTEGRITY
            </p>
            <h2 className="text-4xl sm:text-6xl font-extrabold uppercase leading-[0.95] tracking-tight text-foreground">
              BUILT SOLELY FOR
              <br />
              BOOK TRANSLATION
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground mt-4 leading-relaxed">
              Standard translation tools strip away styles or corrupt EPUB
              archives. Here is how we ensure your books stay intact from the
              first chapter to the index.
            </p>
          </div>
        </NeoReveal>

        {/* Feature Cards Grid with Stagger & Brutalist Hover */}
        <NeoStaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 border-[3px] border-border shadow-hard-xl">
          {TRANSLATION_FEATURES.map((card, idx) => {
            const Icon = card.icon;
            return (
              <NeoStaggerItem key={idx} className="h-full">
                <NeoCardMotion
                  className={`${card.bg} p-6 sm:p-7 h-full flex flex-col justify-between space-y-4 border-b-2 ${
                    idx % 3 !== 2 ? "lg:border-r-2" : ""
                  } ${
                    idx % 2 === 0 ? "md:border-r-2 lg:border-r-0" : ""
                  } ${idx >= 3 ? "lg:border-b-0" : ""} border-border`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Icon className={`h-9 w-9 ${card.iconColor}`} />
                      <span className="font-[family-name:var(--font-geist-mono)] text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 border border-border bg-background text-foreground">
                        {card.tag}
                      </span>
                    </div>

                    <h3
                      className={`font-extrabold text-base uppercase tracking-wide ${card.textColor}`}
                    >
                      {card.title}
                    </h3>
                    <p
                      className={`text-xs sm:text-sm leading-relaxed ${card.mutedColor}`}
                    >
                      {card.body}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-border/40 flex items-center gap-1.5 text-[10px] font-[family-name:var(--font-geist-mono)] font-bold uppercase opacity-80">
                    <Check className="h-3 w-3 stroke-[3]" /> Verified Feature
                  </div>
                </NeoCardMotion>
              </NeoStaggerItem>
            );
          })}
        </NeoStaggerContainer>
      </section>

      {/* ── 4. HOW IT WORKS (STEP-BY-STEP SCROLL REVEAL) ───────────── */}
      <section className="container py-16 sm:py-20 border-t-2 border-border">
        <NeoReveal direction="up">
          <div className="mb-12">
            <p className="font-[family-name:var(--font-geist-mono)] text-xs text-accent uppercase tracking-widest font-bold mb-2">
              // THREE-STEP WORKFLOW
            </p>
            <h2 className="text-4xl sm:text-6xl font-extrabold uppercase leading-[0.95] tracking-tight text-foreground">
              HOW IT
              <br />
              WORKS
            </h2>
          </div>
        </NeoReveal>

        <div className="space-y-0">
          {HOW_IT_WORKS.map((step, idx) => (
            <NeoReveal key={step.num} direction="up" delay={idx * 0.12}>
              <div>
                <div className="grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-4 sm:gap-8 items-start py-8 border-t-2 border-border hover:bg-card/60 transition-colors px-2 sm:px-4">
                  {/* Big Brutalist Number */}
                  <span
                    className="font-extrabold leading-none select-none text-foreground font-[family-name:var(--font-geist-mono)]"
                    style={{
                      fontSize: "clamp(54px, 7vw, 84px)",
                      opacity: 0.2,
                    }}
                  >
                    {step.num}
                  </span>

                  {/* Content */}
                  <div className="space-y-2 pt-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-xl sm:text-2xl font-extrabold uppercase tracking-tight text-foreground">
                        {step.title}
                      </h3>
                      <span className="font-[family-name:var(--font-geist-mono)] text-[10px] font-bold uppercase px-2 py-0.5 border border-border bg-secondary text-foreground">
                        {step.detail}
                      </span>
                    </div>
                    <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-xl">
                      {step.body}
                    </p>
                  </div>
                </div>

                {idx < HOW_IT_WORKS.length - 1 && (
                  <div className="flex justify-center sm:justify-start sm:pl-[144px] py-1">
                    <span className="font-[family-name:var(--font-geist-mono)] text-xl text-foreground font-bold">
                      ↓
                    </span>
                  </div>
                )}
              </div>
            </NeoReveal>
          ))}
          {/* Bottom border */}
          <div className="border-t-2 border-border" />
        </div>
      </section>

      {/* ── 5. TRANSPARENCY & FAQS ─────────────────────────────────── */}
      <section className="container py-16 sm:py-20">
        <NeoReveal direction="up">
          <div className="mb-10">
            <div className="flex items-center gap-2 mb-2">
              <HelpCircle className="h-5 w-5 text-foreground" />
              <p className="font-[family-name:var(--font-geist-mono)] text-xs text-foreground uppercase tracking-widest font-bold">
                // HONEST QUESTIONS &amp; ANSWERS
              </p>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-foreground">
              Frequently Asked Questions
            </h2>
          </div>
        </NeoReveal>

        <NeoStaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FAQS.map((faq, i) => (
            <NeoStaggerItem key={i}>
              <div className="bg-card border-2 border-border p-6 shadow-hard h-full flex flex-col justify-between space-y-3">
                <h4 className="font-extrabold text-sm uppercase tracking-wide text-foreground">
                  {faq.q}
                </h4>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {faq.a}
                </p>
              </div>
            </NeoStaggerItem>
          ))}
        </NeoStaggerContainer>
      </section>

      {/* ── 6. CALL TO ACTION ──────────────────────────────────────── */}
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
                <Link href="/projects/new">
                  <Button
                    size="lg"
                    className="gap-2 font-bold text-base shadow-hard hover:shadow-hard-lg active:translate-x-0.5 active:translate-y-0.5 transition-all"
                  >
                    Create New Project <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/projects">
                  <Button
                    size="lg"
                    variant="outline"
                    className="gap-2 font-bold text-base shadow-hard hover:shadow-hard-lg active:translate-x-0.5 active:translate-y-0.5 transition-all"
                  >
                    <Download className="h-4 w-4" /> Go to Workspace
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </NeoReveal>
      </section>
    </div>
  );
}
