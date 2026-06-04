import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { HeroSection } from "@/components/landing/hero-section";
import { FeaturesSection } from "@/components/landing/features-section";
import { InterviewTypesSection } from "@/components/landing/interview-types-section";
import { AICapabilitiesSection } from "@/components/landing/ai-capabilities-section";
import { CTASection } from "@/components/landing/cta-section";

export default function Home() {
  return (
    <>
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <InterviewTypesSection />
      <AICapabilitiesSection />
      <CTASection />
      <Footer />
    </>
  );
}
