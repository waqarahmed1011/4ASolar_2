// Single source of truth for 4A Solar business facts, navigation and links.

export const SITE = {
  name: "4A Solar",
  tagline: "Keep It Simple",
  url: "https://4asolar.com",
  phone: "773-502-1529",
  phoneHref: "tel:+17735021529",
  email: "info@4asolar.com",
  emailHref: "mailto:info@4asolar.com",
  license: "24-35956",
  city: "Chicago",
  region: "IL",
  baseLocation: "Chicago, IL",
  ownership: "Locally Owned & Operated",
  areaSummary: "Proudly serving Chicago and surrounding areas.",
  areaShort: "Chicago & surrounding areas",
  // Primary market is Chicagoland; projects in neighboring states are occasional.
  areaFootnote: "Select projects elsewhere in Illinois and in neighboring Wisconsin, Indiana and Michigan.",
  areasServed: ["Chicago", "Chicagoland", "Cook County", "DuPage County", "Lake County", "Will County", "Kane County"],
  hours: [
    { days: "Mon–Fri", time: "8am–6pm" },
    { days: "Sat", time: "9am–3pm" },
  ],
  founder: "Muqheet \"Sam\" Syed",
  copyright: "JBW Tech Co",
} as const;

export interface NavLink {
  label: string;
  href: string;
  description?: string;
}

export interface NavGroup {
  label: string;
  href?: string;
  children?: NavLink[];
}

// Order follows the client's requested menu order, grouped for usability.
export const SERVICE_LINKS: NavLink[] = [
  { label: "Residential", href: "/residential", description: "Solar for Chicagoland homes" },
  { label: "Commercial", href: "/commercial", description: "Cut operating costs for your business" },
  { label: "Non-Profits", href: "/non-profits", description: "Mission-aligned clean energy" },
  { label: "Batteries & Energy Storage", href: "/batteries", description: "Backup power & solar at night" },
  { label: "EV Chargers", href: "/ev-chargers", description: "Home & commercial charging" },
  { label: "Maintenance Service", href: "/maintenance", description: "Inspections, cleaning & upgrades" },
  { label: "Solar Panel Repair", href: "/solar-panel-repair", description: "Diagnostics for any brand" },
  { label: "Roof Repair", href: "/roof-repair", description: "Leaks, repairs & solar-ready roofs" },
  { label: "Removal & Reinstallation", href: "/removal-reinstallation", description: "Panels off and back on for a new roof" },
];

export const GET_STARTED_LINKS: NavLink[] = [
  { label: "Roof Check", href: "/roof-check", description: "See your roof's solar potential" },
  { label: "Solar Incentives", href: "/solar-incentives", description: "Illinois Shines, ComEd rebates & more" },
  { label: "Financing", href: "/financing", description: "Loans, leases, PPAs & cash" },
  { label: "Savings Calculator", href: "/#calculator", description: "Quick estimate from your bill" },
];

export const CONTACT_LINKS: NavLink[] = [
  { label: "Solar Install Request", href: "/request-a-quote", description: "Start a home or business project" },
  { label: "Service Request", href: "/service-request", description: "Get help with an existing system" },
  { label: "EV Charging Request", href: "/ev-charging-request", description: "Estimate for a home charger" },
  { label: "Removal & Reinstallation Request", href: "/removal-reinstallation-request", description: "Getting a new roof under solar" },
  { label: "Book a Consultation", href: "/book", description: "Pick a time that works for you" },
  { label: "Make a Payment", href: "/pay", description: "Pay an invoice or deposit online" },
  { label: "Leave a Review", href: "/review", description: "Tell others how we did" },
  { label: "Contact Us", href: "/contact", description: "Every way to reach our team" },
];

export const RESOURCE_LINKS: NavLink[] = [
  { label: "How Solar Works", href: "/how-solar-works", description: "Interactive step-by-step walkthrough" },
  { label: "Home Solar Graphic", href: "/how-solar-works#home", description: "Explore a house with solar" },
  { label: "Business Solar Graphic", href: "/how-solar-works#business", description: "Explore a commercial building" },
  { label: "About Solar", href: "/about-solar", description: "Solar basics, in plain English" },
  { label: "Solar & Sustainability", href: "/sustainability", description: "Our climate commitment & CO₂ savings" },
  { label: "Guides & Articles", href: "/resources#guides", description: "Net metering, incentives & more" },
  { label: "Solar Energy Breakdown", href: "/resources/how-solar-works", description: "How sunlight becomes electricity" },
  { label: "Going Solar in Illinois", href: "/resources/guide-to-going-solar", description: "Your step-by-step guide" },
  { label: "Know Before You Go Solar", href: "/resources/know-before-you-go-solar", description: "9 things homeowners should know" },
  { label: "Net Metering After 2025", href: "/resources/net-metering", description: "How bill credits work now" },
  { label: "Illinois Clean Energy Goals", href: "/resources/illinois-clean-energy-goals", description: "The state's path to 100% clean power" },
  { label: "Home Solar & Carbon", href: "/resources/solar-and-climate-change", description: "How much CO₂ a home system saves" },
  { label: "Panel Lifespan & Recycling", href: "/resources/solar-panel-lifecycle-recycling", description: "How panels are made, used and recycled" },
  { label: "Fossil Fuels, Fracking & CO₂", href: "/resources/fossil-fuels-fracking-and-climate", description: "The real cost of grid power" },
];

export const COMPANY_LINKS: NavLink[] = [
  { label: "About Us", href: "/about", description: "Meet the 4A Solar team" },
  { label: "Projects", href: "/projects", description: "Case studies & project gallery" },
  { label: "Testimonials", href: "/testimonials", description: "What our clients say" },
  { label: "All Reviews", href: "/testimonials/all", description: "Every review in one place" },
  { label: "Jobs / Careers", href: "/careers", description: "Join our team" },
  { label: "Service Area", href: "/service-area", description: "Where we work" },
  { label: "Referral Program", href: "/referral-program", description: "Refer a friend and get $500" },
  { label: "Privacy Policy", href: "/privacy-policy", description: "How we handle your information" },
  { label: "Cookie Policy", href: "/cookie-policy", description: "What we store and your choices" },
];

/** @deprecated kept for older imports */
export const INCENTIVE_LINKS = GET_STARTED_LINKS;
export const ABOUT_LINKS = COMPANY_LINKS;

export const NAV: NavGroup[] = [
  { label: "Services", href: "/services", children: SERVICE_LINKS },
  { label: "Get Started", href: "/get-started", children: GET_STARTED_LINKS },
  { label: "Company", href: "/company", children: COMPANY_LINKS },
  { label: "Resources", href: "/resources", children: RESOURCE_LINKS },
  { label: "Contact", href: "/contact", children: CONTACT_LINKS },
];

// Review platforms. Replace the placeholder URLs once the real profile links are confirmed.
export const REVIEW_PLATFORMS = [
  { name: "Google", href: "https://www.google.com/", label: "Read our Google Reviews" },
  { name: "Yelp", href: "https://www.yelp.com/", label: "Read our Yelp reviews" },
  { name: "Facebook", href: "https://www.facebook.com/", label: "Read our Facebook reviews" },
] as const;

export const SOCIAL_LINKS = [
  { name: "LinkedIn", href: "#" },
  { name: "YouTube", href: "#" },
  { name: "Instagram", href: "#" },
  { name: "Yelp", href: "#" },
] as const;

export const SERVICE_OPTIONS = [
  "Residential Solar",
  "Commercial Solar",
  "Solar for Non-Profits",
  "Batteries & Energy Storage",
  "EV Charger Installation",
  "Maintenance Service",
  "Solar Panel Repair",
  "Roof Repair / Remove & Reinstall",
  "Solar Incentives Consultation",
  "Other",
];

/** Official verification pages for Sam's NABCEP credentials. */
export const CREDENTIAL_LINKS = {
  installation: "https://www.credly.com/badges/5d62327c-d8b6-4895-a98c-7f81efedebfe",
  inspector: "https://www.credly.com/badges/f8a48c7e-9ee4-4f0f-8e5a-263b0734f0f2",
  nabcep: "https://www.nabcep.org/",
} as const;
