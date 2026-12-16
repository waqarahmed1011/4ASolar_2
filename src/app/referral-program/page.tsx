import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { StepForm } from "@/components/forms/StepForm";
import { PageHero, Process } from "@/components/page/blocks";
import { Reveal } from "@/components/motion/Reveal";
import { JsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Referral Program: Refer a Friend, Get $500",
  description: "Refer a friend, family member or neighbor to 4A Solar and get a $500 check once their solar system is installed and paid in full.",
  path: "/referral-program",
  image: "/images/photos/roof-full-array.jpg",
});

export default function ReferralProgramPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Company", path: "/company" }, { name: "Referral Program", path: "/referral-program" }])} />
      <SiteHeader />
      <main id="main">
        <PageHero
          eyebrow="4A Solar Referral Program"
          title={["Refer a friend", "and get $500!"]}
          intro="Know someone who'd love a smaller electric bill? Introduce us, and we'll thank you with a check when they go solar."
          image="/images/photos/roof-full-array.jpg"
          imageAlt="Aerial view of a home with a full roof of solar panels"
          crumbs={[{ name: "Company", href: "/company" }, { name: "Referral Program", href: "/referral-program" }]}
          primaryCta={{ label: "Make a referral", href: "#contact" }}
        />
        <Process
          title={["How the referral", "program works."]}
          steps={[
            { title: "Tell us who", body: "Complete the form below with your details and theirs." },
            { title: "We follow up", body: "Our team contacts them directly and makes sure you get the credit." },
            { title: "They go solar", body: "We design and install their system." },
            { title: "You get $500", body: "We mail you a check once their system is installed and paid in full." },
          ]}
        />
        <section className="section" id="contact" style={{ background: "#eee8e2" }}>
          <div className="wrap rf-grid">
            <div className="rf-side">
              <h2 className="h-section" style={{ color: "#1f1e1e" }}>
                Spread the <span style={{ color: "#9f908d" }}>benefits of solar.</span>
              </h2>
              <p className="lead" style={{ marginTop: 18 }}>
                If you refer a friend, family member, neighbor or acquaintance to 4A Solar, we will pay you $500 if they go solar with us.
              </p>
              <Reveal variant="image" className="rf-img">
                <Image src="/images/photos/aerial-home-pool.jpg" alt="Aerial view of a home with rooftop solar" fill quality={90} sizes="(max-width: 1024px) 100vw, 45vw" style={{ objectFit: "cover" }} />
              </Reveal>
              <p style={{ marginTop: 24, fontSize: 17, color: "#4a4645", lineHeight: 1.6 }}>
                Looking into solar for yourself? <Link href="/book" style={{ color: "#c93c1e", textDecoration: "underline", textUnderlineOffset: 3 }}>Reserve a free consultation</Link>.
              </p>
            </div>
            <div style={{ minWidth: 0 }}>
              <StepForm form="referral" />
              <p className="rf-terms">
                Terms and conditions: The Customer Referral Program is subject to change at any time. A successful referral is
                when a solar system has been installed and the customer has paid in full. To qualify for a bonus, the referred
                customer must be new to 4A Solar.
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
      <style>{`
        .rf-grid { display: grid; grid-template-columns: 1fr 1.1fr; gap: clamp(36px, 5vw, 80px); align-items: start; }
        .rf-side { min-width: 0; }
        .rf-img { position: relative; aspect-ratio: 3 / 2; border-radius: 20px; overflow: hidden; margin-top: 32px; }
        .rf-terms { font-size: 14px; line-height: 1.55; color: #5a5453; margin-top: 20px; }
        @media (max-width: 1024px) { .rf-grid { grid-template-columns: 1fr; } }
      `}</style>
    </>
  );
}
