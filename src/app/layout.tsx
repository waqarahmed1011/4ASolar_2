import type { Metadata, Viewport } from "next";
import { Source_Sans_3 } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/site";
import { JsonLd, localBusinessJsonLd } from "@/lib/seo";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { MobileCTA } from "@/components/MobileCTA";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { Analytics } from "@/components/Analytics";
import { BadgeLightbox } from "@/components/BadgeLightbox";

const sourceSans = Source_Sans_3({
  variable: "--font-source-sans",
  subsets: ["latin"],
  weight: ["300", "400", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const description =
  "Cut your energy bills with engineer-led solar, proudly serving Chicago and surrounding areas. Residential, commercial & non-profit solar, batteries, EV chargers, repairs and roof remove-and-reinstall. NABCEP certified · Illinois Shines participating contractor. Free quotes.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "4A Solar | Chicago Solar Installer — Keep It Simple",
    template: "%s | 4A Solar",
  },
  description,
  applicationName: SITE.name,
  keywords: [
    "Chicago solar installer",
    "Chicagoland solar panels",
    "Illinois Shines installer",
    "solar battery storage Chicago",
    "EV charger installation Chicago",
    "solar panel repair Illinois",
    "commercial solar Illinois",
    "NABCEP certified installer",
  ],
  alternates: { canonical: "/" },
  icons: { icon: "/images/brand_assets/favicon.png", apple: "/images/brand_assets/favicon.png" },
  openGraph: {
    title: "4A Solar | Chicago Solar Installer — Keep It Simple",
    description,
    url: "/",
    siteName: SITE.name,
    locale: "en_US",
    type: "website",
    images: [{ url: "/images/photos/installer-sunny-roof.jpg", width: 2000, height: 1500, alt: "4A Solar installer on a residential roof" }],
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
  formatDetection: { telephone: true, email: true },
};

export const viewport: Viewport = {
  themeColor: "#08426E",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-US" className={`${sourceSans.variable} h-full`}>
      <body className="min-h-full flex flex-col antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[2000] focus:bg-white focus:px-4 focus:py-2 focus:rounded-full">
          Skip to content
        </a>
        <JsonLd data={localBusinessJsonLd()} />
        <SmoothScroll />
        {children}
        <MobileCTA />
        <ChatWidget />
        <Analytics />
        <BadgeLightbox />
      </body>
    </html>
  );
}
