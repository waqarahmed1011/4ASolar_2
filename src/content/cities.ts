// Chicagoland city pages. Facts here are intentionally conservative: utility, county,
// typical housing stock and well-known local considerations. Keep claims verifiable.

export type Region = "Chicago" | "North Shore" | "North & Northwest Suburbs" | "West Suburbs" | "South & Southwest Suburbs";

export interface City {
  slug: string;
  name: string;
  county: string;
  region: Region;
  utility: "ComEd" | "Naperville Electric Utility";
  image: string;
  intro: string;
  housing: string;
  local: string[];
  neighborhoods?: string[];
  nearby: string[];
}

export const CITIES: City[] = [
  {
    slug: "chicago",
    name: "Chicago",
    county: "Cook County",
    region: "Chicago",
    utility: "ComEd",
    image: "/images/stock/chicago-skyline.jpg",
    intro:
      "Chicago is home base. From bungalows and two-flats to greystones, new construction and commercial roofs, we design solar that fits the city's tight lots, flat roofs and older electrical services.",
    housing:
      "Chicago's housing stock leans on flat and low-slope roofs, brick bungalows, two- and three-flats and narrow lots — all of which change how racking, setbacks and conduit runs are designed.",
    local: [
      "Flat-roof ballasted and tilt-up racking for two-flats, three-flats and commercial buildings",
      "Permitting through the City of Chicago Department of Buildings",
      "Older 60–100 amp services evaluated for upgrades before solar, batteries or EV charging",
      "Multi-unit and condo association projects, including shared-roof planning",
    ],
    neighborhoods: ["Lincoln Park", "Lakeview", "Logan Square", "Edgewater", "Rogers Park", "Jefferson Park", "Portage Park", "Beverly", "Mount Greenwood", "Hyde Park", "Bridgeport", "Norwood Park"],
    nearby: ["evanston", "skokie", "oak-park", "park-ridge"],
  },
  {
    slug: "evanston",
    name: "Evanston",
    county: "Cook County",
    region: "North Shore",
    utility: "ComEd",
    image: "/images/stock/modern-home.jpg",
    intro:
      "Evanston homeowners and institutions have long led on sustainability. We design systems for the city's mature tree canopy and older homes — sized to what your roof can actually produce.",
    housing:
      "Many Evanston homes are older Victorians, foursquares and Tudors with complex rooflines and significant tree shade, so careful shade analysis matters more here than almost anywhere in Chicagoland.",
    local: [
      "Detailed shade analysis for heavily treed lots",
      "Panel-level electronics (microinverters/optimizers) for complex, multi-plane roofs",
      "Battery storage for backup during storm-related outages",
      "Solar for congregations, schools and non-profits",
    ],
    nearby: ["skokie", "wilmette", "chicago", "glenview"],
  },
  {
    slug: "skokie",
    name: "Skokie",
    county: "Cook County",
    region: "North & Northwest Suburbs",
    utility: "ComEd",
    image: "/images/stock/installer-roof.jpg",
    intro:
      "Skokie's mid-century ranches and split-levels often have wide, simple roof planes — great candidates for straightforward, high-production solar systems.",
    housing:
      "Ranches, split-levels and brick Georgians from the 1950s–60s are common, often with good south- or west-facing roof area and electrical panels worth checking before adding solar plus EV charging.",
    local: [
      "Simple, cost-effective layouts on wide ranch and split-level roofs",
      "Electrical panel evaluations for solar + EV charger combinations",
      "Commercial solar for light-industrial and retail buildings",
      "Fast service for nearby Niles, Morton Grove and Lincolnwood",
    ],
    nearby: ["evanston", "niles", "morton-grove", "glenview"],
  },
  {
    slug: "oak-park",
    name: "Oak Park",
    county: "Cook County",
    region: "West Suburbs",
    utility: "ComEd",
    image: "/images/stock/panels-trees.jpg",
    intro:
      "Oak Park pairs a strong environmental ethic with one of the country's best-known collections of historic architecture. We design solar that respects both.",
    housing:
      "Prairie-style, Victorian and foursquare homes — some within historic districts — often need thoughtful panel placement and attention to local preservation review.",
    local: [
      "Low-profile layouts that respect architecture and sightlines",
      "Guidance on historic district review where it applies",
      "Shade analysis for mature parkway trees",
      "Battery backup and EV charging for older electrical services",
    ],
    nearby: ["chicago", "elmhurst", "downers-grove", "park-ridge"],
  },
  {
    slug: "naperville",
    name: "Naperville",
    county: "DuPage & Will Counties",
    region: "West Suburbs",
    utility: "Naperville Electric Utility",
    image: "/images/stock/modern-home.jpg",
    intro:
      "Naperville is served by its own municipal electric utility, not ComEd — which changes how interconnection and export credits work. We design and file with that in mind.",
    housing:
      "Large two-story homes from the 1980s onward with spacious, often south-facing roof planes make Naperville well suited to larger residential systems, batteries and EV charging.",
    local: [
      "Interconnection with the City of Naperville's Department of Public Utilities–Electric",
      "Sizing based on Naperville's own export credit rules (ComEd rebates don't apply)",
      "Larger home systems with battery backup and EV charging",
      "HOA-friendly design and documentation",
    ],
    nearby: ["downers-grove", "aurora", "joliet", "elmhurst"],
  },
  {
    slug: "schaumburg",
    name: "Schaumburg",
    county: "Cook County",
    region: "North & Northwest Suburbs",
    utility: "ComEd",
    image: "/images/stock/commercial-rooftop.jpg",
    intro:
      "From townhome communities to big-box retail and office parks, Schaumburg has some of Chicagoland's best rooftop solar real estate — residential and commercial alike.",
    housing:
      "Newer subdivisions, townhomes with HOAs and a large concentration of commercial and office roofs.",
    local: [
      "Commercial rooftop solar with ROI and depreciation modeling",
      "HOA approvals and documentation for townhome communities",
      "EV charging for workplaces and multi-family properties",
      "Close to our founder's roots — Sam worked at Motorola in Schaumburg for a decade",
    ],
    nearby: ["arlington-heights", "palatine", "elgin", "des-plaines"],
  },
  {
    slug: "arlington-heights",
    name: "Arlington Heights",
    county: "Cook County",
    region: "North & Northwest Suburbs",
    utility: "ComEd",
    image: "/images/stock/array-sky.jpg",
    intro:
      "Arlington Heights homeowners want systems that look clean, last decades and pencil out. That's exactly how we design them.",
    housing: "A mix of post-war ranches, Cape Cods, 1990s two-stories and new infill construction.",
    local: [
      "Clean, symmetrical layouts with all-black panel options",
      "Solar for new construction and recent additions",
      "Battery backup for sump pumps and essentials",
      "Service and repair for existing systems from any installer",
    ],
    nearby: ["palatine", "schaumburg", "des-plaines", "northbrook"],
  },
  {
    slug: "des-plaines",
    name: "Des Plaines",
    county: "Cook County",
    region: "North & Northwest Suburbs",
    utility: "ComEd",
    image: "/images/stock/aerial-panels.jpg",
    intro: "Des Plaines homes and businesses near O'Hare can lock in lower energy costs with right-sized solar and storage.",
    housing: "Brick ranches, bungalows and split-levels, plus light-industrial and logistics buildings with large flat roofs.",
    local: [
      "Commercial and industrial rooftop systems",
      "Residential solar on brick ranches and bungalows",
      "Battery storage for backup power",
      "Maintenance and repair for existing systems",
    ],
    nearby: ["park-ridge", "niles", "arlington-heights", "schaumburg"],
  },
  {
    slug: "park-ridge",
    name: "Park Ridge",
    county: "Cook County",
    region: "North & Northwest Suburbs",
    utility: "ComEd",
    image: "/images/stock/modern-home.jpg",
    intro: "Park Ridge's classic homes and tree-lined streets call for careful, good-looking solar design.",
    housing: "Tudors, colonials, Cape Cods and new construction, often with mature trees and multi-plane roofs.",
    local: [
      "Shade analysis and panel-level optimization",
      "Aesthetic, low-profile installations",
      "Roof assessment and solar remove-and-reinstall when a new roof is due",
      "Battery backup and EV charging",
    ],
    nearby: ["des-plaines", "niles", "chicago", "glenview"],
  },
  {
    slug: "glenview",
    name: "Glenview",
    county: "Cook County",
    region: "North Shore",
    utility: "ComEd",
    image: "/images/stock/building-sunset.jpg",
    intro: "Glenview homeowners get engineer-designed systems that maximize production on larger roofs and integrate cleanly with batteries and EV charging.",
    housing: "Larger two-story homes, newer developments on the former naval air station land and mature-tree neighborhoods.",
    local: [
      "Larger residential systems with whole-home or partial backup",
      "EV charging for multi-car households",
      "HOA documentation for newer developments",
      "Ongoing monitoring and maintenance",
    ],
    nearby: ["northbrook", "wilmette", "skokie", "park-ridge"],
  },
  {
    slug: "wilmette",
    name: "Wilmette",
    county: "Cook County",
    region: "North Shore",
    utility: "ComEd",
    image: "/images/stock/panels-trees.jpg",
    intro: "On the North Shore, solar has to look as good as it performs. We design Wilmette systems to do both.",
    housing: "Historic and architecturally significant homes, mature trees and complex rooflines are common.",
    local: [
      "Discreet layouts and all-black equipment options",
      "Shade analysis for mature trees",
      "Battery backup for storm-related outages",
      "Roof coordination for slate, tile and cedar roofs",
    ],
    nearby: ["evanston", "glenview", "northbrook", "skokie"],
  },
  {
    slug: "northbrook",
    name: "Northbrook",
    county: "Cook County",
    region: "North Shore",
    utility: "ComEd",
    image: "/images/stock/array-sky.jpg",
    intro: "Northbrook homes and businesses can cut energy costs with solar, storage and EV charging designed by an engineer.",
    housing: "Spacious suburban homes, office parks and corporate campuses.",
    local: [
      "Residential solar with battery backup",
      "Commercial and office-park rooftop solar",
      "Workplace EV charging",
      "Inspections and repairs for existing systems",
    ],
    nearby: ["glenview", "wilmette", "arlington-heights", "skokie"],
  },
  {
    slug: "niles",
    name: "Niles",
    county: "Cook County",
    region: "North & Northwest Suburbs",
    utility: "ComEd",
    image: "/images/stock/installer-roof.jpg",
    intro: "Niles homes and businesses get simple, high-value solar from a team that's minutes away.",
    housing: "Brick ranches, split-levels and commercial corridors with retail and light-industrial roofs.",
    local: [
      "Straightforward layouts on ranch and split-level roofs",
      "Commercial solar for retail and light industrial",
      "EV charger installation",
      "Fast maintenance and repair response",
    ],
    nearby: ["morton-grove", "skokie", "park-ridge", "des-plaines"],
  },
  {
    slug: "morton-grove",
    name: "Morton Grove",
    county: "Cook County",
    region: "North & Northwest Suburbs",
    utility: "ComEd",
    image: "/images/stock/modern-home.jpg",
    intro: "Morton Grove is right in our backyard — local service from people who know the neighborhood.",
    housing: "Post-war brick homes, ranches and split-levels with practical roof planes for solar.",
    local: [
      "Right-sized residential systems",
      "Battery backup and EV charging",
      "Solar for local businesses and non-profits",
      "Quick-turnaround service and repairs",
    ],
    nearby: ["niles", "skokie", "glenview", "park-ridge"],
  },
  {
    slug: "palatine",
    name: "Palatine",
    county: "Cook County",
    region: "North & Northwest Suburbs",
    utility: "ComEd",
    image: "/images/stock/aerial-panels.jpg",
    intro: "Palatine families are using solar, batteries and EV chargers to take control of rising energy costs.",
    housing: "Suburban single-family homes and townhome communities, many with HOAs.",
    local: [
      "HOA-ready proposals and documentation",
      "Battery backup for essentials",
      "Home EV charging",
      "Service for existing systems",
    ],
    nearby: ["arlington-heights", "schaumburg", "northbrook", "elgin"],
  },
  {
    slug: "elmhurst",
    name: "Elmhurst",
    county: "DuPage County",
    region: "West Suburbs",
    utility: "ComEd",
    image: "/images/stock/panels-trees.jpg",
    intro: "Elmhurst homeowners get solar that's designed around mature trees, classic architecture and real-world usage.",
    housing: "Classic bungalows, colonials and many new-construction teardown rebuilds.",
    local: [
      "Solar for new construction and rebuilds",
      "Shade analysis for tree-lined streets",
      "Battery storage and EV charging",
      "Roof coordination for re-roofing projects",
    ],
    nearby: ["oak-park", "downers-grove", "naperville", "chicago"],
  },
  {
    slug: "downers-grove",
    name: "Downers Grove",
    county: "DuPage County",
    region: "West Suburbs",
    utility: "ComEd",
    image: "/images/stock/building-sunset.jpg",
    intro: "Downers Grove homes and businesses can lock in lower energy costs with engineer-designed solar.",
    housing: "Older homes near downtown, suburban two-stories and office/commercial properties along the I-88 corridor.",
    local: [
      "Residential solar with battery backup",
      "Commercial rooftop solar along the I-88 corridor",
      "EV charging for homes and workplaces",
      "Maintenance and monitoring",
    ],
    nearby: ["naperville", "elmhurst", "oak-park", "joliet"],
  },
  {
    slug: "aurora",
    name: "Aurora",
    county: "Kane, DuPage, Will & Kendall Counties",
    region: "West Suburbs",
    utility: "ComEd",
    image: "/images/stock/ground-array.jpg",
    intro: "From historic homes near the Fox River to newer subdivisions, Aurora has room for solar that pays off.",
    housing: "Historic homes, newer subdivisions with HOAs, and commercial and industrial properties.",
    local: [
      "Residential and HOA-community solar",
      "Commercial and industrial rooftop systems",
      "Ground-mount systems where space allows",
      "Battery storage and EV charging",
    ],
    nearby: ["naperville", "elgin", "joliet", "downers-grove"],
  },
  {
    slug: "joliet",
    name: "Joliet",
    county: "Will County",
    region: "South & Southwest Suburbs",
    utility: "ComEd",
    image: "/images/stock/field-panels.jpg",
    intro: "Joliet homes, farms and businesses have the space and sun for high-production solar systems.",
    housing: "Older city neighborhoods, newer subdivisions and larger rural and commercial properties.",
    local: [
      "Ground-mount systems for larger properties",
      "Commercial and agricultural solar",
      "Residential solar with battery backup",
      "Solar for non-profits and community organizations",
    ],
    nearby: ["naperville", "aurora", "orland-park", "downers-grove"],
  },
  {
    slug: "orland-park",
    name: "Orland Park",
    county: "Cook & Will Counties",
    region: "South & Southwest Suburbs",
    utility: "ComEd",
    image: "/images/stock/modern-home.jpg",
    intro: "Orland Park homeowners and businesses can cut energy costs with solar designed around real usage.",
    housing: "Suburban single-family homes, townhome communities and retail corridors.",
    local: [
      "Residential solar and battery backup",
      "Retail and commercial rooftop solar",
      "HOA approvals and documentation",
      "EV charging",
    ],
    nearby: ["joliet", "chicago", "downers-grove", "naperville"],
  },
  {
    slug: "elgin",
    name: "Elgin",
    county: "Kane & Cook Counties",
    region: "North & Northwest Suburbs",
    utility: "ComEd",
    image: "/images/stock/aerial-panels.jpg",
    intro: "Elgin's historic districts, newer subdivisions and industrial parks all have strong solar potential.",
    housing: "Historic homes near downtown, large newer subdivisions on the west side and industrial buildings.",
    local: [
      "Residential solar for historic and newer homes",
      "Industrial and commercial rooftop systems",
      "Battery storage and EV charging",
      "Repair and maintenance for existing systems",
    ],
    nearby: ["schaumburg", "palatine", "aurora", "arlington-heights"],
  },
];

export const CITY_BY_SLUG = Object.fromEntries(CITIES.map((c) => [c.slug, c]));

export const REGIONS: Region[] = ["Chicago", "North Shore", "North & Northwest Suburbs", "West Suburbs", "South & Southwest Suburbs"];
