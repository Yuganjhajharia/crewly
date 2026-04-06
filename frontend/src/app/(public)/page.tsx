import { IntroAnimationSection } from "@/components/sections/IntroAnimationSection";
import { HeroSection } from "@/components/sections/Hero";
import { TrustedBySection } from "@/components/sections/TrustedBySection";
import { RoleSplitSection } from "@/components/sections/RoleSplitSection";
import { HowItWorksSection } from "@/components/sections/HowItWorks";
import { FeaturesSection } from "@/components/sections/Features";
import { IndustriesSection } from "@/components/sections/IndustriesSection";
import { StatsSection } from "@/components/sections/Stats";
import { TestimonialsSection } from "@/components/sections/Testimonials";
import { CTASection } from "@/components/sections/CtaSection";

export default function HomePage() {
  return (
    <div className="relative">
      <IntroAnimationSection />
      <HeroSection />
      <TrustedBySection />
      <RoleSplitSection />
      <StatsSection />
      <HowItWorksSection />
      <FeaturesSection />
      <IndustriesSection />
      <TestimonialsSection />
      <CTASection />
    </div>
  );
}
