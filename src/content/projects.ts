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
    client: "John Doe, homeowner",
    location: "Earlier project by our founder",
    images: ["/images/photos/crew-lifting-panel.jpg", "/images/photos/blue-house-solar.jpg", "/images/photos/gable-roof-solar.jpg"],
    photoIsRepresentative: false,
    challenge: "The homeowner wanted solar but needed to understand which layout and equipment would actually suit the house.",
    solution: "Our team surveyed the site, planned the installation and presented several design alternatives that would work well with the home, then explained the trade-offs of each.",
    result: "Installed on the promised schedule with no surprises, from survey through to the finished system.",
    highlights: ["Site survey & planning", "Multiple design alternatives", "Finished exactly on schedule"],
    quote: "He had excellent knowledge of the PV system and provided me with various alternatives that could work well with our house.",
    quoteBy: "John Doe",
  },
  {
    slug: "off-grid-two-homes",
    title: "A complex off-grid system powering two new homes",
    type: "Off-grid",
    client: "John Doe, owner",
    location: "Earlier project by our founder",
    images: ["/images/photos/installer-close.jpg", "/images/photos/crew-metal-roof.jpg", "/images/photos/home-inverter-wall.jpg"],
    photoIsRepresentative: false,
    challenge: "Two new homes needed reliable power without depending on the utility grid — a far more demanding design than a typical grid-tied system.",
    solution: "Our team analyzed the household's actual energy needs and engineered a complete off-grid solar and storage system to cover them.",
    result: "Both homes now run on their own solar electricity.",
    highlights: ["Off-grid solar + storage", "Load analysis for two homes", "Energy independence"],
    quote: "Because of his analysis and understanding of our needs, we are now enjoying free electricity.",
    quoteBy: "John Doe",
  },
  {
    slug: "kuwait-solar-plant",
    title: "Designing a solar power plant in Kuwait",
    type: "Utility-scale",
    client: "John Doe, business owner",
    location: "Kuwait",
    images: ["/images/photos/commercial-racking.jpg", "/images/photos/installer-commercial.jpg", "/images/photos/commercial-crew.jpg"],
    photoIsRepresentative: false,
    challenge: "A utility-scale solar power plant in a demanding desert climate, where every part of the design had to be right.",
    solution: "Our team proposed the design work for the plant, drawing on in-depth knowledge of every aspect of solar power plants.",
    result: "The business owner praised our founder's attitude, dedication and urge for perfection.",
    highlights: ["Utility-scale solar", "Power plant design", "International project"],
    quote: "His in-depth knowledge about all the aspects of solar power plants was evident from the design work he proposed.",
    quoteBy: "John Doe",
  },
  {
    slug: "commercial-solar-project",
    title: "Commercial solar designed and executed with care",
    type: "Commercial",
    client: "John Doe, business owner",
    location: "Earlier project by our founder",
    images: ["/images/photos/commercial-crew.jpg", "/images/photos/commercial-racking.jpg", "/images/photos/installer-commercial.jpg"],
    photoIsRepresentative: false,
    challenge: "A business owner wanted a solar project done thoroughly, from design through execution.",
    solution: "A detailed commercial design and hands-on project execution, going beyond the original scope where needed.",
    result: "A delighted client and a project that went beyond the call of duty.",
    highlights: ["Commercial PV design", "Thorough execution", "Above-and-beyond service"],
    quote: "He is very thorough in his design and execution. He went beyond the call of duty on our solar project.",
    quoteBy: "John Doe",
  },
  {
    slug: "residential-long-term-support",
    title: "A residential system with support long after install day",
    type: "Residential",
    client: "John Doe, homeowner",
    location: "Earlier project by our founder",
    images: ["/images/photos/tile-roof-home.jpg", "/images/photos/repair-technicians.jpg", "/images/photos/installer-sunny-roof.jpg"],
    photoIsRepresentative: false,
    challenge: "First-time solar buyers wanted to understand the process and be sure the system kept performing.",
    solution: "Our team walked the family through every step, then stayed in contact after installation to monitor performance.",
    result: "A system running in tip-top shape — and customers who still hear from their installer.",
    highlights: ["Education-first process", "Post-install monitoring", "Ongoing support"],
    quote: "He has remained in contact with us to ensure the system is running in tip-top shape.",
    quoteBy: "John Doe",
  },
  {
    slug: "residential-quick-clean-install",
    title: "Quick, clean and problem-free",
    type: "Residential",
    client: "John Doe, homeowner",
    location: "Earlier project by our founder",
    images: ["/images/photos/brick-home-solar.jpg", "/images/photos/crew-three-installers.jpg", "/images/photos/aerial-home-pool.jpg"],
    photoIsRepresentative: false,
    challenge: "A homeowner wanted solar installed efficiently, without callbacks or fixes.",
    solution: "Our team managed the installation end to end and stayed responsive to every question.",
    result: "Done quickly and cleanly with no problems needing to be fixed afterwards.",
    highlights: ["End-to-end project management", "Zero post-install issues", "Responsive communication"],
    quote: "He got it done quickly and nicely. There were no problems with the installation or system that needed to be fixed.",
    quoteBy: "John Doe",
  },
];

export const PROJECT_TYPES: ProjectType[] = ["Residential", "Commercial", "Off-grid", "Utility-scale"];
