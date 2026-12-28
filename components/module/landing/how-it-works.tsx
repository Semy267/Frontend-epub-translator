import { NeoReveal } from "./NeoMotion";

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

export function HowItWorks() {
  return (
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
  );
}
