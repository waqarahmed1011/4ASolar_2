import { SiteHeader } from "@/components/SiteHeader";
import { HeroSection } from "@/components/HeroSection";
import { NABCEPBar } from "@/components/NABCEPBar";
import { ContactSection } from "@/components/ContactSection";
import { ItemsSlider } from "@/components/ItemsSlider";
import { StatisticsSection } from "@/components/StatisticsSection";
import { IllinoisShinesSection } from "@/components/IllinoisShinesSection";
import { ILSFASection } from "@/components/ILSFASection";
import { BrandPromiseSection } from "@/components/BrandPromiseSection";
import { SavingsCalculator } from "@/components/SavingsCalculator";
import { MapSection } from "@/components/MapSection";
import { HighlighterServices } from "@/components/HighlighterServices";
import { ProjectsSlider } from "@/components/ProjectsSlider";
import { HomeFAQ } from "@/components/HomeFAQ";
import { LatestNews } from "@/components/LatestNews";
import { SiteFooter } from "@/components/SiteFooter";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <HeroSection />
        <NABCEPBar />
        <ContactSection />
        <ItemsSlider />
        <StatisticsSection />
        <SavingsCalculator />
        <IllinoisShinesSection />
        <ILSFASection />
        <BrandPromiseSection />
        <HighlighterServices />
        <ProjectsSlider />
        <MapSection />
        <HomeFAQ />
        <LatestNews />
      </main>
      <SiteFooter />
    </>
  );
}
