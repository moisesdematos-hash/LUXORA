import { LandingNav } from "@/components/landing/LandingNav";
import { LandingHero } from "@/components/landing/LandingHero";
import { LandingShowcase } from "@/components/landing/LandingShowcase";
import { LandingWorkflow } from "@/components/landing/LandingWorkflow";
import { LandingConceptsAndAudience } from "@/components/landing/LandingConceptsAndAudience";
import { LandingPricingAndFaq } from "@/components/landing/LandingPricingAndFaq";
import { LandingFooter } from "@/components/landing/LandingFooter";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F6F3ED] text-[#171717] scroll-smooth">
      <LandingNav />
      <main>
        <LandingHero />
        <LandingShowcase />
        <LandingWorkflow />
        <LandingConceptsAndAudience />
        <LandingPricingAndFaq />
      </main>
      <LandingFooter />
    </div>
  );
}
