// Questions and answers shown on the pages below. The chat assistant reads the same list,
// so edit answers here and both stay in step.
import type { FAQItem } from "@/components/page/FAQ";

export const FINANCING_FAQS: FAQItem[] = [
  { q: "Should I buy or lease solar?", a: "If you can use the incentives and want the most savings over the system's life, owning (cash or loan) usually wins. A lease or PPA can make sense if you want little upfront cost and no responsibility for maintenance. We'll show you both side by side." },
  { q: "Can I finance solar with $0 down?", a: "Often, yes. Many solar loans offer $0-down options, subject to credit approval. We'll help you compare rates and terms so you understand exactly what you're signing." },
  { q: "Does financing affect my Illinois Shines incentive?", a: "With a cash purchase or loan, you own the system and the REC incentive value comes to you. With a lease or PPA, the system owner receives it and passes the value on through your rate." },
  { q: "Is there financing for low-income households?", a: "Yes. Illinois Solar for All offers solar for income-eligible households with no upfront cost and guaranteed savings. 4A Solar is a participating contractor — ask us whether you qualify." },
  { q: "How do businesses finance solar?", a: "Options include cash, equipment loans, leases/PPAs and C-PACE where available. Eligible commercial projects may also benefit from federal tax credits and accelerated depreciation — talk to your tax advisor about your specifics." },
];

export const INCENTIVE_FAQS: FAQItem[] = [
  { q: "Can homeowners still get the 30% federal solar tax credit?", a: "No. The federal residential clean energy credit (Section 25D) ended for homeowner-owned systems with installation completed after December 31, 2025. Illinois Shines REC payments and ComEd rebates are still available and can meaningfully reduce your net cost." },
  { q: "How do Illinois Shines payments work?", a: "Your solar system earns one REC for every megawatt-hour it produces. Through Illinois Shines, utilities buy those RECs under a multi-year contract. The payment flows through your approved vendor and is commonly passed to you as an upfront incentive or price reduction." },
  { q: "What changed with ComEd net metering in 2025?", a: "Systems interconnected before January 1, 2025 kept full retail net metering. Newer systems receive credits for the supply portion of exported electricity, plus access to ComEd's distributed generation rebate. That makes right-sizing and battery storage more important than ever." },
  { q: "Do incentives ever change?", a: "Yes — often. Program capacity, prices and rules are updated regularly. We track the latest Illinois Power Agency and ComEd updates and will show you exactly what's available at the time of your project. This page is educational and not tax advice." },
];

export const HOW_SOLAR_WORKS_FAQS: FAQItem[] = [
  { q: "How do solar panels make electricity?", a: "Silicon solar cells absorb sunlight, which frees electrons. The cell's built-in electric field pushes those electrons in one direction, creating direct current (DC) electricity. An inverter then converts it to the alternating current (AC) your home uses." },
  { q: "Do solar panels work at night or on cloudy days?", a: "Panels produce nothing at night and less on heavy overcast days. At night your home runs on a battery (if you have one) and the grid. Over a year, sunny-day production and net-metering credits balance that out." },
  { q: "Will my solar panels work during a power outage?", a: "Not on their own. Grid-tied inverters shut off when the grid goes down so they can't send power onto lines crews are repairing (anti-islanding). With a battery and backup gateway, your home disconnects from the grid and keeps essential circuits running." },
  { q: "What's the difference between a string inverter and microinverters?", a: "A string inverter is one box on the wall that converts power for a series of panels: cost-effective for open, unshaded roofs. Microinverters sit under each panel, so shade on one doesn't reduce the others, and you get panel-level monitoring." },
  { q: "What happens to the extra power my panels make?", a: "It charges your battery first if you have one, then flows to the ComEd grid through a bi-directional meter. Exported energy earns bill credits through net metering." },
  { q: "How much electricity does solar produce in Chicago?", a: "A typical Chicagoland system produces roughly 1,100–1,300 kWh per year for every kilowatt of panels, so an 8 kW system makes about 9,000–10,000 kWh a year." },
];

export const ROOF_CHECK_FAQS: FAQItem[] = [
  { q: "Is this a quote from 4A Solar?", a: "No. The calculator uses average market prices for your state so you can plan. We price your project after reviewing your roof, your bills and the equipment you want." },
  { q: "How accurate is the roof check?", a: "It's a quick estimate. Where satellite roof data is available, it uses your actual roof area, pitch and sun exposure; otherwise it uses sunlight data for your location. Your free engineer-reviewed report confirms shading, roof condition and the exact layout." },
  { q: "What makes a roof good for solar?", a: "South-, west- or east-facing roof planes with little shade, enough open area for panels, and a roof with at least 10–15 years of life left. Flat roofs work well too with tilt racking." },
  { q: "My roof is old. Can I still go solar?", a: "Yes — our team handles roof work too. If your roof is near the end of its life, we'll recommend replacing it first or coordinate the timing, so you don't pay to remove panels later." },
  { q: "What if my roof is shaded?", a: "Partial shade can often be managed with microinverters or optimizers and smart panel placement. In some cases a ground mount or a smaller, well-placed system is the better choice." },
];

export const SUSTAINABILITY_FAQS: FAQItem[] = [
  { q: "How much CO₂ does home solar save?", a: "A typical 8 kW Chicagoland system makes about 9,600 kWh a year. Using the EPA's average for grid electricity (about 0.7 metric tons of CO₂ per MWh), that's roughly 6.7 tons of CO₂ avoided every year, and well over 150 tons across its life." },
  { q: "Isn't making solar panels bad for the environment?", a: "Manufacturing does use energy, but a panel typically pays that energy back within its first few years of operation and then produces clean power for 25 years or more. Across their full lifecycle, NREL research puts solar at roughly 40 grams of CO₂ per kWh, compared with about 1,000 grams for coal and around 490 for natural gas." },
  { q: "Can solar panels be recycled?", a: "Yes. Panels are mostly glass and aluminum, with copper wiring and silicon cells, and most of that material can be recovered. Dedicated solar recycling programs are growing quickly in the US." },
  { q: "Can my home or business be carbon neutral with solar?", a: "Solar can cover most or all of your electricity use, which is often the biggest single piece of a home's or small business's carbon footprint. Pair it with a battery, an EV and efficient electric heating and you can get very close to net-zero." },
];

export const SOLAR_MYTHS: FAQItem[] = [
  { q: "Myth: Solar doesn't work in Chicago.", a: "Fact: Germany — far cloudier than Illinois — is a world leader in solar. Panels run on light, not heat, and work more efficiently in cold weather. Chicagoland gets plenty of sun for solar to pay off." },
  { q: "Myth: Snow ruins solar panels.", a: "Fact: Panels are rated for heavy snow loads. Snow usually slides off tilted panels quickly, and winter is only a small share of annual production anyway." },
  { q: "Myth: Solar panels damage your roof.", a: "Fact: Properly flashed mounts protect your roof, and panels shade it from UV and weather. Our team is skilled in both roofing and solar, so penetrations are done right." },
  { q: "Myth: Solar requires a lot of maintenance.", a: "Fact: Solar has no moving parts. Occasional inspections and cleaning keep it at peak output — and monitoring alerts you if anything changes." },
  { q: "Myth: Bigger is always better.", a: "Fact: Since 2025, ComEd credits exports at the supply rate, so oversizing wastes money. The right size, based on your real usage, delivers the best return." },
];

export const CAREERS_FAQS: FAQItem[] = [
  { q: "I have a criminal record. Can I still apply?", a: "Yes. 4A Solar is a second-chance employer. A conviction history does not automatically disqualify anyone — we look at each person individually and focus on who you are today and your willingness to learn." },
  { q: "Why does 4A Solar hire returning citizens?", a: "Illinois' clean energy law (CEJA) and the Illinois Shines Equity Accountability System encourage solar companies to build a workforce that includes equity eligible persons — including returning residents and graduates of state clean jobs training programs. We believe in it: solar is a career that can change lives." },
  { q: "Do I need experience or a résumé?", a: "No. For the Second Chance Installer Trainee role, we provide paid on-the-job training. If you don't have a résumé, just tell us about yourself in the application." },
  { q: "What could my career path look like?", a: "Trainees can grow into installer, lead installer and electrical roles, with support toward industry certifications like OSHA 10 and NABCEP PV Associate. Our founder has trained 200+ solar professionals — teaching is in our DNA." },
];
