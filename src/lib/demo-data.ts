import { Metro, HousingMetrics, MetroWithMetrics, NationalOverview, TimeSeriesPoint } from '@/types';

// Seeded random for deterministic results
function seededRandom(seed: number): () => number {
  return function() {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
}

// Demo metros with realistic data
export const demoMetros: Metro[] = [
  { id: 1, name: 'Phoenix, AZ', state: 'AZ', cbsa_code: '38060', zillow_region_id: '38060', redfin_region_id: null, fhfa_msa_code: null, population: 4948203, created_at: '2024-01-01' },
  { id: 2, name: 'Miami, FL', state: 'FL', cbsa_code: '33100', zillow_region_id: '33100', redfin_region_id: null, fhfa_msa_code: null, population: 6138333, created_at: '2024-01-01' },
  { id: 3, name: 'Tampa, FL', state: 'FL', cbsa_code: '45300', zillow_region_id: '45300', redfin_region_id: null, fhfa_msa_code: null, population: 3175275, created_at: '2024-01-01' },
  { id: 4, name: 'Charlotte, NC', state: 'NC', cbsa_code: '16740', zillow_region_id: '16740', redfin_region_id: null, fhfa_msa_code: null, population: 2660329, created_at: '2024-01-01' },
  { id: 5, name: 'Austin, TX', state: 'TX', cbsa_code: '12420', zillow_region_id: '12420', redfin_region_id: null, fhfa_msa_code: null, population: 2283371, created_at: '2024-01-01' },
  { id: 6, name: 'Las Vegas, NV', state: 'NV', cbsa_code: '29820', zillow_region_id: '29820', redfin_region_id: null, fhfa_msa_code: null, population: 2265461, created_at: '2024-01-01' },
  { id: 7, name: 'Denver, CO', state: 'CO', cbsa_code: '19740', zillow_region_id: '19740', redfin_region_id: null, fhfa_msa_code: null, population: 2963821, created_at: '2024-01-01' },
  { id: 8, name: 'San Francisco, CA', state: 'CA', cbsa_code: '41860', zillow_region_id: '41860', redfin_region_id: null, fhfa_msa_code: null, population: 4749008, created_at: '2024-01-01' },
  { id: 9, name: 'Seattle, WA', state: 'WA', cbsa_code: '42660', zillow_region_id: '42660', redfin_region_id: null, fhfa_msa_code: null, population: 4018762, created_at: '2024-01-01' },
  { id: 10, name: 'Nashville, TN', state: 'TN', cbsa_code: '34980', zillow_region_id: '34980', redfin_region_id: null, fhfa_msa_code: null, population: 1989519, created_at: '2024-01-01' },
  { id: 11, name: 'New York, NY', state: 'NY', cbsa_code: '35620', zillow_region_id: '35620', redfin_region_id: null, fhfa_msa_code: null, population: 19849399, created_at: '2024-01-01' },
  { id: 12, name: 'Los Angeles, CA', state: 'CA', cbsa_code: '31080', zillow_region_id: '31080', redfin_region_id: null, fhfa_msa_code: null, population: 13200998, created_at: '2024-01-01' },
  { id: 13, name: 'Chicago, IL', state: 'IL', cbsa_code: '16980', zillow_region_id: '16980', redfin_region_id: null, fhfa_msa_code: null, population: 9618502, created_at: '2024-01-01' },
  { id: 14, name: 'Dallas, TX', state: 'TX', cbsa_code: '19100', zillow_region_id: '19100', redfin_region_id: null, fhfa_msa_code: null, population: 7637387, created_at: '2024-01-01' },
  { id: 15, name: 'Houston, TX', state: 'TX', cbsa_code: '26420', zillow_region_id: '26420', redfin_region_id: null, fhfa_msa_code: null, population: 7122240, created_at: '2024-01-01' },
  { id: 16, name: 'Atlanta, GA', state: 'GA', cbsa_code: '12060', zillow_region_id: '12060', redfin_region_id: null, fhfa_msa_code: null, population: 6089815, created_at: '2024-01-01' },
  { id: 17, name: 'Boston, MA', state: 'MA', cbsa_code: '14460', zillow_region_id: '14460', redfin_region_id: null, fhfa_msa_code: null, population: 4941632, created_at: '2024-01-01' },
  { id: 18, name: 'San Diego, CA', state: 'CA', cbsa_code: '41740', zillow_region_id: '41740', redfin_region_id: null, fhfa_msa_code: null, population: 3298634, created_at: '2024-01-01' },
  { id: 19, name: 'Portland, OR', state: 'OR', cbsa_code: '38900', zillow_region_id: '38900', redfin_region_id: null, fhfa_msa_code: null, population: 2512859, created_at: '2024-01-01' },
  { id: 20, name: 'Raleigh, NC', state: 'NC', cbsa_code: '39580', zillow_region_id: '39580', redfin_region_id: null, fhfa_msa_code: null, population: 1413673, created_at: '2024-01-01' },
];

// Fixed price data for each metro (no randomness)
const metroData: Record<number, { price: number; rent: number; yoy: number; dom: number; inventory: number; pctAbove: number; pctDrops: number; supply: number }> = {
  1:  { price: 445000, rent: 1850, yoy: 5.2, dom: 32, inventory: 12500, pctAbove: 22, pctDrops: 18, supply: 2.8 },
  2:  { price: 585000, rent: 2650, yoy: 8.1, dom: 28, inventory: 9800, pctAbove: 28, pctDrops: 15, supply: 2.3 },
  3:  { price: 385000, rent: 1950, yoy: 6.4, dom: 35, inventory: 11200, pctAbove: 20, pctDrops: 20, supply: 3.1 },
  4:  { price: 395000, rent: 1750, yoy: 5.8, dom: 38, inventory: 10500, pctAbove: 18, pctDrops: 22, supply: 3.4 },
  5:  { price: 525000, rent: 1950, yoy: -2.1, dom: 52, inventory: 14200, pctAbove: 12, pctDrops: 32, supply: 4.2 },
  6:  { price: 420000, rent: 1650, yoy: -0.8, dom: 48, inventory: 13800, pctAbove: 14, pctDrops: 28, supply: 3.9 },
  7:  { price: 575000, rent: 2100, yoy: 3.2, dom: 42, inventory: 11800, pctAbove: 16, pctDrops: 25, supply: 3.2 },
  8:  { price: 1150000, rent: 3200, yoy: 4.8, dom: 38, inventory: 8500, pctAbove: 24, pctDrops: 18, supply: 2.6 },
  9:  { price: 725000, rent: 2450, yoy: 4.1, dom: 35, inventory: 9200, pctAbove: 22, pctDrops: 20, supply: 2.8 },
  10: { price: 465000, rent: 1900, yoy: 5.5, dom: 34, inventory: 10800, pctAbove: 20, pctDrops: 19, supply: 2.9 },
  11: { price: 615000, rent: 2800, yoy: 3.8, dom: 45, inventory: 15200, pctAbove: 18, pctDrops: 22, supply: 3.5 },
  12: { price: 885000, rent: 2950, yoy: 3.2, dom: 42, inventory: 12800, pctAbove: 20, pctDrops: 24, supply: 3.2 },
  13: { price: 335000, rent: 1750, yoy: 4.2, dom: 48, inventory: 18500, pctAbove: 15, pctDrops: 26, supply: 3.8 },
  14: { price: 395000, rent: 1800, yoy: 2.8, dom: 44, inventory: 16200, pctAbove: 16, pctDrops: 24, supply: 3.5 },
  15: { price: 325000, rent: 1650, yoy: 1.9, dom: 50, inventory: 19800, pctAbove: 14, pctDrops: 28, supply: 4.0 },
  16: { price: 385000, rent: 1850, yoy: 5.1, dom: 36, inventory: 14500, pctAbove: 19, pctDrops: 21, supply: 3.0 },
  17: { price: 695000, rent: 2750, yoy: 6.2, dom: 30, inventory: 7800, pctAbove: 26, pctDrops: 16, supply: 2.4 },
  18: { price: 895000, rent: 2850, yoy: 4.5, dom: 36, inventory: 8200, pctAbove: 23, pctDrops: 19, supply: 2.7 },
  19: { price: 535000, rent: 1950, yoy: 1.5, dom: 55, inventory: 12500, pctAbove: 13, pctDrops: 30, supply: 4.1 },
  20: { price: 435000, rent: 1750, yoy: 6.8, dom: 32, inventory: 9500, pctAbove: 21, pctDrops: 17, supply: 2.5 },
};

// Generate fixed metrics for each metro
function generateMetrics(metroId: number): HousingMetrics {
  const data = metroData[metroId] || { price: 400000, rent: 1800, yoy: 3.0, dom: 40, inventory: 12000, pctAbove: 18, pctDrops: 22, supply: 3.2 };
  
  return {
    id: metroId * 1000,
    metro_id: metroId,
    period_date: '2024-11-01',
    median_sale_price: data.price,
    median_list_price: Math.round(data.price * 1.02),
    median_price_per_sqft: Math.round(data.price / 2000),
    zhvi_value: data.price,
    homes_sold: Math.round(3500 + metroId * 100),
    new_listings: Math.round(4000 + metroId * 120),
    active_inventory: data.inventory,
    median_days_on_market: data.dom,
    pct_sold_above_list: data.pctAbove,
    pct_price_drops: data.pctDrops,
    zori_value: data.rent,
    price_to_rent_ratio: Math.round((data.price / (data.rent * 12)) * 10) / 10,
    months_of_supply: data.supply,
    source: 'combined',
    created_at: '2024-11-15',
  };
}

// Generate time series for a metro (deterministic)
export function generateMetroTimeSeries(metroId: number): HousingMetrics[] {
  const data = metroData[metroId] || { price: 400000, rent: 1800, yoy: 3.0, dom: 40, inventory: 12000, pctAbove: 18, pctDrops: 22, supply: 3.2 };
  const metrics: HousingMetrics[] = [];
  const rand = seededRandom(metroId * 12345);
  
  const startDate = new Date('2019-01-01');
  const endDate = new Date('2024-11-01');
  const current = new Date(startDate);
  
  let priceValue = data.price * 0.65;
  let rentValue = data.rent * 0.75;
  
  let id = metroId * 1000;
  
  while (current <= endDate) {
    const year = current.getFullYear();
    const month = current.getMonth();
    
    // Simulate market cycles
    let trendMultiplier = 1;
    if (year === 2020 && month >= 6) trendMultiplier = 1.5;
    if (year === 2021) trendMultiplier = 2.0;
    if (year === 2022 && month <= 6) trendMultiplier = 1.5;
    if (year === 2022 && month > 6) trendMultiplier = 0.5;
    if (year === 2023) trendMultiplier = 0.3;
    if (year === 2024) trendMultiplier = data.yoy > 0 ? 0.8 : -0.5;
    
    const baseTrend = data.yoy > 0 ? 0.4 : -0.1;
    const monthlyTrend = (baseTrend / 12) * trendMultiplier;
    const volatility = 0.015;
    
    priceValue = priceValue * (1 + monthlyTrend / 100 + (rand() - 0.5) * volatility);
    rentValue = rentValue * (1 + monthlyTrend / 200 + (rand() - 0.5) * volatility * 0.5);
    
    const price = Math.round(priceValue);
    const rent = Math.round(rentValue);
    
    metrics.push({
      id: id++,
      metro_id: metroId,
      period_date: current.toISOString().split('T')[0],
      median_sale_price: price,
      median_list_price: Math.round(price * 1.02),
      median_price_per_sqft: Math.round(price / 2000),
      zhvi_value: price,
      homes_sold: Math.round(3000 + rand() * 2000),
      new_listings: Math.round(3500 + rand() * 2500),
      active_inventory: Math.round(data.inventory * (0.8 + rand() * 0.4)),
      median_days_on_market: Math.round(data.dom * (0.7 + rand() * 0.6)),
      pct_sold_above_list: Math.round(data.pctAbove * (0.8 + rand() * 0.4)),
      pct_price_drops: Math.round(data.pctDrops * (0.8 + rand() * 0.4)),
      zori_value: rent,
      price_to_rent_ratio: Math.round((price / (rent * 12)) * 10) / 10,
      months_of_supply: Math.round(data.supply * (0.8 + rand() * 0.4) * 10) / 10,
      source: 'combined',
      created_at: current.toISOString(),
    });
    
    current.setMonth(current.getMonth() + 1);
  }
  
  return metrics;
}

// Create metros with metrics (static, no randomness at module level)
export const demoMetrosWithMetrics: MetroWithMetrics[] = demoMetros.map(metro => {
  const data = metroData[metro.id];
  const metrics = generateMetrics(metro.id);
  
  return {
    ...metro,
    latest_metrics: metrics,
    yoy_change: data?.yoy || 3.0,
  };
});

// Sort by YoY change for top/bottom lists (stable order)
const sortedByYoY = [...demoMetrosWithMetrics].sort((a, b) => (b.yoy_change || 0) - (a.yoy_change || 0));

// National price history (fixed data)
const nationalPriceHistory: TimeSeriesPoint[] = [];
const historyRand = seededRandom(99999);
let nationalPrice = 280000;
const histStart = new Date('2019-01-01');
const histEnd = new Date('2024-11-01');
const histCurrent = new Date(histStart);

while (histCurrent <= histEnd) {
  const year = histCurrent.getFullYear();
  const month = histCurrent.getMonth();
  
  let trend = 0.3;
  if (year === 2020 && month >= 6) trend = 0.6;
  if (year === 2021) trend = 1.2;
  if (year === 2022 && month <= 6) trend = 0.8;
  if (year === 2022 && month > 6) trend = 0.1;
  if (year === 2023) trend = 0.2;
  if (year === 2024) trend = 0.35;
  
  nationalPrice = nationalPrice * (1 + trend / 100 + (historyRand() - 0.5) * 0.01);
  
  nationalPriceHistory.push({
    date: histCurrent.toISOString().split('T')[0],
    value: Math.round(nationalPrice),
  });
  
  histCurrent.setMonth(histCurrent.getMonth() + 1);
}

// National overview data
export const demoNationalOverview: NationalOverview = {
  medianPrice: 412000,
  yoyChange: 4.2,
  medianDaysOnMarket: 45,
  mortgageRate: 6.79,
  priceHistory: nationalPriceHistory,
  topAppreciating: sortedByYoY.slice(0, 5),
  cooling: sortedByYoY.slice(-5).reverse(),
};

// Get a metro by ID
export function getDemoMetro(id: number): Metro | undefined {
  return demoMetros.find(m => m.id === id);
}

// Get metro with full time series
export function getDemoMetroWithTimeSeries(id: number) {
  const metro = getDemoMetro(id);
  if (!metro) return null;
  
  const metrics = generateMetroTimeSeries(id);
  const latestMetrics = metrics[metrics.length - 1];
  const yearAgoMetrics = metrics[metrics.length - 13] || metrics[0];
  
  const yoyChange = latestMetrics && yearAgoMetrics
    ? ((latestMetrics.zhvi_value! - yearAgoMetrics.zhvi_value!) / yearAgoMetrics.zhvi_value!) * 100
    : 0;
  
  return {
    metro,
    metrics,
    latestMetrics,
    yoyChange,
  };
}

// Search metros
export function searchDemoMetros(query: string): MetroWithMetrics[] {
  const lowerQuery = query.toLowerCase();
  return demoMetrosWithMetrics.filter(
    m => m.name.toLowerCase().includes(lowerQuery) ||
         m.state.toLowerCase().includes(lowerQuery)
  );
}

// Mortgage rate history
export const demoMortgageRates: TimeSeriesPoint[] = [
  { date: '2019-01-01', value: 4.51 },
  { date: '2019-06-01', value: 3.73 },
  { date: '2020-01-01', value: 3.62 },
  { date: '2020-06-01', value: 3.13 },
  { date: '2021-01-01', value: 2.65 },
  { date: '2021-06-01', value: 2.98 },
  { date: '2022-01-01', value: 3.55 },
  { date: '2022-06-01', value: 5.81 },
  { date: '2023-01-01', value: 6.27 },
  { date: '2023-06-01', value: 6.71 },
  { date: '2024-01-01', value: 6.64 },
  { date: '2024-06-01', value: 6.92 },
  { date: '2024-11-01', value: 6.79 },
];
