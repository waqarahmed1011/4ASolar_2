// Climate figures used across the site. Keep sources linked and claims conservative.
export const CLIMATE = {
  // EPA Greenhouse Gas Equivalencies Calculator: avoided CO2 from grid electricity ≈ 0.7 t per MWh (national average).
  tonnesPerMwh: 0.7,
  // EPA: one urban tree seedling grown for 10 years sequesters ≈ 0.060 t CO2.
  tonnesPerTree10yr: 0.06,
  kwhPerKw: 1200, // typical Chicagoland annual yield
  // EPA equivalents per metric ton of CO2 avoided (Greenhouse Gas Equivalencies Calculator).
  equivalents: [
    { icon: "car", perTonne: 0.23325, label: "gasoline vehicles driven for one year" },
    { icon: "ev", perTonne: 0.72696, label: "electric vehicles driven for one year" },
    { icon: "miles", perTonne: 2546.56, label: "miles driven by an average gasoline vehicle" },
    { icon: "gasoline", perTonne: 112.524, label: "gallons of gasoline consumed" },
    { icon: "diesel", perTonne: 98.232, label: "gallons of diesel consumed" },
    { icon: "coal", perTonne: 1110.81, label: "pounds of coal burned" },
    { icon: "electricity", perTonne: 0.17153, label: "homes' electricity use for one year" },
    { icon: "home", perTonne: 0.11796, label: "homes' total energy use for one year" },
  ],
  sources: {
    epa: "https://www.epa.gov/energy/greenhouse-gas-equivalencies-calculator",
    nrelLca: "https://docs.nlr.gov/docs/fy13osti/56487.pdf",
  },
} as const;

// Systems installed by the team behind 4A Solar. `systems` is the published 100+ figure. `avgKw` is an ASSUMPTION
// (sizes mentioned in client reviews run from 14 panels to about 8 kW); replace both
// if 4A Solar supplies the real total installed kW.
export const INSTALLED_BASE = { systems: 100, avgKw: 6 } as const;

export const avoidedTonnes = (kwSystem: number, years = 1) => (kwSystem * CLIMATE.kwhPerKw * years * CLIMATE.tonnesPerMwh) / 1000;
