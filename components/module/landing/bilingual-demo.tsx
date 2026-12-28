"use client";

import { useState } from "react";
import { NeoReveal } from "./NeoMotion";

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

export function BilingualDemo() {
  const [activeSampleIndex, setActiveSampleIndex] = useState(0);
  const activeSample = SAMPLES[activeSampleIndex];

  return (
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
  );
}
