// Content for the service pages. Core copy comes from the client's website content document.

import type { FAQItem } from "@/components/page/FAQ";
import type { FormKey } from "@/content/forms";
import type { Feature } from "@/components/page/blocks";

export interface ServicePageData {
  slug: string;
  navLabel: string;
  metaTitle: string;
  metaDescription: string;
  hero: { eyebrow: string; title: [string, string]; intro: string; image: string; imageAlt: string };
  intro: { title: [string, string]; paragraphs: string[]; bullets?: string[]; image: string; imageAlt: string };
  features: { eyebrow: string; title: [string, string]; intro?: string; items: Feature[]; columns?: 2 | 3 | 4 };
  process: { title: string; body: string }[];
  secondary?: { eyebrow?: string; title: [string, string]; paragraphs: string[]; bullets?: string[]; image: string; imageAlt: string };
  stats?: { v: string; l: string }[];
  calculator?: boolean;
  /** Which request form the page ends with. Defaults to the quote form. */
  form?: FormKey;
  /** Show the interactive home walkthrough. */
  home?: boolean;
  /** Show the interactive business energy model, starting on this building type. */
  business?: "office" | "warehouse" | "community" | "restaurant";
  faqs: FAQItem[];
  related: string[];
  cta: { title: string; body: string };
}

const STANDARD_STATS = [
  { v: "15+", l: "Years designing & installing solar" },
  { v: "100+", l: "Solar PV systems installed" },
  { v: "200+", l: "Solar professionals trained" },
  { v: "100%", l: "Five-star customer satisfaction" },
];

export const SERVICES: Record<string, ServicePageData> = {
  residential: {
    slug: "residential",
    home: true,
    navLabel: "Residential Solar",
    metaTitle: "Residential Solar Installation in Chicago & Chicagoland",
    metaDescription:
      "Custom home solar systems for Chicagoland homeowners, designed by a NABCEP-certified electrical engineer. Lower your ComEd bill, add battery backup and earn Illinois Shines incentives.",
    hero: {
      eyebrow: "Residential solar",
      title: ["Bring the power of", "the sun home."],
      intro:
        "Custom solar PV systems for Chicagoland homes — engineered around your actual usage and roof, so you save more and never pay for panels you don't need.",
      image: "/images/photos/crew-lifting-panel.jpg",
      imageAlt: "Installer mounting a solar panel on a home in Chicagoland",
    },
    intro: {
      title: ["Every home is unique.", "So is every system we design."],
      paragraphs: [
        "Welcome to 4A Solar, where we bring the power of the sun into your home. We specialize in residential solar PV (photovoltaic) systems that help homeowners reduce their electricity bills and carbon footprint — and our mission is to make solar accessible, affordable and easy to live with.",
        "From consultation and design to installation and maintenance, our team handles every step so your switch to solar is seamless, with peace of mind and long-term savings built in.",
      ],
      bullets: [
        "System sized from your real utility bills — no oversizing",
        "Designed and reviewed by an electrical engineer",
        "Illinois Shines REC incentives and ComEd rebates handled for you",
        "Battery-ready designs for backup power",
      ],
      image: "/images/photos/blue-house-solar.jpg",
      imageAlt: "Modern home at dusk",
    },
    features: {
      eyebrow: "Why homeowners choose 4A Solar",
      title: ["Solar that's built to", "perform — and to last."],
      items: [
        { title: "Lower electric bills", body: "Generate your own clean power and cut what you buy from ComEd, with savings that grow as utility rates rise." },
        { title: "Increase home value", body: "High-quality, owned solar systems are an upgrade buyers value — and they make your home more energy efficient." },
        { title: "Engineering, not sales quotas", body: "Our founder spent 10 years as a Senior Electrical Engineer at Motorola. Your system is sized on the math, not on a commission." },
        { title: "Premium equipment", body: "Tier-one panels, inverters and racking selected for Illinois winters, snow loads and long-term reliability." },
        { title: "Backup-ready", body: "Pair your system with Tesla Powerwall, Enphase or other batteries to keep the lights on during outages." },
        { title: "We stay with you", body: "Monitoring, maintenance and repairs from the same team that designed your system — long after install day." },
      ],
    },
    process: [
      { title: "Free consultation", body: "We review your bills, goals and roof — online or at your home. No pressure, no scripts." },
      { title: "Custom design", body: "We engineer a system and plan set sized to your usage, with a clear savings breakdown." },
      { title: "Permits & incentives", body: "We handle permits, utility interconnection, Illinois Shines and ComEd rebate paperwork." },
      { title: "Install & power on", body: "A clean, professional install — then we test, commission and walk you through your monitoring app." },
    ],
    stats: STANDARD_STATS,
    calculator: true,
    faqs: [
      { q: "How much can solar save me in Chicagoland?", a: "It depends on your usage, roof orientation, shading and utility rate. Most of our homeowners offset a large share of their ComEd bill. Use the savings calculator on this page for a quick estimate, then we'll run a free engineering analysis on your real bills." },
      { q: "Is the federal solar tax credit still available for homeowners?", a: "The 30% federal residential clean energy credit (Section 25D) ended for homeowner-owned systems installed after December 31, 2025. Illinois incentives — Illinois Shines REC payments and ComEd's distributed generation rebate — are still available and can significantly reduce your net cost. We'll show you exactly what you qualify for." },
      { q: "Does solar work in Illinois winters?", a: "Yes. Solar panels produce power from light, not heat, and actually run more efficiently in cold temperatures. Snow typically slides off tilted panels quickly. Chicagoland systems produce roughly 1,100–1,300 kWh per kW of panels each year." },
      { q: "How long does installation take?", a: "Installation itself usually takes one to three days. The full timeline — design, permits and utility approval — is typically several weeks. We keep you updated at every step." },
      { q: "What if my roof needs replacing?", a: "We'll assess your roof during the consultation. If it's near the end of its life, our team can handle the roof work or coordinate with your roofer before installing — it's cheaper than removing panels later." },
    ],
    related: ["batteries", "ev-chargers", "maintenance"],
    cta: { title: "Ready to see your home's solar potential?", body: "Get a free, no-pressure consultation and a custom design from a NABCEP-certified engineer." },
  },

  commercial: {
    slug: "commercial",
    business: "office",
    navLabel: "Commercial Solar",
    metaTitle: "Commercial Solar Installation for Illinois Businesses",
    metaDescription:
      "Fifteen years of commercial solar PV design and installation. Reduce operating costs with custom systems for offices, retail, gas stations, hotels, restaurants and more across Chicagoland.",
    hero: {
      eyebrow: "Commercial solar",
      title: ["Lower operating costs.", "Power your brand."],
      intro:
        "Fifteen years of proven commercial solar PV design and installation — customized systems that drive down energy costs, improve sustainability and deliver a strong return.",
      image: "/images/photos/commercial-crew.jpg",
      imageAlt: "Commercial rooftop solar array at sunset",
    },
    intro: {
      title: ["Built around how", "your business uses energy."],
      paragraphs: [
        "4A Solar brings fifteen years of proven commercial solar PV design and installation experience. We've helped businesses and organizations reduce their electric bills with customized solar solutions that drive down energy costs, improve sustainability and strengthen your brand's commitment to environmental responsibility.",
        "We understand the unique energy demands of commercial enterprises. Our team evaluates, designs, installs and maintains solar PV systems tailored to your operational needs — whether you're powering a small business, an office building, a large facility or a multi-unit site.",
      ],
      image: "/images/photos/installer-commercial.jpg",
      imageAlt: "Solar array beside a commercial building",
    },
    features: {
      eyebrow: "Who we've built for",
      title: ["Dozens of commercial systems.", "Every kind of business."],
      intro: "We have designed and installed solar PV systems for a wide range of commercial properties, including:",
      columns: 4,
      items: [
        { title: "Office buildings", body: "Rooftop systems that offset daytime office loads." },
        { title: "Medical offices", body: "Reliable, predictable energy costs for clinics and practices." },
        { title: "Gas stations & c-stores", body: "Canopy and rooftop solar for 24/7 operations." },
        { title: "Banquet halls & hotels", body: "Offset high lighting and HVAC loads." },
        { title: "Restaurants", body: "Cut costs on energy-hungry kitchens and refrigeration." },
        { title: "Laundromats & car washes", body: "Solar sized for heavy daytime equipment use." },
        { title: "Churches & non-profits", body: "Mission-aligned energy with special incentive pathways." },
        { title: "Community pool houses", body: "Seasonal-load designs that make every kWh count." },
      ],
    },
    secondary: {
      eyebrow: "The business case",
      title: ["A smart investment", "with measurable returns."],
      paragraphs: [
        "Commercial solar turns a volatile monthly expense into a predictable, long-term asset. Eligible projects may qualify for the federal Investment Tax Credit (for systems placed in service by the end of 2027), accelerated depreciation (MACRS), Illinois Shines REC payments and ComEd rebates.",
        "We model your interval data, rate class and demand charges, and we can add battery storage for peak demand shaving — so you know the financial return before you commit.",
      ],
      bullets: ["Detailed ROI and payback modeling", "Peak demand shaving with commercial storage", "Complete solar plan sets for permitting", "Ongoing O&M and monitoring"],
      image: "/images/photos/panels-trees.jpg",
      imageAlt: "Rows of dark solar panels on a low roof with trees behind",
    },
    process: [
      { title: "Energy assessment", body: "We review utility bills, interval data, rate class and site conditions." },
      { title: "Engineering & ROI", body: "Custom design, production model and financial analysis tailored to your goals." },
      { title: "Permits & interconnection", body: "Plan sets, permits, utility interconnection and incentive applications — handled." },
      { title: "Install & maintain", body: "Professional installation, commissioning, monitoring and ongoing operations & maintenance." },
    ],
    stats: STANDARD_STATS,
    calculator: true,
    faqs: [
      { q: "Can my business still get the federal solar tax credit?", a: "Commercial projects may still qualify for the Section 48E Investment Tax Credit. Under current law, solar projects that did not begin construction by July 4, 2026 generally must be placed in service by December 31, 2027. Timing matters — talk to us early and confirm specifics with your tax advisor." },
      { q: "What size system does my business need?", a: "We size systems from your actual consumption, roof or site area and demand profile. We'll show you options — from offsetting a portion of your load to maximizing your available space." },
      { q: "Will installation disrupt my operations?", a: "We plan installations around your business hours and keep disruption to a minimum. Most electrical tie-ins require only a brief, scheduled shutdown." },
      { q: "Do you offer battery storage for businesses?", a: "Yes. Commercial energy storage for peak demand shaving uses different battery systems and software than residential storage. We'll evaluate whether storage improves your return." },
    ],
    related: ["non-profits", "ev-chargers", "batteries"],
    cta: { title: "Let's put your roof to work.", body: "Request a free commercial solar assessment and ROI analysis." },
  },

  "non-profits": {
    slug: "non-profits",
    business: "community",
    navLabel: "Solar for Non-Profits",
    metaTitle: "Solar for Non-Profits, Churches & Community Organizations",
    metaDescription:
      "Mission-aligned solar for Illinois non-profits, churches, schools and community organizations. Unique incentive pathways, Illinois Solar for All and Illinois Shines expertise.",
    hero: {
      eyebrow: "Non-profit solar",
      title: ["Put more of your budget", "toward your mission."],
      intro:
        "Non-profit organizations have access to Illinois solar incentives and funding pathways that for-profit entities can't use. We help you structure the project to maximize every available dollar.",
      image: "/images/photos/commercial-rooftop-sunset.jpg",
      imageAlt: "Two solar technicians reviewing a large flat-roof solar array at sunset",
    },
    intro: {
      title: ["Clean energy that", "serves your community."],
      paragraphs: [
        "Churches, schools, community centers and charitable organizations across Chicagoland are using solar to lower operating costs and demonstrate their values. We've designed and installed systems for churches, non-profit organizations and community pool houses.",
        "Because non-profits don't have a federal tax liability, project structure matters. We'll walk your board through ownership options, Illinois Shines REC payments, Illinois Solar for All eligibility and grant opportunities.",
      ],
      bullets: ["Board-ready proposals and savings reports", "Illinois Solar for All and Illinois Shines expertise", "Grant and funding pathway guidance", "Community and education opportunities"],
      image: "/images/photos/installer-commercial.jpg",
      imageAlt: "Technician installing panels on a large commercial solar array",
    },
    features: {
      eyebrow: "What we help with",
      title: ["Every dollar saved", "goes back to your mission."],
      items: [
        { title: "Mission-aligned energy", body: "Show your members and community a visible commitment to sustainability." },
        { title: "Grant eligible", body: "We help you identify grants and programs available to non-profit and community organizations." },
        { title: "Illinois Shines", body: "Earn REC incentive payments for the clean energy your system produces." },
        { title: "Illinois Solar for All", body: "Qualifying community organizations can access ILSFA program benefits through participating contractors." },
        { title: "Predictable budgets", body: "Reduce one of your largest operating expenses for decades." },
        { title: "Community impact", body: "Use your system as a teaching tool for students and members." },
      ],
    },
    process: [
      { title: "Discovery", body: "We learn your mission, facilities, budget cycle and decision process." },
      { title: "Options & funding", body: "We outline ownership structures, incentives and grants that fit your organization." },
      { title: "Board presentation", body: "Clear, board-ready proposals with savings, risks and timelines." },
      { title: "Build & celebrate", body: "Professional installation — and a system your whole community can be proud of." },
    ],
    stats: STANDARD_STATS,
    faqs: [
      { q: "Can non-profits benefit from solar without paying taxes?", a: "Yes. Illinois Shines REC payments and utility rebates don't depend on tax liability, and federal elective-pay (direct pay) provisions have allowed some tax-exempt entities to receive the value of clean energy credits for eligible projects. We'll review what applies to your project and timing." },
      { q: "What is Illinois Solar for All?", a: "Illinois Solar for All (ILSFA) is a state program that brings solar to income-eligible households and qualifying non-profit and public facilities serving income-eligible communities. 4A Solar is a participating contractor." },
      { q: "How do we get board approval?", a: "We prepare a clear proposal with production estimates, savings, incentive timelines and maintenance plans — and we're happy to present it to your board." },
    ],
    related: ["commercial", "solar-incentives", "batteries"],
    cta: { title: "Let's make your mission brighter.", body: "Schedule a free consultation for your organization." },
  },

  batteries: {
    slug: "batteries",
    navLabel: "Batteries & Energy Storage",
    metaTitle: "Batteries and Energy Storage in Chicago",
    metaDescription:
      "Home batteries and commercial energy storage systems, designed by a NABCEP-certified engineer. Tesla Powerwall, Enphase and Neo Volta for backup power, solar self-use and peak shaving.",
    hero: {
      eyebrow: "Backup power, day and night",
      title: ["Batteries and", "energy storage."],
      intro:
        "A battery holds the energy. A storage system decides when to use it. We design both together, so you can run on solar at night, avoid peak prices and keep power flowing during outages.",
      image: "/images/photos/battery-garage.jpg",
      imageAlt: "Home batteries and an EV charger on a garage wall, with a car parked outside",
    },
    intro: {
      title: ["The battery is one part.", "The system is the whole."],
      paragraphs: [
        "A battery stores electricity. An energy storage system is everything that makes it useful: the battery, the inverter that charges and discharges it, the backup switch that separates you from the grid in an outage, and the software that decides when to save power and when to use it.",
        "We work with batteries like the Tesla Powerwall, Enphase Encharge and Neo Volta, and design the rest of the system around them. Store surplus solar during the day, then use it at night, during peak demand or in time-of-use (TOU) periods.",
      ],
      image: "/images/photos/battery-exterior.jpg",
      imageAlt: "Home with lights on at night",
    },
    features: {
      eyebrow: "What energy storage does for you",
      title: ["Backup. Savings.", "Independence."],
      columns: 3,
      items: [
        { title: "Backup power", body: "Keep power on to essential loads — or your whole house — when the grid goes down. Batteries switch over automatically." },
        { title: "Self-consumption", body: "Store the surplus solar you make during the day and use it at night instead of buying power from the grid." },
        { title: "Energy arbitrage", body: "Charge when electricity is cheap (off-peak) and use or export stored energy when prices are high." },
        { title: "Peak shaving (commercial)", body: "Businesses can reduce demand charges with commercial storage systems and dedicated control software." },
        { title: "Works with your solar", body: "We integrate batteries with new systems or retrofit them to existing solar installations." },
        { title: "Rebates may apply", body: "ComEd offers storage rebates for eligible systems enrolled in qualifying rate programs. We'll check what applies to you." },
      ],
    },
    secondary: {
      eyebrow: "Brands we install",
      title: ["Leading batteries,", "expertly integrated."],
      paragraphs: [
        "The Tesla Powerwall, Enphase Encharge, Neo Volta and other batteries are designed to integrate seamlessly with your solar PV system, providing reliable backup power during outages and reducing your reliance on the grid.",
        "Whether you're a homeowner looking to safeguard against outages and take advantage of TOU arbitrage, or a business optimizing energy use with peak shaving, we'll design the right storage solution.",
      ],
      bullets: ["Tesla Powerwall", "Enphase Encharge / IQ Battery", "Neo Volta", "Other compatible storage systems"],
      image: "/images/photos/battery-install.jpg",
      imageAlt: "Battery storage installation",
    },
    process: [
      { title: "Load analysis", body: "We identify essential loads and how long you want backup to last." },
      { title: "System design", body: "Battery size and type matched to your solar, panel and goals." },
      { title: "Install & program", body: "Safe installation plus backup, TOU and self-consumption settings." },
      { title: "Monitor", body: "Track charge, backup and savings from your phone." },
    ],
    faqs: [
      { q: "What's the difference between a battery and an energy storage system?", a: "The battery is the part that holds electricity. An energy storage system also includes the inverter, the backup switch, the safety equipment and the software that controls charging. Some products combine most of this in one unit; others use separate parts. We design and install the full system." },
      { q: "How long will a battery power my home during an outage?", a: "It depends on battery capacity and what you power. Backing up essential loads (fridge, lights, furnace fan, Wi-Fi) can last many hours to days, especially with solar recharging during the day. We size storage to your priorities." },
      { q: "Can I add a battery to my existing solar system?", a: "Usually, yes. We can integrate batteries with most existing systems, sometimes with an inverter or panel upgrade. We'll assess compatibility on a site visit." },
      { q: "Whole-home or partial backup — which do I need?", a: "Partial (essential-load) backup is more affordable and covers what matters most. Whole-home backup may require multiple batteries. We'll walk through both options." },
      { q: "Are there rebates for batteries in Illinois?", a: "ComEd has offered storage rebates for eligible systems, typically requiring participation in a time-based rate or demand response program. Programs change, so we'll confirm current availability for your project." },
    ],
    related: ["residential", "commercial", "maintenance"],
    cta: { title: "Never sit in the dark again.", body: "Get a free battery and energy storage consultation." },
  },

  "ev-chargers": {
    slug: "ev-chargers",
    form: "ev",
    navLabel: "EV Chargers",
    metaTitle: "EV Charger Installation — Home & Commercial Chargers as a Service",
    metaDescription:
      "Level 2 home EV charger installation and commercial EV chargers as a service across Chicagoland. Site assessment, electrical work, installation, maintenance and monitoring.",
    hero: {
      eyebrow: "EV chargers",
      title: ["Charge on sunshine.", "At home or at work."],
      intro:
        "Top-tier EV charger installations for homes, businesses and public spaces — plus commercial charging as a service with maintenance and support included.",
      image: "/images/photos/ev-charger-install.jpg",
      imageAlt: "Electric vehicle plugged into a charger",
    },
    intro: {
      title: ["The world is going electric.", "We make charging easy."],
      paragraphs: [
        "Convenient and reliable charging infrastructure is essential for the widespread adoption of electric vehicles, and we're here to make that a reality. We install chargers for homes, businesses and public spaces.",
        "Residential EV charger installations are customized to your home's needs. Our trained professionals ensure a seamless installation so you can charge quickly and efficiently right from your driveway or garage — and pair it with solar to charge on clean, home-grown energy.",
      ],
      bullets: ["Level 2 home chargers", "Panel capacity checks and upgrades", "Solar + EV integrated designs", "Commercial and multi-unit charging"],
      image: "/images/photos/ev-wood-wall.jpg",
      imageAlt: "White electric car plugged into a black wall-mounted charger on a wood-slat wall",
    },
    features: {
      eyebrow: "Commercial EV chargers as a service",
      title: ["Everything your", "charging network needs."],
      intro: "For businesses and commercial properties, we offer comprehensive EV charger solutions. Our service includes:",
      columns: 3,
      items: [
        { title: "Installation & setup", body: "We handle the entire process — site assessment, electrical work and installation of state-of-the-art charging stations." },
        { title: "Maintenance & support", body: "Ongoing maintenance, monitoring and technical support keep your chargers in top working condition, with regular updates and diagnostics to prevent downtime." },
        { title: "Scalability", body: "From a small business to a large enterprise, we can easily expand your charging network as demand grows." },
      ],
    },
    process: [
      { title: "Site assessment", body: "We check your electrical panel, parking layout and charging needs." },
      { title: "Design & permits", body: "Charger selection, circuit design and permits handled for you." },
      { title: "Installation", body: "Clean, code-compliant installation by licensed electricians." },
      { title: "Support", body: "Monitoring, maintenance and support to keep you charging." },
    ],
    faqs: [
      { q: "What's the difference between Level 1 and Level 2 charging?", a: "Level 1 uses a standard 120V outlet and adds only a few miles of range per hour. Level 2 uses a 240V circuit and can add roughly 20–40 miles of range per hour — enough to fully charge most EVs overnight." },
      { q: "Will I need an electrical panel upgrade?", a: "Sometimes. We'll evaluate your panel's capacity during the assessment. Load-management chargers can often avoid an upgrade." },
      { q: "Can I charge my EV with solar?", a: "Yes. Adding EV charging to a solar system — or sizing a new system to include your EV — lets you power your car with clean energy you produce at home." },
    ],
    related: ["residential", "commercial", "batteries"],
    cta: { title: "Ready to plug in?", body: "Get a free EV charger installation quote." },
  },

  maintenance: {
    slug: "maintenance",
    form: "service",
    navLabel: "Maintenance Service",
    metaTitle: "Solar Maintenance, Inspections, Cleaning & Upgrades",
    metaDescription:
      "Keep your solar system at peak output. Routine inspections, professional panel cleaning, monitoring fixes, system upgrades, capacity expansion and battery integration for any brand.",
    hero: {
      eyebrow: "Maintenance service",
      title: ["Protect your investment.", "Maximize your output."],
      intro:
        "Expert solar maintenance and upgrade services that keep your system running smoothly — and up to date with the latest technology.",
      image: "/images/photos/maintenance-mop.jpg",
      imageAlt: "Aerial view of clean solar panels",
    },
    intro: {
      title: ["Small issues caught early", "save big later."],
      paragraphs: [
        "Maintaining the efficiency and reliability of your solar energy system is essential to getting the most out of your investment. Regular inspections identify and address potential issues before they become major problems.",
        "Our certified technicians conduct thorough assessments of your panels, inverters, wiring and other components to make sure everything is functioning correctly — whoever originally installed your system.",
      ],
      image: "/images/photos/maintenance-brush.jpg",
      imageAlt: "Technician inspecting solar wiring",
    },
    features: {
      eyebrow: "Maintenance & upgrade services",
      title: ["Everything your system", "needs to keep producing."],
      columns: 3,
      items: [
        { title: "Routine inspections", body: "Thorough assessments of panels, inverters, wiring and racking to ensure everything works correctly." },
        { title: "Cleaning services", body: "Dust, debris and environmental factors reduce efficiency. Professional cleaning helps panels capture maximum sunlight." },
        { title: "System enhancements", body: "Upgrade to advanced inverters, higher-efficiency panels and smart monitoring as technology evolves." },
        { title: "Battery integration", body: "Add Tesla Powerwall, Enphase or other compatible storage to an existing system for backup and peak-time savings." },
        { title: "Capacity expansion", body: "As your needs grow — a new EV, an addition — we add panels or upgrade inverters to match." },
        { title: "System reconfiguration", body: "Usage patterns changed? We can adjust tilt, orientation or component placement for better performance." },
      ],
    },
    process: [
      { title: "Book a visit", body: "Tell us about your system and any performance concerns." },
      { title: "Inspect & test", body: "We inspect, test and review your monitoring data." },
      { title: "Report", body: "A clear report of findings, recommendations and options." },
      { title: "Service", body: "Cleaning, fixes and upgrades done right — then verified." },
    ],
    faqs: [
      { q: "How often should my solar system be inspected?", a: "We recommend an inspection every one to two years, after major storms, or anytime your monitoring shows a drop in production." },
      { q: "Do you service systems installed by other companies?", a: "Yes. We maintain and upgrade solar systems of any brand, regardless of who installed them." },
      { q: "Do solar panels need cleaning in Illinois?", a: "Rain handles much of it, but pollen, dust, bird droppings and debris can build up and reduce output. Periodic professional cleaning keeps production at its best." },
    ],
    related: ["solar-panel-repair", "roof-repair", "batteries"],
    cta: { title: "Is your system producing what it should?", body: "Schedule an inspection with a NABCEP-certified PV System Inspector." },
  },

  "solar-panel-repair": {
    slug: "solar-panel-repair",
    form: "service",
    navLabel: "Solar Panel Repair",
    metaTitle: "Solar Panel & Inverter Repair — Any Brand, Any Installer",
    metaDescription:
      "Fast diagnostics and repairs for solar panels, inverters, wiring and monitoring. NABCEP-certified PV System Inspector serving Chicago and the Chicagoland suburbs.",
    hero: {
      eyebrow: "Solar panel repair",
      title: ["Production dropped?", "We'll find out why."],
      intro:
        "If your system isn't performing, our skilled technicians diagnose and fix the problem quickly — panels, inverters, wiring and monitoring, for any brand.",
      image: "/images/photos/repair-panel.jpg",
      imageAlt: "Technician repairing solar panel wiring",
    },
    intro: {
      title: ["Expert troubleshooting", "from certified inspectors."],
      paragraphs: [
        "If you notice a drop in your system's performance or suspect an issue, our team is ready to diagnose and address the problem quickly. We identify faults in your panels, inverters, wiring and other components.",
        "Whether it's a malfunctioning inverter, a damaged panel, a wiring issue, monitoring that's gone offline or any other system issue, we provide effective repairs at a reasonable price — minimizing downtime and restoring your system to full functionality as fast as possible.",
      ],
      bullets: ["NABCEP Certified PV System Inspector", "Any brand, any installer", "Clear diagnosis before any work", "Repairs tested and verified"],
      image: "/images/photos/repair-drill.jpg",
      imageAlt: "Solar panels under blue sky",
    },
    features: {
      eyebrow: "Common repairs",
      title: ["What we fix", "every week."],
      columns: 4,
      items: [
        { title: "Inverter failures", body: "Error codes, shutdowns, replacements and warranty claims." },
        { title: "Damaged panels", body: "Cracked glass, hot spots, storm and hail damage." },
        { title: "Wiring & connectors", body: "Loose, corroded or rodent-damaged wiring and connectors." },
        { title: "Monitoring offline", body: "Reconnect gateways and restore production data." },
        { title: "Ground faults & arc faults", body: "Safe, systematic fault isolation and correction." },
        { title: "Racking & flashing", body: "Loose mounts, roof penetrations and leaks." },
        { title: "Critter guards", body: "Keep squirrels and birds from nesting under panels." },
        { title: "Orphaned systems", body: "Installer went out of business? We'll take care of you." },
      ],
    },
    process: [
      { title: "Tell us the symptoms", body: "Share error codes, monitoring screenshots or photos." },
      { title: "Diagnose", body: "On-site testing pinpoints the real cause." },
      { title: "Quote & repair", body: "Clear options, then a professional fix." },
      { title: "Verify", body: "We test production and confirm monitoring is back online." },
    ],
    faqs: [
      { q: "How do I know if my solar system needs repair?", a: "Watch for lower-than-usual production in your monitoring app, inverter error lights or codes, a higher electric bill, visible damage, or monitoring that stopped reporting." },
      { q: "Will you repair a system someone else installed?", a: "Absolutely. We repair solar systems of any brand and from any installer — including systems whose original installer is no longer in business." },
      { q: "Is my repair covered by warranty?", a: "Many panels and inverters carry manufacturer warranties. We'll check your equipment and help process warranty claims where applicable." },
    ],
    related: ["maintenance", "roof-repair", "batteries"],
    cta: { title: "Get your system back to full power.", body: "Request a diagnostic visit today." },
  },

  "roof-repair": {
    slug: "roof-repair",
    form: "service",
    navLabel: "Roof Repair",
    metaTitle: "Roof Repair & Solar Panel Remove-and-Reinstall",
    metaDescription:
      "Roof repairs and solar panel removal & reinstallation by one coordinated team. Our crews are skilled in both roofing and solar — minimal downtime, tested on completion.",
    hero: {
      eyebrow: "Roof repair",
      title: ["Roofing and solar.", "One team, zero headaches."],
      intro:
        "Our crews are well-versed in both roofing and solar — from repairs and leaks to removing and reinstalling your panels when you need a new roof.",
      image: "/images/photos/roof-nailing.jpg",
      imageAlt: "Roofer working on a residential roof",
    },
    intro: {
      title: ["Your roof and your panels", "are one system."],
      paragraphs: [
        "A solar system is only as good as the roof under it. Our team handles all kinds of roof-related work — repairs, leaks, flashing and roof preparation — with an understanding of how solar mounts, penetrations and wiring interact with your roof.",
        "Need a new roof? We remove your existing solar system and reinstall it after the new roof is installed. We coordinate with roofers and schedule removal and reinstallation as close together as possible to reduce system downtime, then test the system to make sure it's working properly.",
      ],
      bullets: ["Roof repairs and leak fixes", "Solar remove & reinstall (R&R)", "Coordination with your roofer", "Full system testing after reinstall"],
      image: "/images/photos/roof-crew.jpg",
      imageAlt: "Installer on a roof handling solar panels",
    },
    features: {
      eyebrow: "Roof services",
      title: ["Anything roof-related,", "done with solar in mind."],
      columns: 3,
      items: [
        { title: "Solar remove & reinstall", body: "Careful removal, safe storage and expert reinstallation around your new roof." },
        { title: "Roof repairs", body: "Shingle replacement, storm damage and general roof repairs by experienced crews." },
        { title: "Leak diagnosis", body: "Find and fix leaks — including those around solar mounts and penetrations." },
        { title: "Flashing & sealing", body: "Proper flashing for mounts, vents and penetrations to keep water out." },
        { title: "Pre-solar roof prep", body: "Make sure your roof is ready before a new solar installation." },
        { title: "Post-reinstall testing", body: "Every reinstalled system is tested to confirm it's producing properly." },
      ],
    },
    process: [
      { title: "Inspect", body: "We assess the roof and solar system together." },
      { title: "Plan", body: "A clear scope and a tight schedule to minimize downtime." },
      { title: "Repair or replace", body: "Roof work done right, with solar removed if needed." },
      { title: "Reinstall & test", body: "Panels reinstalled, sealed and verified." },
    ],
    faqs: [
      { q: "Do I need to remove my solar panels to replace my roof?", a: "Yes — panels and racking need to come off for a roof replacement. We remove them, protect the equipment, coordinate with your roofer and reinstall them as soon as the new roof is on." },
      { q: "How long will my system be offline?", a: "We schedule removal and reinstallation as close together as possible. In most cases downtime is limited to the roofing window itself." },
      { q: "Can you fix a leak around my solar panels?", a: "Yes. Leaks around mounts usually come from failed flashing or sealant. We diagnose the source and repair it properly." },
    ],
    related: ["removal-reinstallation", "solar-panel-repair", "maintenance"],
    cta: { title: "Roof work coming up?", body: "Talk to the team that understands both your roof and your solar." },
  },
  "removal-reinstallation": {
    slug: "removal-reinstallation",
    form: "removal",
    navLabel: "Removal & Reinstallation",
    metaTitle: "Solar Panel Removal & Reinstallation in Chicago",
    metaDescription:
      "Getting a new roof under your solar panels? 4A Solar removes your system, coordinates with your roofer, reinstalls it and tests it. Serving Chicago and surrounding areas.",
    hero: {
      eyebrow: "Removal & reinstallation",
      title: ["New roof coming?", "We'll handle the panels."],
      intro: "We take your solar system down, work around your roofer's schedule, then put it back and test it.",
      image: "/images/photos/crew-three-installers.jpg",
      imageAlt: "Installers lifting a solar panel onto a shingle roof",
    },
    intro: {
      title: ["Your roof gets replaced.", "Your solar keeps going."],
      paragraphs: [
        "Panels and racking have to come off before a roof can be replaced. That's electrical work as much as roofing work, so it should be done by people who understand both.",
        "We disconnect and remove the system, protect the equipment while your roofer works, and reinstall it once the new roof is on. If someone else installed your panels, or they're already down, we can still help.",
      ],
      bullets: ["Systems from any installer", "Scheduled around your roofer", "New flashing and sealing at the mounts", "Full system test before we leave"],
      image: "/images/photos/installer-close.jpg",
      imageAlt: "Installer fastening a solar panel on a roof",
    },
    features: {
      eyebrow: "When you need it",
      title: ["Four common reasons", "panels come down."],
      columns: 4,
      items: [
        { title: "A new roof", body: "Shingles are worn out, and the panels have to come off before the old roof does." },
        { title: "Storm damage", body: "Hail or wind has damaged the roof and an insurance repair is being scheduled." },
        { title: "A leak under the array", body: "Water is getting in below the panels, where nobody can reach it with them in place." },
        { title: "Panels already down", body: "Another crew removed your system and you need someone to put it back correctly." },
      ],
    },
    process: [
      { title: "Document", body: "We photograph and test the system, so we know how it was running before anything moves." },
      { title: "Remove", body: "We shut the system down safely, then take off and protect the panels and racking." },
      { title: "Roof", body: "Your roofer replaces the roof. We stay in touch so reinstallation follows closely." },
      { title: "Reinstall & test", body: "We mount, flash, rewire and test, and confirm the system is producing." },
    ],
    secondary: {
      eyebrow: "Plan ahead",
      title: ["Good things to have", "when you contact us."],
      paragraphs: ["None of this is required, but it helps us quote faster and more accurately."],
      bullets: ["The number of panels on your roof", "Your original solar plans or contract", "Your roofer's name and expected dates", "Photos of the roof, panels and inverter"],
      image: "/images/photos/roof-crew.jpg",
      imageAlt: "Two roofers working on a shingle roof",
    },
    faqs: [
      { q: "Do my panels really need to come off for a new roof?", a: "Yes. Panels and racking cover the shingles and are fastened through them, so they need to come off for a full roof replacement." },
      { q: "Can you work on a system you didn't install?", a: "Yes. We remove and reinstall systems from other installers. Original plans and photos help, and we'll work from the site if you don't have them." },
      { q: "How long will my system be off?", a: "That depends mostly on the roofing schedule. We plan removal and reinstallation as close to your roofer's dates as we can to keep downtime short." },
      { q: "Can I upgrade while the panels are down?", a: "Often, yes. It's a good time to look at aging equipment, or to get ready for a battery or EV charger. Ask when you send your request." },
      { q: "What if I don't have a roofer yet?", a: "Choose \"No\" on the form and we'll talk it through. We also handle roof repairs ourselves." },
    ],
    related: ["roof-repair", "solar-panel-repair", "maintenance"],
    cta: { title: "Have a roofing date in mind?", body: "The earlier we know, the easier it is to line up both crews." },
  },
};

export const SERVICE_SUMMARIES: Record<string, { label: string; href: string; body: string }> = {
  residential: { label: "Residential Solar", href: "/residential", body: "Custom home systems sized on the math." },
  commercial: { label: "Commercial Solar", href: "/commercial", body: "Lower operating costs with measurable ROI." },
  "non-profits": { label: "Non-Profits", href: "/non-profits", body: "Mission-aligned energy and funding pathways." },
  batteries: { label: "Batteries & Energy Storage", href: "/batteries", body: "Backup power, solar at night and lower peak costs." },
  "ev-chargers": { label: "EV Chargers", href: "/ev-chargers", body: "Home and commercial charging solutions." },
  maintenance: { label: "Maintenance Service", href: "/maintenance", body: "Inspections, cleaning and upgrades." },
  "solar-panel-repair": { label: "Solar Panel Repair", href: "/solar-panel-repair", body: "Diagnostics and repairs for any brand." },
  "roof-repair": { label: "Roof Repair", href: "/roof-repair", body: "Leaks, storm damage and solar-ready roofs." },
  "removal-reinstallation": { label: "Removal & Reinstallation", href: "/removal-reinstallation", body: "Panels off and back on around your new roof." },
  "solar-incentives": { label: "Solar Incentives", href: "/solar-incentives", body: "Illinois Shines, ComEd rebates and more." },
};
