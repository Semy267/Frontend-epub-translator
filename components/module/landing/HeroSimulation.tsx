"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, RefreshCw, FileText, ArrowRight } from "lucide-react";
import { neoSpring } from "./NeoMotion";

interface Snippet {
  id: string;
  genre: string;
  bookTitle: string;
  chapter: string;
  originalChapter: string;
  translatedChapter: string;
  originalText: string;
  translatedText: string;
  xmlTag: string;
  tokenCount: number;
}

const SNIPPETS: Snippet[] = [
  {
    id: "scifi",
    genre: "Sci-Fi",
    bookTitle: "Starfall_Odyssey.epub",
    chapter: "Chapter 03 / 18",
    originalChapter: "CHAPTER III: THE NEURAL MESH",
    translatedChapter: "BAB III: JEJARING NEURAL",
    originalText:
      "The reactor core stabilized at ninety-four percent capacity. Outside the viewport, nebular dust cast crimson reflections against the titanium hull.",
    translatedText:
      "Inti reaktor stabil pada kapasitas sembilan puluh empat persen. Di luar jendela observasi, debu nebula membiaskan pantulan merah saga pada lambung titanium.",
    xmlTag: '<p class="prose-dialogue">',
    tokenCount: 42,
  },
  {
    id: "fantasy",
    genre: "Fantasy",
    bookTitle: "Chronicles_of_Eldoria.epub",
    chapter: "Chapter 07 / 24",
    originalChapter: "CHAPTER VII: THE FORGOTTEN GATE",
    translatedChapter: "BAB VII: GERBANG TERLUPAKAN",
    originalText:
      "Ancient runes engraved into the obsidian archway began to glow with sapphire luminescence, responding only to the blood of the high mages.",
    translatedText:
      "Aksara kuno yang terukir di lengkungan obsidian mulai berpendar dengan cahaya safir, hanya merespons darah para penyihir agung.",
    xmlTag: '<p class="ancient-inscription">',
    tokenCount: 38,
  },
  {
    id: "mystery",
    genre: "Classic Mystery",
    bookTitle: "The_Baker_Street_Case.epub",
    chapter: "Chapter 02 / 12",
    originalChapter: "CHAPTER II: THE MIDNIGHT CARRIAGE",
    translatedChapter: "BAB II: KERETA TENGAH MALAM",
    originalText:
      "The fog settled thickly over the cobblestones of London as the faint echo of iron hooves cut through the suffocating silence of the alley.",
    translatedText:
      "Kabut tebal menyelimuti batu jalanan kota London saat derap samar tapak besi membelah kesunyian gang yang menyesakkan.",
    xmlTag: '<p class="narrative-body">',
    tokenCount: 36,
  },
];

export function HeroSimulation() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTranslating, setIsTranslating] = useState(false);

  // Auto-cycle snippets every 6 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      handleNext();
    }, 6500);
    return () => clearInterval(timer);
  }, [currentIndex]);

  const handleNext = () => {
    setIsTranslating(true);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % SNIPPETS.length);
      setIsTranslating(false);
    }, 280);
  };

  const snippet = SNIPPETS[currentIndex];

  return (
    <div className="relative w-full max-w-xl mx-auto lg:max-w-none">
      {/* Neo-brutalist Floating Stickers */}
      <div
        className="absolute -top-5 -right-2 sm:-right-4 z-20 bg-accent-yellow border-2 border-border px-3 py-1 shadow-hard hidden sm:block select-none"
        style={{ transform: "rotate(3deg)" }}
      >
        <span className="font-bold text-foreground text-xs uppercase tracking-wider flex items-center gap-1">
          <Check className="h-3.5 w-3.5 stroke-[3]" /> 100% Format Safe
        </span>
      </div>

      <div
        className="absolute -bottom-4 -left-3 sm:-left-5 z-20 bg-accent border-2 border-border px-3 py-1 shadow-hard select-none"
        style={{ transform: "rotate(-2.5deg)" }}
      >
        <span className="font-bold text-accent-foreground text-xs uppercase tracking-wider">
          ★ EPUB 3.0 &amp; 2.0
        </span>
      </div>

      {/* Main Terminal/Reader Box */}
      <motion.div
        initial={{ opacity: 0, y: 35, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={neoSpring}
        className="bg-card border-[3px] border-border shadow-hard-xl overflow-hidden"
      >
        {/* Top Control Bar */}
        <div className="bg-secondary border-b-2 border-border px-4 py-2.5 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-accent-coral border border-border" />
            <div className="w-3 h-3 bg-accent-yellow border border-border" />
            <div className="w-3 h-3 bg-accent border border-border" />
            <span className="font-[family-name:var(--font-geist-mono)] text-xs font-bold text-foreground ml-2 hidden sm:inline-block">
              EPUB_TRANSLATOR // PREVIEW
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-background border border-border px-2 py-0.5 text-[10px] font-[family-name:var(--font-geist-mono)] font-bold uppercase text-foreground">
              <span className="w-2 h-2 rounded-none bg-accent inline-block animate-pulse" />
              <span>LIVE PIPELINE</span>
            </div>
            <button
              onClick={handleNext}
              aria-label="Switch Sample"
              className="p-1 hover:bg-background border border-border transition-colors active:translate-x-0.5 active:translate-y-0.5"
              title="Next Sample"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-foreground ${
                  isTranslating ? "animate-spin" : ""
                }`}
              />
            </button>
          </div>
        </div>

        {/* EPUB Meta Subheader */}
        <div className="border-b-2 border-border px-4 py-2 bg-background flex flex-wrap items-center justify-between text-xs gap-2 font-[family-name:var(--font-geist-mono)]">
          <div className="flex items-center gap-2 text-foreground font-semibold">
            <FileText className="h-3.5 w-3.5 text-primary" />
            <span className="truncate max-w-[200px] sm:max-w-none">
              {snippet.bookTitle}
            </span>
          </div>
          <div className="flex items-center gap-3 text-muted-foreground text-[11px]">
            <span>{snippet.chapter}</span>
            <span className="bg-primary text-primary-foreground px-1.5 py-0.2 border border-border font-bold text-[10px]">
              {snippet.genre}
            </span>
          </div>
        </div>

        {/* Content Comparison Grid */}
        <div className="p-4 sm:p-5 space-y-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={snippet.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.18 }}
              className="space-y-4"
            >
              {/* Source (English) */}
              <div className="bg-secondary/60 border-2 border-border p-3.5 relative">
                <div className="flex items-center justify-between mb-1.5 border-b border-border/40 pb-1">
                  <span className="font-[family-name:var(--font-geist-mono)] text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    SOURCE [EN] // {snippet.xmlTag}
                  </span>
                  <span className="text-[10px] font-[family-name:var(--font-geist-mono)] text-muted-foreground">
                    ORIGINAL
                  </span>
                </div>
                <h4 className="font-extrabold text-xs uppercase tracking-wide text-foreground mb-1">
                  {snippet.originalChapter}
                </h4>
                <p className="text-xs sm:text-sm text-foreground/80 leading-relaxed italic">
                  &ldquo;{snippet.originalText}&rdquo;
                </p>
              </div>

              {/* Translation Arrow & Status */}
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <div className="h-px w-8 sm:w-16 bg-border" />
                  <span className="font-[family-name:var(--font-geist-mono)] text-[10px] font-extrabold uppercase tracking-widest text-primary flex items-center gap-1">
                    TRANSLATING <ArrowRight className="h-3 w-3" />
                  </span>
                  <div className="h-px w-8 sm:w-16 bg-border" />
                </div>
                <span className="font-[family-name:var(--font-geist-mono)] text-[10px] text-muted-foreground">
                  XML HIERARCHY: OK
                </span>
              </div>

              {/* Target (Indonesian) */}
              <div className="bg-primary/10 border-2 border-border p-3.5 relative">
                <div className="flex items-center justify-between mb-1.5 border-b border-border/40 pb-1">
                  <span className="font-[family-name:var(--font-geist-mono)] text-[10px] font-bold text-primary uppercase tracking-wider">
                    TARGET [ID] // {snippet.xmlTag}
                  </span>
                  <span className="bg-accent text-accent-foreground border border-border px-1.5 py-0.2 text-[9px] font-bold font-[family-name:var(--font-geist-mono)]">
                    FORMAT INTACT ✓
                  </span>
                </div>
                <h4 className="font-extrabold text-xs uppercase tracking-wide text-foreground mb-1">
                  {snippet.translatedChapter}
                </h4>
                <p className="text-xs sm:text-sm text-foreground font-medium leading-relaxed">
                  &ldquo;{snippet.translatedText}&rdquo;
                </p>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Quick interactive dots */}
          <div className="flex items-center justify-between pt-1 border-t-2 border-border">
            <div className="flex gap-1.5">
              {SNIPPETS.map((s, idx) => (
                <button
                  key={s.id}
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-2 transition-all border border-border ${
                    currentIndex === idx
                      ? "w-7 bg-primary"
                      : "w-2 bg-secondary hover:bg-muted-foreground"
                  }`}
                  aria-label={`Select sample ${idx + 1}`}
                />
              ))}
            </div>

            <span className="font-[family-name:var(--font-geist-mono)] text-[10px] text-muted-foreground uppercase">
              Click dots or rotate sample
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
