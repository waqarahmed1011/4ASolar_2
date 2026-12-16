import { HubPage, type HubCard } from "@/components/page/HubPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Solar Services in Chicago",
  description: "Residential and commercial solar, batteries, EV chargers, maintenance, repairs, and panel removal and reinstallation from a NABCEP-certified team in Chicago.",
  path: "/services",
  image: "/images/photos/crew-lifting-panel.jpg",
});

const photo = (f: string) => `/images/photos/${f}.jpg`;
const CARDS: HubCard[] = [
  { title: "Residential", href: "/residential", body: "A home system sized from your actual electric bills and roof.", image: photo("blue-house-solar"), imageAlt: "Blue house with rooftop solar" },
  { title: "Commercial", href: "/commercial", body: "Bring down energy and peak demand costs for your business.", image: photo("commercial-crew"), imageAlt: "Crew installing solar on a flat commercial roof" },
  { title: "Non-Profits", href: "/non-profits", body: "Solar for churches, schools and community organizations.", image: photo("roof-full-array"), imageAlt: "Large rooftop solar array from above" },
  { title: "Batteries & Energy Storage", href: "/batteries", body: "Keep the lights on in an outage and use your solar at night.", image: photo("battery-wall"), imageAlt: "Home battery on a brick wall" },
  { title: "EV Chargers", href: "/ev-chargers", body: "Level 2 charging for homes, businesses and shared parking.", image: photo("ev-wall-chargers"), imageAlt: "Electric car charging from a wall charger" },
  { title: "Maintenance Service", href: "/maintenance", body: "Inspections, cleaning and upgrades that protect your output.", image: photo("maintenance-squeegee"), imageAlt: "Solar panel being cleaned" },
  { title: "Solar Panel Repair", href: "/solar-panel-repair", body: "We find the fault and fix it, whoever installed the system.", image: photo("repair-drill"), imageAlt: "Technician repairing a rooftop solar panel" },
  { title: "Roof Repair", href: "/roof-repair", body: "Leaks, storm damage and roofs that need work before solar.", image: photo("roof-nailing"), imageAlt: "Roofer nailing shingles" },
  { title: "Removal & Reinstallation", href: "/removal-reinstallation", body: "Panels off for your new roof, then back on and tested.", image: photo("installer-close"), imageAlt: "Installer fastening a solar panel" },
].map((c) => ({ ...c, action: "Learn more" }));

export default function ServicesPage() {
  return (
    <HubPage
      name="Services"
      path="/services"
      hero={{
        title: ["Everything solar,", "from one team."],
        intro: "Design, installation, storage, charging and repair, led by an electrical engineer with 15+ years in solar.",
        image: "/images/photos/crew-lifting-panel.jpg",
        imageAlt: "Two installers lifting a solar panel into place",
      }}
      heading="Choose a service to learn more"
      cards={CARDS}
      cta={{ title: "Not sure which one you need?", body: "Tell us what you're trying to do and we'll point you to the right place." , cta: { label: "Contact us", href: "/contact" } }}
    />
  );
}
