import { LandingHero } from "@/components/module/landing/landing-hero";
import { BilingualDemo } from "@/components/module/landing/bilingual-demo";
import { TranslationFeatures } from "@/components/module/landing/translation-features";
import { HowItWorks } from "@/components/module/landing/how-it-works";
import { LandingFaq } from "@/components/module/landing/landing-faq";
import { LandingCta } from "@/components/module/landing/landing-cta";
import { AppShell } from "@/components/shared/layout/app-shell";

export default function LandingPage() {
  return (
    <AppShell>
      <main className="min-h-screen pt-16 overflow-hidden">
        <LandingHero />
        <BilingualDemo />
        <TranslationFeatures />
        <HowItWorks />
        <LandingFaq />
        <LandingCta />
      </main>
    </AppShell>
  );
}
