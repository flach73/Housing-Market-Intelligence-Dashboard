'use client';

import { useState, use } from 'react';
import Link from 'next/link';
import { ArrowLeft, Plus, TrendingUp, TrendingDown, Home, DollarSign, Clock, Package } from 'lucide-react';
import { MetricCard, PriceChart, AffordabilityCalculator } from '@/components';
import { getDemoMetroWithTimeSeries, demoMortgageRates } from '@/lib/demo-data';
import { formatCurrency, formatPercent, interpretPriceToRent, interpretMonthsOfSupply } from '@/lib/calculations';

type TabId = 'prices' | 'inventory' | 'affordability' | 'investment';

const tabs: { id: TabId; label: string }[] = [
  { id: 'prices', label: 'Prices' },
  { id: 'inventory', label: 'Inventory' },
  { id: 'affordability', label: 'Affordability' },
  { id: 'investment', label: 'Investment' },
];

export default function MetroDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [activeTab, setActiveTab] = useState<TabId>('prices');
  
  const metroData = getDemoMetroWithTimeSeries(parseInt(id));

  if (!metroData) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-20">
          <h1 className="text-2xl font-bold text-white mb-4">Metro Not Found</h1>
          <p className="text-slate-400 mb-6">The requested metro area could not be found.</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-teal-400 hover:text-teal-300"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Overview
          </Link>
        </div>
      </div>
    );
  }

  const { metro, metrics, latestMetrics, yoyChange } = metroData;
  const currentRate = demoMortgageRates[demoMortgageRates.length - 1]?.value || 6.79;

  // Prepare chart data
  const priceData = metrics.map(m => ({
    date: m.period_date,
    value: m.zhvi_value || 0,
  }));

  const rentData = metrics.map(m => ({
    date: m.period_date,
    value: m.zori_value || 0,
  }));

  const inventoryData = metrics.map(m => ({
    date: m.period_date,
    value: m.active_inventory || 0,
  }));

  const domData = metrics.map(m => ({
    date: m.period_date,
    value: m.median_days_on_market || 0,
  }));

  const priceToRentData = metrics.map(m => ({
    date: m.period_date,
    value: m.price_to_rent_ratio || 0,
  }));

  // Investment analysis
  const priceToRentAnalysis = latestMetrics?.price_to_rent_ratio
    ? interpretPriceToRent(latestMetrics.price_to_rent_ratio)
    : null;

  const supplyAnalysis = latestMetrics?.months_of_supply
    ? interpretMonthsOfSupply(latestMetrics.months_of_supply)
    : null;

  const rentalYield = latestMetrics?.zhvi_value && latestMetrics?.zori_value
    ? ((latestMetrics.zori_value * 12) / latestMetrics.zhvi_value) * 100
    : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="p-2 rounded-lg bg-slate-800/50 border border-slate-700 hover:border-slate-600 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-slate-400" />
          </Link>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-white">{metro.name}</h1>
            <p className="text-slate-400">Housing Market Analysis</p>
          </div>
        </div>
        <Link
          href={`/compare?metros=${metro.id}`}
          className="inline-flex items-center gap-2 px-4 py-2 bg-teal-500/10 border border-teal-500/30 rounded-lg text-teal-400 hover:bg-teal-500/20 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Compare Markets
        </Link>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <MetricCard
          label="Median Price"
          value={formatCurrency(latestMetrics?.zhvi_value || 0)}
          change={yoyChange}
          changeLabel="YoY"
        />
        <MetricCard
          label="Inventory"
          value={(latestMetrics?.active_inventory || 0).toLocaleString()}
          suffix="homes"
        />
        <MetricCard
          label="Days on Market"
          value={(latestMetrics?.median_days_on_market || 0).toString()}
          suffix="days"
        />
        <MetricCard
          label="Median Rent"
          value={formatCurrency(latestMetrics?.zori_value || 0)}
          suffix="/mo"
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-800/50 rounded-lg p-1 mb-6 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 min-w-[100px] px-4 py-2 text-sm font-medium rounded-md transition-all ${
              activeTab === tab.id
                ? 'bg-slate-700 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart Area */}
        <div className="lg:col-span-2">
          {activeTab === 'prices' && (
            <div className="space-y-6">
              <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 p-6">
                <PriceChart
                  data={priceData}
                  title="Home Value Trend (ZHVI)"
                  color="#14b8a6"
                  height={350}
                />
              </div>
              <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 p-6">
                <PriceChart
                  data={rentData}
                  title="Rental Price Trend (ZORI)"
                  color="#f97316"
                  height={250}
                />
              </div>
            </div>
          )}

          {activeTab === 'inventory' && (
            <div className="space-y-6">
              <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 p-6">
                <PriceChart
                  data={inventoryData}
                  title="Active Inventory"
                  color="#8b5cf6"
                  height={350}
                  valueFormatter={(v) => v.toLocaleString()}
                />
              </div>
              <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 p-6">
                <PriceChart
                  data={domData}
                  title="Days on Market"
                  color="#ec4899"
                  height={250}
                  valueFormatter={(v) => `${v} days`}
                />
              </div>
            </div>
          )}

          {activeTab === 'affordability' && (
            <AffordabilityCalculator
              defaultHomePrice={latestMetrics?.zhvi_value || 400000}
              defaultRate={currentRate}
            />
          )}

          {activeTab === 'investment' && (
            <div className="space-y-6">
              <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 p-6">
                <PriceChart
                  data={priceToRentData}
                  title="Price-to-Rent Ratio"
                  color="#22d3ee"
                  height={300}
                  valueFormatter={(v) => v.toFixed(1)}
                />
                <p className="text-sm text-slate-400 mt-4">
                  Price-to-rent ratio indicates whether it&apos;s better to buy or rent. 
                  Below 15 favors buying, above 20 favors renting.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Market Summary */}
          <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 p-5">
            <h3 className="font-semibold text-white mb-4">Market Summary</h3>
            
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-slate-700/50 flex items-center justify-center">
                  <Home className="w-5 h-5 text-teal-400" />
                </div>
                <div>
                  <p className="text-sm text-slate-400">Price per Sq Ft</p>
                  <p className="font-mono text-white font-medium">
                    {formatCurrency(latestMetrics?.median_price_per_sqft || 0)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-slate-700/50 flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <p className="text-sm text-slate-400">Sold Above List</p>
                  <p className="font-mono text-white font-medium">
                    {latestMetrics?.pct_sold_above_list?.toFixed(1) || 0}%
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-slate-700/50 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <p className="text-sm text-slate-400">Months of Supply</p>
                  <p className="font-mono text-white font-medium">
                    {latestMetrics?.months_of_supply?.toFixed(1) || 0}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-slate-700/50 flex items-center justify-center">
                  <Package className="w-5 h-5 text-rose-400" />
                </div>
                <div>
                  <p className="text-sm text-slate-400">Price Drops</p>
                  <p className="font-mono text-white font-medium">
                    {latestMetrics?.pct_price_drops?.toFixed(1) || 0}%
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Investment Analysis */}
          <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 p-5">
            <h3 className="font-semibold text-white mb-4">Investment Analysis</h3>
            
            <div className="space-y-4">
              {/* Price-to-Rent */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm text-slate-400">Price-to-Rent Ratio</span>
                  <span className="font-mono text-white">
                    {latestMetrics?.price_to_rent_ratio?.toFixed(1) || 'N/A'}
                  </span>
                </div>
                {priceToRentAnalysis && (
                  <p className={`text-xs ${
                    priceToRentAnalysis.recommendation === 'buy'
                      ? 'text-emerald-400'
                      : priceToRentAnalysis.recommendation === 'rent'
                      ? 'text-rose-400'
                      : 'text-amber-400'
                  }`}>
                    {priceToRentAnalysis.description}
                  </p>
                )}
              </div>

              {/* Rental Yield */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm text-slate-400">Gross Rental Yield</span>
                  <span className="font-mono text-white">
                    {rentalYield?.toFixed(2) || 'N/A'}%
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Annual rent / home price
                </p>
              </div>

              {/* Market Condition */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm text-slate-400">Market Condition</span>
                  <span className={`text-sm font-medium ${
                    supplyAnalysis?.market === 'seller'
                      ? 'text-rose-400'
                      : supplyAnalysis?.market === 'buyer'
                      ? 'text-emerald-400'
                      : 'text-amber-400'
                  }`}>
                    {supplyAnalysis?.market === 'seller'
                      ? "Seller's Market"
                      : supplyAnalysis?.market === 'buyer'
                      ? "Buyer's Market"
                      : 'Balanced'}
                  </span>
                </div>
                {supplyAnalysis && (
                  <p className="text-xs text-slate-500">
                    {supplyAnalysis.description}
                  </p>
                )}
              </div>

              {/* YoY Appreciation */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm text-slate-400">YoY Appreciation</span>
                  <span className={`font-mono ${
                    yoyChange >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}>
                    {formatPercent(yoyChange)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Calculator */}
          <AffordabilityCalculator
            defaultHomePrice={latestMetrics?.zhvi_value || 400000}
            defaultRate={currentRate}
            compact
          />
        </div>
      </div>
    </div>
  );
}
