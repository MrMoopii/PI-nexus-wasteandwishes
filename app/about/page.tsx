import PageLoadingWrapper from "@/components/PageLoadingWrapper";
import AnimatedCounter from "./_components/animated-counter";
import {
  AboutCTASection,
  AboutFactsSection,
  AboutHeroSection,
  AboutPillarsSection,
  AboutStorySection,
  AboutVisionMissionSection,
} from "./_components/about-sections";

export default function Home() {
  return (
    <PageLoadingWrapper>
      <div className="relative min-h-screen bg-(--hx-canvas) text-(--hx-ink) font-(family-name:--font-plus-jakarta-sans) selection:bg-(--hx-accent)/20 selection:text-(--hx-accent-dark) overflow-hidden">
        {/* Ambient gradient washes matching Helix Drift */}
        <div aria-hidden="true" className="hx-ambient-wash">
          <div className="hx-ambient-blob-1" />
          <div className="hx-ambient-blob-2" />
          <div className="hx-ambient-blob-3" />
        </div>

        <div className="relative z-10">
          <AboutHeroSection />
          <AboutStorySection />
          <AboutPillarsSection />
          <AboutVisionMissionSection />
          <AboutFactsSection />
          <AboutCTASection />
        </div>
      </div>
    </PageLoadingWrapper>
  );
}

export { AnimatedCounter };