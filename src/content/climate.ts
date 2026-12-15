// Climate figures used across the site. Keep sources linked and claims conservative.
export const CLIMATE = {
  // EPA Greenhouse Gas Equivalencies Calculator: avoided CO2 from grid electricity ≈ 0.7 t per MWh (national average).
  tonnesPerMwh: 0.7,
  // EPA: one urban tree seedling grown for 10 years sequesters ≈ 0.060 t CO2.
  tonnesPerTree10yr: 0.06,
  kwhPerKw: 1200, // typical Chicagoland annual yield
  sources: {
    epa: "https://www.epa.gov/energy/greenhouse-gas-equivalencies-calculator",
    nrelLca: "https://www.nrel.gov/analysis/life-cycle-assessment.html",
  },
} as const;

export const avoidedTonnes = (kwSystem: number, years = 1) => (kwSystem * CLIMATE.kwhPerKw * years * CLIMATE.tonnesPerMwh) / 1000;
