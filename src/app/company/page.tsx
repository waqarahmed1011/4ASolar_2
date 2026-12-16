import { HubPage } from "@/components/page/HubPage";
import { pageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Our Company",
  description: "Meet 4A Solar: a locally owned, engineer-led solar company in Chicago. See our projects, reviews, careers, service area and referral program.",
  path: "/company",
  image: "/images/photos/commercial-rooftop-sunset.jpg",
});

export default function CompanyPage() {
  return (
    <HubPage
      name="Company"
      path="/company"
      hero={{
        title: ["Engineer-led.", "Locally owned."],
        intro: "4A Solar is led by engineers, with 100+ systems installed and 200+ solar professionals trained.",
        image: "/images/photos/commercial-rooftop-sunset.jpg",
        imageAlt: "Two installers on a rooftop array at sunset",
      }}
      heading="Get to know us"
      cards={[
        { title: "About Us", href: "/about", image: "/images/photos/crew-three-installers.jpg", imageAlt: "Three installers fitting a panel on a roof", body: "Our story, our certifications and how we work.", action: "Meet the team" },
        { title: "Projects", href: "/projects", image: "/images/photos/commercial-rooftop-sunset.jpg", imageAlt: "Crew on a commercial solar roof at sunset", body: "Case studies and photos from past installations.", action: "See projects" },
        { title: "Testimonials", href: "/testimonials", image: "/images/photos/brick-home-solar.jpg", imageAlt: "Home with a finished rooftop solar system", body: "What customers and colleagues say about working with us.", action: "Read reviews" },
        { title: "Jobs / Careers", href: "/careers", image: "/images/photos/crew-lifting-panel.jpg", imageAlt: "Two installers lifting a solar panel", body: "Open roles, including installer trainee positions.", action: "See open roles" },
        { title: "Service Area", href: "/service-area", image: "/images/photos/chicago-aerial.jpg", imageAlt: "Chicago lakefront from above", body: SITE.areaSummary, action: "See where we work" },
        { title: "Referral Program", href: "/referral-program", image: "/images/photos/gable-roof-solar.jpg", imageAlt: "Neighborhood home with rooftop solar", body: "Get $500 when someone you refer goes solar with us.", action: "Refer a friend" },
      ]}
      cta={{ title: "Want to work with us?", body: "Tell us about your home or building and we'll take it from there." }}
    />
  );
}
