export interface Article {
  slug: string;
  tag: string;
  title: string;
  description: string;
  image: string;
  readMins: number;
  sections: { h: string; p: string[]; list?: string[] }[];
}

export const ARTICLES: Article[] = [
  {
    slug: "how-solar-works",
    tag: "Education",
    title: "How Does Solar Energy Work? A Plain-English Explanation",
    description:
      "Panels, inverters, the grid and batteries — how a home solar system turns sunlight into electricity, explained simply by a NABCEP-certified engineer.",
    image: "/images/stock/array-sky.jpg",
    readMins: 5,
    sections: [
      { h: "Sunlight in, electricity out", p: ["Solar panels are made of photovoltaic (PV) cells, usually silicon. When light hits a cell, it knocks electrons loose and creates a direct current (DC). Panels are wired together into an array, and the more light the array sees, the more power it makes."] },
      { h: "The inverter makes it usable", p: ["Your home runs on alternating current (AC), so an inverter converts the panels' DC output into AC. Systems use either one central string inverter or microinverters/optimizers on each panel — the right choice depends on shading, roof layout and budget."] },
      { h: "Your home uses solar first", p: ["Solar power flows to whatever is running in your home first. When panels make more than you're using, the surplus flows out to the ComEd grid. At night or on cloudy days, you draw from the grid as usual — there's no interruption."] },
      { h: "What happens to the extra power?", p: ["In Illinois, exported energy earns bill credits. For ComEd systems interconnected after January 1, 2025, those credits cover the supply portion of your rate, and new systems can receive ComEd's distributed generation rebate. That's why right-sizing your system — and considering a battery — matters."] },
      { h: "Where batteries fit in", p: ["A battery stores surplus solar so you can use it in the evening, during peak pricing, or when the grid goes down. Most grid-tied solar systems shut off during an outage for line-worker safety — a battery with backup capability keeps your essential loads running."] },
      { h: "Does solar work in Chicago?", p: ["Yes. Panels run on light, not heat, and are more efficient in cold weather. A typical Chicagoland system produces roughly 1,100–1,300 kWh per kW of panels per year, and snow usually slides off tilted panels within a day or two of sun."] },
    ],
  },
  {
    slug: "guide-to-going-solar",
    tag: "Guide",
    title: "Your Step-by-Step Guide to Going Solar in Illinois",
    description:
      "From your first call to flip-the-switch day: site assessment, design, incentives, permits, interconnection and installation, explained.",
    image: "/images/stock/installer-roof.jpg",
    readMins: 6,
    sections: [
      { h: "1. Free consultation", p: ["We start with your goals and 12 months of electric bills. We'll look at your roof using satellite imagery, then visit to confirm measurements, roof condition, shading and your electrical panel."] },
      { h: "2. Engineering & design", p: ["Sam designs a system sized to your real usage — not the biggest system that fits on your roof. You'll see expected production, savings, and how incentives apply before you decide anything."] },
      { h: "3. Incentives & paperwork", p: ["We prepare the Illinois Shines REC application, ComEd rebate and interconnection requests, and local building permits, including complete solar plan sets."] },
      { h: "4. Installation", p: ["Most residential installations take one to three days. Our crew mounts the racking and panels, installs the inverter or microinverters, and makes the electrical connections — keeping your property clean as we go."] },
      { h: "5. Inspection & permission to operate", p: ["After the local inspection, ComEd approves the interconnection (Permission to Operate). We commission the system, set up your monitoring app and walk you through it."] },
      { h: "6. Ongoing care", p: ["Solar is low-maintenance, but we're here for inspections, cleaning, repairs and upgrades for the life of your system."], list: ["Have 12 months of bills ready", "Know your roof's age", "Think about future loads, like an EV or heat pump"] },
    ],
  },
  {
    slug: "net-metering",
    tag: "Illinois",
    title: "Understanding Net Metering in Illinois After 2025",
    description:
      "What changed for ComEd solar customers on January 1, 2025, how supply credits and the distributed generation rebate work, and what it means for system sizing.",
    image: "/images/stock/chicago-skyline.jpg",
    readMins: 4,
    sections: [
      { h: "Net metering in a nutshell", p: ["Net metering credits you for solar electricity you send back to the grid. Historically in Illinois, exports were credited at the full retail rate, so the grid acted like a free battery."] },
      { h: "What changed on January 1, 2025", p: ["Under Illinois' Climate and Equitable Jobs Act, ComEd customers who interconnect after January 1, 2025 receive credits for the supply portion of exported electricity, not the delivery portion. Customers who interconnected before that date keep their existing arrangement."] },
      { h: "The distributed generation rebate", p: ["To offset that change, new systems can qualify for ComEd's distributed generation rebate, an upfront payment based on system size (up to $300 per kW under current program rules)."] },
      { h: "What this means for you", p: ["Using your solar power directly is now worth more than exporting it. That makes accurate sizing, smart timing of big loads, and battery storage more valuable. It's exactly why we design from your real usage."] },
    ],
  },
];
