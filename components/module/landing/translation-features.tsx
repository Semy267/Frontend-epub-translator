import {
  BookmarkCheck,
  Check,
  CheckSquare,
  Cpu,
  FileCheck,
  FileCode2,
  Sparkles,
} from "lucide-react";
import {
  NeoCardMotion,
  NeoReveal,
  NeoStaggerContainer,
  NeoStaggerItem,
} from "./NeoMotion";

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

export function TranslationFeatures() {
  return (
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
  );
}
