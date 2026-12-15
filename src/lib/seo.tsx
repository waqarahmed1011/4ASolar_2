import type { Metadata } from "next";
import { SITE } from "@/lib/site";

const DEFAULT_OG = "/images/stock/installer-roof.jpg";

interface PageMetaInput {
  title: string;
  description: string;
  path: string;
  image?: string;
}

/** Consistent per-page metadata: title, description, canonical, Open Graph and Twitter. */
export function pageMetadata({ title, description, path, image = DEFAULT_OG }: PageMetaInput): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} | ${SITE.name}`,
      description,
      url: path,
      siteName: SITE.name,
      locale: "en_US",
      type: "website",
      images: [{ url: image, width: 2000, height: 1333, alt: title }],
    },
    twitter: { card: "summary_large_image", title: `${title} | ${SITE.name}`, description, images: [image] },
  };
}

export function localBusinessJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "Electrician", "HomeAndConstructionBusiness"],
    "@id": `${SITE.url}/#business`,
    name: SITE.name,
    slogan: SITE.tagline,
    url: SITE.url,
    logo: `${SITE.url}/images/4asolar-logo.png`,
    image: `${SITE.url}${DEFAULT_OG}`,
    telephone: "+1-773-502-1529",
    email: SITE.email,
    description:
      "Engineer-led solar installer based in Chicago, IL. Residential, commercial and non-profit solar, battery storage, EV chargers, maintenance, solar panel repair and roof remove-and-reinstall. Serving Chicagoland, Wisconsin, Indiana and Michigan.",
    address: { "@type": "PostalAddress", addressLocality: "Chicago", addressRegion: "IL", addressCountry: "US" },
    areaServed: [
      { "@type": "City", name: "Chicago" },
      { "@type": "AdministrativeArea", name: "Chicagoland" },
      { "@type": "State", name: "Illinois" },
      { "@type": "State", name: "Wisconsin" },
      { "@type": "State", name: "Indiana" },
      { "@type": "State", name: "Michigan" },
    ],
    openingHoursSpecification: [
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:00", closes: "18:00" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "09:00", closes: "15:00" },
    ],
    founder: {
      "@type": "Person",
      name: "Muqheet \"Sam\" Syed",
      jobTitle: "Founder & Electrical Engineer",
      hasCredential: [
        "NABCEP Certified PV Installation Professional",
        "NABCEP Certified PV System Inspector",
        "NABCEP Certified PV Technical Sales",
        "ETA Certified PV Installer",
      ],
    },
    hasCredential: { "@type": "EducationalOccupationalCredential", credentialCategory: "license", name: `Electrical License #${SITE.license}` },
    knowsAbout: ["Solar PV design", "Battery energy storage", "EV charger installation", "Illinois Shines", "Net metering", "Solar repair"],
  };
}

export function faqJsonLd(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function serviceJsonLd(name: string, description: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    url: `${SITE.url}${path}`,
    provider: { "@id": `${SITE.url}/#business` },
    areaServed: ["Chicagoland", "Illinois", "Wisconsin", "Indiana", "Michigan"],
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${SITE.url}${it.path}` })),
  };
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // JSON-LD must be injected as raw JSON
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
