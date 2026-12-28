import { HelpCircle } from "lucide-react";
import { NeoReveal, NeoStaggerContainer, NeoStaggerItem } from "./NeoMotion";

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

export function LandingFaq() {
  return (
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
  );
}
