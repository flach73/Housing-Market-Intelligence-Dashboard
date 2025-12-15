# Housing Market Intelligence Dashboard

A free, public-facing real estate analytics platform providing actionable housing market insights for individual investors and homebuyers.

![Next.js](https://img.shields.io/badge/Next.js-14-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8)

## Overview

This dashboard aggregates housing data from multiple sources to deliver comprehensive market analysis without the enterprise price tag. It bridges the gap between raw data exports (Zillow CSVs) and expensive enterprise tools (CoStar) by providing clean visualizations and investment-focused metrics.

### Key Features

- **National Overview** - Median prices, YoY trends, mortgage rates, and market rankings
- **Metro Deep Dives** - Detailed analysis for 20+ major US metros with price history, inventory, and affordability metrics
- **Multi-Metro Comparison** - Side-by-side comparison of up to 4 markets
- **Affordability Calculator** - Calculate monthly payments, DTI ratios, and maximum budget based on income
- **Investment Analysis** - Price-to-rent ratios, rental yields, and market condition indicators

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, React 18
- **Styling**: Tailwind CSS with dark theme
- **Charts**: Recharts
- **Database**: Supabase PostgreSQL (optional - runs with demo data)
- **Deployment**: Vercel-ready

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/housing-market-dashboard.git
cd housing-market-dashboard

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the dashboard.

### Environment Variables (Optional)

For live data, create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

The app runs with realistic demo data if no database is configured.

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx           # Homepage - national overview
│   ├── metro/[id]/        # Individual metro detail pages
│   ├── metros/            # All markets table view
│   ├── compare/           # Multi-metro comparison
│   └── calculator/        # Standalone affordability calculator
├── components/            # Reusable UI components
│   ├── MetricCard.tsx     # Key stat display with trends
│   ├── PriceChart.tsx     # Time series visualizations
│   ├── MetroSelector.tsx  # Searchable metro dropdown
│   └── AffordabilityCalculator.tsx
├── lib/
│   ├── calculations.ts    # Financial formulas (mortgage, affordability)
│   ├── demo-data.ts       # Realistic sample data generator
│   └── supabase.ts        # Database client
└── types/                 # TypeScript interfaces
```

## Data Sources

The ETL pipeline is designed to ingest from:

- **Zillow Research** - ZHVI (home values), ZORI (rents)
- **Redfin Data Center** - Market activity metrics
- **FRED API** - Mortgage rates (MORTGAGE30US)
- **FHFA** - House Price Index

ETL scripts are located in `/etl/extractors/`.

## Database Schema

See `/database/schema.sql` for the complete PostgreSQL schema including:

- `metros` - Geographic regions with identifiers
- `housing_metrics` - Time series price and inventory data
- `economic_indicators` - Income, employment, population
- `national_rates` - Mortgage rates and national aggregates

## Deployment

### Vercel (Recommended)

```bash
npm install -g vercel
vercel
```

### Docker

```bash
docker build -t housing-dashboard .
docker run -p 3000:3000 housing-dashboard
```

## Screenshots

**National Overview**
- Key metrics cards with sparklines
- 5-year price trend chart
- Hottest/cooling market rankings

**Metro Detail**
- Tabbed interface (Prices, Inventory, Affordability, Investment)
- Interactive time series charts
- Sidebar with market summary

**Compare Markets**
- Multi-line price comparison
- Side-by-side metrics table

## License

MIT

## Contributing

Contributions welcome! Please open an issue or PR.
