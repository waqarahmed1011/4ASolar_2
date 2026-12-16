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
    image: "/images/photos/gable-roof-solar.jpg",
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
    image: "/images/photos/installer-sunny-roof.jpg",
    readMins: 6,
    sections: [
      { h: "1. Free consultation", p: ["We start with your goals and 12 months of electric bills. We'll look at your roof using satellite imagery, then visit to confirm measurements, roof condition, shading and your electrical panel."] },
      { h: "2. Engineering & design", p: ["Our engineers design a system sized to your real usage — not the biggest system that fits on your roof. You'll see expected production, savings, and how incentives apply before you decide anything."] },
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
  {
    slug: "solar-and-climate-change",
    tag: "Sustainability",
    title: "How Much Carbon Does Home Solar Really Save?",
    description:
      "A typical Chicagoland solar system keeps several tons of CO₂ out of the air every year. Here's how the math works, and why rooftop solar is one of the most effective climate actions a household can take.",
    image: "/images/photos/aerial-home-pool.jpg",
    readMins: 4,
    sections: [
      { h: "Electricity is a big slice of your footprint", p: ["For most homes and small businesses, electricity is one of the largest sources of carbon emissions they control. Much of the power on the Midwest grid still comes from burning coal and natural gas, so every kilowatt-hour you make from sunlight is one that doesn't have to be generated that way."] },
      { h: "The math for a typical system", p: ["An 8 kW system in Chicagoland produces roughly 9,600 kWh a year. The EPA's Greenhouse Gas Equivalencies Calculator uses an average of about 0.7 metric tons of CO₂ per megawatt-hour of grid electricity, so that system avoids around 6.7 tons of CO₂ every year, and well over 150 tons across a 25-year life."], list: ["8 kW × ~1,200 kWh per kW = ~9,600 kWh a year", "9.6 MWh × ~0.7 t CO₂ per MWh = ~6.7 t CO₂ a year", "Over 25 years: ~165 t CO₂"] },
      { h: "It keeps working for decades", p: ["Unlike most climate actions, solar is a one-time decision that keeps paying off. Panels have no moving parts and typically carry 25-year performance warranties, so a well-built system keeps cutting emissions every sunny day for a generation."] },
      { h: "Go further: electrify the rest", p: ["Once your electricity is clean, everything that runs on it gets cleaner too. Charging an EV from your own panels, adding a battery to use more of your solar at night, and switching to efficient electric heating can take a household very close to net-zero."] },
    ],
  },
  {
    slug: "solar-panel-lifecycle-recycling",
    tag: "Sustainability",
    title: "Are Solar Panels Really Green? Manufacturing, Lifespan & Recycling",
    description:
      "Making panels takes energy, but solar pays that back quickly and then runs clean for 25+ years. Here's what lifecycle research says, and what happens to panels at the end of their life.",
    image: "/images/photos/crew-lifting-panel.jpg",
    readMins: 5,
    sections: [
      { h: "Counting the whole lifecycle", p: ["A fair comparison counts everything: mining, manufacturing, shipping, installation, operation and disposal. The National Renewable Energy Laboratory (NREL) reviewed hundreds of lifecycle studies and found median emissions of roughly 40 grams of CO₂ per kWh for solar, compared with about 490 grams for natural gas and about 1,000 grams for coal."] },
      { h: "Energy payback in a few years", p: ["The energy used to make a panel is typically recovered within its first few years on a roof. After that, everything it produces for the rest of its 25-to-30-year life is a clean-energy surplus."] },
      { h: "What panels are made of", p: ["By weight, a panel is mostly glass and an aluminum frame, with copper wiring, a thin layer of silicon cells and a plastic backsheet. Most of that material can be recovered and reused."] },
      { h: "Recycling and reuse", p: ["Dedicated solar recycling programs are growing quickly across the US, and panels removed in good condition can often be reused. Repair also matters: fixing a faulty connector or inverter keeps a working array on the roof instead of in the waste stream, which is why we service systems of any brand."] },
      { h: "Building it to last", p: ["The greenest panel is the one that keeps working. Proper flashing, correct wiring and code-compliant installs avoid early failures, so your system delivers its full lifetime of clean power."] },
    ],
  },
  {
    slug: "illinois-clean-energy-goals",
    tag: "Sustainability",
    title: "Illinois' Path to 100% Clean Energy, and Where Your Roof Fits In",
    description:
      "Illinois has committed to 100% clean energy by 2050. Here's what that means, the programs funding it, and how rooftop solar in Chicagoland helps get there.",
    image: "/images/photos/installer-sunny-roof.jpg",
    readMins: 4,
    sections: [
      { h: "The goal", p: ["Under the Climate and Equitable Jobs Act (CEJA), signed in 2021, Illinois set a path to 100% clean energy by 2050, with major milestones for renewable energy along the way. It is one of the most ambitious state climate laws in the country."] },
      { h: "How the state is paying for it", p: ["Programs like Illinois Shines pay solar owners for the renewable energy credits their systems create, which lowers the cost of going solar. Illinois Solar for All extends those savings to income-eligible households, non-profits and public facilities. 4A Solar is a participating Illinois Shines contractor."] },
      { h: "Why rooftops matter", p: ["Rooftop and community solar produce clean power right where it's used, ease strain on the grid, and keep energy dollars in local communities. Every system in Chicagoland moves the state closer to its target."] },
      { h: "Jobs and equity", p: ["CEJA also invests in clean-energy workforce training, including pathways for returning citizens and people from communities hit hardest by pollution. That's part of why we offer a Second Chance installer trainee position."] },
    ],
  },
  {
    slug: "fossil-fuels-fracking-and-climate",
    tag: "Sustainability",
    title: "Fossil Fuels, Fracking & CO₂: What Your Electricity Really Costs the Planet",
    description:
      "Coal, natural gas and fracking explained in plain English: how they drive climate change through CO₂ and methane, their local impacts, and how rooftop solar takes you off that fuel cycle.",
    image: "/images/photos/commercial-crew.jpg",
    readMins: 6,
    sections: [
      { h: "Why fossil fuels warm the planet", p: ["Coal, oil and natural gas are carbon stored underground for millions of years. Burning them releases that carbon as carbon dioxide (CO₂), which traps heat in the atmosphere. Atmospheric CO₂ is now above 420 parts per million, compared with about 280 before the industrial era, according to NOAA, and the Intergovernmental Panel on Climate Change (IPCC) identifies fossil fuel burning as the main cause of today's warming."] },
      { h: "Coal: the dirtiest electricity", p: ["Coal produces roughly 1,000 grams of CO₂ for every kilowatt-hour of electricity over its lifecycle, about 25 times more than solar. Coal plants also emit mercury, sulfur dioxide, nitrogen oxides and fine particulates that affect air quality and health, and leave behind large volumes of coal ash."] },
      { h: "Natural gas isn't as clean as it sounds", p: ["Gas plants emit about half the CO₂ of coal when they burn fuel, but natural gas is mostly methane. Methane that escapes before it's burned (from wells, pipelines, compressors and storage) traps more than 80 times as much heat as CO₂ over a 20-year period, according to the IPCC. Even small leak rates erase much of gas's advantage over coal."] },
      { h: "What fracking is", p: ["Much of America's natural gas comes from hydraulic fracturing, or fracking: drilling into shale rock and pumping in water, sand and chemicals at high pressure to crack the rock and release gas."], list: ["Large water use: a single well can require millions of gallons", "Wastewater: fluid that returns to the surface contains salts, chemicals and naturally occurring radioactive material, and must be disposed of", "Earthquakes: the U.S. Geological Survey links injecting this wastewater deep underground to increased earthquakes in some regions", "Methane leaks and local air pollution around well sites"] },
      { h: "The fuel cycle never ends", p: ["Fossil-fuel power plants have to keep mining, drilling and burning for as long as they run, and their fuel costs swing with global markets. Your electric bill carries that volatility."] },
      { h: "Stepping off it with solar", p: ["Solar panels burn nothing. Once they're on your roof they produce electricity with no fuel, no combustion, no water and no emissions for 25 years or more. A typical 8 kW Chicagoland system avoids roughly 6.7 tons of CO₂ a year, and pairing it with a battery and an EV shifts even more of your life away from fossil fuels."] },
    ],
  },
  {
    slug: "know-before-you-go-solar",
    tag: "Guide",
    title: "Know Before You Go Solar: 9 Things Illinois Homeowners Should Know",
    description:
      "What to check before you sign a solar contract in Illinois: your roof, your real usage, net metering, incentives, loans, leases and the questions to ask any installer.",
    image: "/images/photos/tile-roof-home.jpg",
    readMins: 5,
    sections: [
      { h: "1. Your roof comes first", p: ["Solar panels last 25 years or more. If your roof has less than 10 to 15 years left, plan the roof work first. Taking panels off and putting them back later costs extra."] },
      { h: "2. Bigger isn't always better", p: ["A system should match the electricity you use. In Illinois, power you send to the grid earns less than power you use at home, so extra panels take longer to pay off. Ask for a design based on 12 months of bills."] },
      { h: "3. Net metering changed in 2025", p: ["ComEd customers who connected after January 1, 2025 get credits for the supply part of their rate, not delivery. If a quote still assumes full credit for every kilowatt-hour, its savings are too high."] },
      { h: "4. The federal tax credit for homeowners has ended", p: ["The 30% credit for home systems you own covered installations finished by December 31, 2025. If a newer quote still subtracts it, ask why."] },
      { h: "5. Illinois incentives are still available", p: ["Illinois Shines pays for the renewable energy credits your system earns, and ComEd offers a rebate based on system size. Ask how much of the Illinois Shines payment comes to you, and get it in writing."] },
      { h: "6. A low monthly payment can cost more", p: ["Compare the total you'll pay, not just the monthly amount. Check the interest rate, any dealer fee added to the loan, and whether the payment goes up later."] },
      { h: "7. With a lease, you don't own the system", p: ["A lease can mean no upfront cost, but the owner keeps the incentives. Check how much the payment rises each year and what happens if you sell your home."] },
      { h: "8. Solar alone won't keep the lights on", p: ["Most solar systems shut off in a power outage to protect line workers. If backup matters to you, ask for a battery and which circuits it would run."] },
      { h: "9. Check who does the work", p: ["Before you sign, ask:"], list: ["Are you NABCEP certified, and who designs my system?", "Does your own crew install it?", "Who handles permits, ComEd and Illinois Shines paperwork?", "Who do I call if something stops working in year five?"] },
    ],
  },
];
