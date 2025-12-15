// Metro area reference
export interface Metro {
  id: number;
  name: string;
  zillow_region_id: string | null;
  redfin_region_id: string | null;
  fhfa_msa_code: string | null;
  cbsa_code: string | null;
  state: string;
  population: number | null;
  created_at: string;
}

// Monthly housing metrics
export interface HousingMetrics {
  id: number;
  metro_id: number;
  period_date: string;
  
  // Price metrics
  median_sale_price: number | null;
  median_list_price: number | null;
  median_price_per_sqft: number | null;
  zhvi_value: number | null;
  
  // Volume metrics
  homes_sold: number | null;
  new_listings: number | null;
  active_inventory: number | null;
  
  // Market speed
  median_days_on_market: number | null;
  pct_sold_above_list: number | null;
  pct_price_drops: number | null;
  
  // Rental metrics
  zori_value: number | null;
  
  // Calculated fields
  price_to_rent_ratio: number | null;
  months_of_supply: number | null;
  
  source: 'zillow' | 'redfin' | 'combined';
  created_at: string;
}

// Economic indicators
export interface EconomicIndicators {
  id: number;
  metro_id: number;
  period_date: string;
  median_household_income: number | null;
  unemployment_rate: number | null;
  population_growth_yoy: number | null;
  source: string;
  created_at: string;
}

// National rates
export interface NationalRates {
  id: number;
  period_date: string;
  mortgage_30yr_rate: number | null;
  mortgage_15yr_rate: number | null;
  source: string;
  created_at: string;
}

// Combined metro with latest metrics for list view
export interface MetroWithMetrics extends Metro {
  latest_metrics: HousingMetrics | null;
  yoy_change: number | null;
}

// Time series data point
export interface TimeSeriesPoint {
  date: string;
  value: number;
}

// Comparison data structure
export interface MetroComparison {
  metro: Metro;
  metrics: HousingMetrics[];
  current: HousingMetrics | null;
  yoy_price_change: number | null;
  price_to_income: number | null;
}

// Affordability calculation inputs
export interface AffordabilityInputs {
  homePrice: number;
  downPaymentPercent: number;
  interestRate: number;
  loanTermYears: number;
  annualIncome: number;
  propertyTaxRate: number;
  insuranceAnnual: number;
}

// Affordability calculation results
export interface AffordabilityResults {
  loanAmount: number;
  monthlyPrincipalInterest: number;
  monthlyPropertyTax: number;
  monthlyInsurance: number;
  totalMonthlyPayment: number;
  debtToIncomeRatio: number;
  priceToIncomeRatio: number;
  isAffordable: boolean;
}

// API response types
export interface MetrosApiResponse {
  metros: MetroWithMetrics[];
  total: number;
}

export interface MetroDetailApiResponse {
  metro: Metro;
  metrics: HousingMetrics[];
  economic: EconomicIndicators[];
}

export interface NationalOverview {
  medianPrice: number;
  yoyChange: number;
  medianDaysOnMarket: number;
  mortgageRate: number;
  priceHistory: TimeSeriesPoint[];
  topAppreciating: MetroWithMetrics[];
  cooling: MetroWithMetrics[];
}
