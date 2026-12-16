import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ContactSection } from "@/components/ContactSection";
import { PageHero, CTABand } from "@/components/page/blocks";
import { AllReviews } from "@/components/AllReviews";
import { pageMetadata, JsonLd, breadcrumbJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "All Reviews — Every Yelp and LinkedIn Review",
  description:
    "Every review of the team behind 4A Solar in one place: Yelp reviews from our earlier solar work in San Diego and LinkedIn recommendations from clients, students and engineers.",
  path: "/testimonials/all",
  image: "/images/photos/gable-roof-solar.jpg",
});

export default function AllReviewsPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Testimonials", path: "/testimonials" },
          { name: "All reviews", path: "/testimonials/all" },
        ])}
      />
      <SiteHeader />
      <main id="main">
        <PageHero
          eyebrow="All reviews"
          title={["Every review,", "in one place."]}
          intro="Yelp reviews from our team's earlier solar work in San Diego, and LinkedIn recommendations from the clients, students and engineers who have worked with our founder."
          image="/images/photos/gable-roof-solar.jpg"
          imageAlt="Solar panels under a blue sky"
          crumbs={[
            { name: "Testimonials", href: "/testimonials" },
            { name: "All reviews", href: "/testimonials/all" },
          ]}
        />
        <section className="section" style={{ background: "#eee8e2" }}>
          <div className="wrap">
            <AllReviews />
          </div>
        </section>
        <section style={{ background: "#ffffff", paddingTop: 96 }}>
          <CTABand title="Join our five-star customers." body="Get a free, no-pressure solar consultation with our team." />
        </section>
        <ContactSection />
      </main>
      <SiteFooter />
    </>
  );
}
