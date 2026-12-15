// Case studies drawn from real projects described in client reviews of Sam Syed's work.
// Photos are representative stock images until real 4A Solar project photography is available
// (set `photoIsRepresentative: false` and swap `images` once real photos are added).

export type ProjectType = "Residential" | "Commercial" | "Off-grid" | "Utility-scale";

export interface Project {
  slug: string;
  title: string;
  type: ProjectType;
  client: string;
  location: string;
  images: string[];
  photoIsRepresentative: boolean;
  challenge: string;
  solution: string;
  result: string;
  highlights: string[];
  quote: string;
  quoteBy: string;
}

export const PROJECTS: Project[] = [
  {
    slug: "residential-multiple-design-options",
    title: "A home system designed around the house — not a template",
    type: "Residential",
    client: "Henry Chang, homeowner",
    location: "Prior project by Sam Syed",
    images: ["/images/stock/installer-roof.jpg", "/images/stock/modern-home.jpg", "/images/stock/array-sky.jpg"],
    photoIsRepresentative: true,
    challenge: "The homeowner wanted solar but needed to understand which layout and equipment would actually suit the house.",
    solution: "Sam surveyed the site, planned the installation and presented several design alternatives that would work well with the home, then explained the trade-offs of each.",
    result: "Installed on the promised schedule with no surprises, from survey through to the finished system.",
    highlights: ["Site survey & planning", "Multiple design alternatives", "Finished exactly on schedule"],
    quote: "He had excellent knowledge of the PV system and provided me with various alternatives that could work well with our house.",
    quoteBy: "Henry Chang",
  },
  {
    slug: "off-grid-two-homes",
    title: "A complex off-grid system powering two new homes",
    type: "Off-grid",
    client: "Victoria Srour, owner",
    location: "Prior project by Sam Syed",
    images: ["/images/stock/ground-array.jpg", "/images/stock/panels-trees.jpg", "/images/stock/field-panels.jpg"],
    photoIsRepresentative: true,
    challenge: "Two new homes needed reliable power without depending on the utility grid — a far more demanding design than a typical grid-tied system.",
    solution: "Sam analyzed the household's actual energy needs and engineered a complete off-grid solar and storage system to cover them.",
    result: "Both homes now run on their own solar electricity.",
    highlights: ["Off-grid solar + storage", "Load analysis for two homes", "Energy independence"],
    quote: "Because of his analysis and understanding of our needs, we are now enjoying free electricity.",
    quoteBy: "Victoria Srour",
  },
  {
    slug: "kuwait-1-2-mw",
    title: "1.2 MW of solar for the Kuwait Ministry of Electricity & Water",
    type: "Utility-scale",
    client: "Mohammed Saleem, Founder & CEO, sVector",
    location: "Kuwait",
    images: ["/images/stock/field-panels.jpg", "/images/stock/aerial-panels.jpg", "/images/stock/ground-array.jpg"],
    photoIsRepresentative: true,
    challenge: "Large-scale solar projects for a national utility ministry, in a demanding desert climate, requiring deep technical expertise.",
    solution: "Sam contributed engineering design and technical guidance across solar PV, solar thermal and wind elements.",
    result: "1.2 MW of solar projects delivered with a partner who called him a tremendous technical resource.",
    highlights: ["1.2 MW utility-scale", "Solar PV, thermal & wind expertise", "International project"],
    quote: "He is very sound technically and creative in providing solutions.",
    quoteBy: "Mohammed Saleem",
  },
  {
    slug: "commercial-solar-project",
    title: "Commercial solar designed and executed with care",
    type: "Commercial",
    client: "Harbhajan Singh Grewal, Owner, Profitable Strategies",
    location: "Prior project by Sam Syed",
    images: ["/images/stock/commercial-rooftop.jpg", "/images/stock/building-sunset.jpg", "/images/stock/aerial-panels.jpg"],
    photoIsRepresentative: true,
    challenge: "A business owner wanted a solar project done thoroughly, from design through execution.",
    solution: "A detailed commercial design and hands-on project execution, going beyond the original scope where needed.",
    result: "A delighted client and a project that went beyond the call of duty.",
    highlights: ["Commercial PV design", "Thorough execution", "Above-and-beyond service"],
    quote: "He is very thorough in his design and execution. He went beyond the call of duty on our solar project.",
    quoteBy: "Harbhajan Singh Grewal",
  },
  {
    slug: "residential-long-term-support",
    title: "A residential system with support long after install day",
    type: "Residential",
    client: "Cindy Forcier, homeowner",
    location: "Prior project by Sam Syed",
    images: ["/images/stock/modern-home.jpg", "/images/stock/technician-hands.jpg", "/images/stock/installer-roof.jpg"],
    photoIsRepresentative: true,
    challenge: "First-time solar buyers wanted to understand the process and be sure the system kept performing.",
    solution: "Sam walked the family through every step, then stayed in contact after installation to monitor performance.",
    result: "A system running in tip-top shape — and customers who still hear from their installer.",
    highlights: ["Education-first process", "Post-install monitoring", "Ongoing support"],
    quote: "He has remained in contact with us to ensure the system is running in tip-top shape.",
    quoteBy: "Cindy Forcier",
  },
  {
    slug: "residential-quick-clean-install",
    title: "Quick, clean and problem-free",
    type: "Residential",
    client: "Jim Knoke, homeowner",
    location: "Prior project by Sam Syed",
    images: ["/images/stock/array-sky.jpg", "/images/stock/installer-roof.jpg", "/images/stock/modern-home.jpg"],
    photoIsRepresentative: true,
    challenge: "A homeowner wanted solar installed efficiently, without callbacks or fixes.",
    solution: "Sam managed the installation end to end and stayed responsive to every question.",
    result: "Done quickly and cleanly with no problems needing to be fixed afterwards.",
    highlights: ["End-to-end project management", "Zero post-install issues", "Responsive communication"],
    quote: "He got it done quickly and nicely. There were no problems with the installation or system that needed to be fixed.",
    quoteBy: "Jim Knoke",
  },
];

export const PROJECT_TYPES: ProjectType[] = ["Residential", "Commercial", "Off-grid", "Utility-scale"];
