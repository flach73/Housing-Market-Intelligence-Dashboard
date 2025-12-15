'use client';

import { useState } from 'react';
import Link from 'next/link';
import { TrendingUp, TrendingDown, Calendar, ArrowRight, Building2 } from 'lucide-react';
import { MetricCard, PriceChart, MetroSelector, MetroRankingList } from '@/components';
import { demoNationalOverview, demoMetrosWithMetrics } from '@/lib/demo-data';
import { formatCurrency, formatPercent } from '@/lib/calculations';
import { MetroWithMetrics } from '@/types';

export default function HomePage() {
  const [selectedMetro, setSelectedMetro] = useState<MetroWithMetrics | null>(null);
  const data = demoNationalOverview;

  const handleMetroSelect = (metro: MetroWithMetrics) => {
    setSelectedMetro(metro);
    // Navigate to metro page
    window.location.href = `/metro/${metro.id}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Section */}
      <div className="mb-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2">
              US Housing Market Overview
            </h1>
            <p className="text-slate-400 flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Data as of December 2025
              <span className="inline-flex items-center gap-1 ml-2 px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-xs rounded-full">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                Live
              </span>
            </p>
          </div>
          
          {/* Metro Search */}
          <div className="w-full lg:w-96">
            <MetroSelector
              metros={demoMetrosWithMetrics}
              selectedMetro={selectedMetro}
              onSelect={handleMetroSelect}
              placeholder="Search any metro area..."
            />
          </div>
        </div>

        {/* National Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <MetricCard
            label="Median Home Price"
            value={formatCurrency(data.medianPrice)}
            change={data.yoyChange}
            changeLabel="YoY"
          />
          <MetricCard
            label="YoY Change"
            value={formatPercent(data.yoyChange)}
            trend={data.yoyChange >= 0 ? 'up' : 'down'}
          />
          <MetricCard
            label="Days on Market"
            value={data.medianDaysOnMarket.toString()}
            suffix="days"
          />
          <MetricCard
            label="30-Year Rate"
            value={`${data.mortgageRate}%`}
            trend="neutral"
          />
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Price Chart - Full Width */}
        <div className="lg:col-span-2">
          <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 p-6">
            <PriceChart
              data={data.priceHistory}
              title="National Home Price Trend"
              color="#14b8a6"
              height={350}
            />
          </div>
        </div>

        {/* Market Rankings */}
        <div className="space-y-6">
          <MetroRankingList
            metros={data.topAppreciating.slice(0, 5)}
            title="Hottest Markets"
            icon={<TrendingUp className="w-5 h-5 text-emerald-400" />}
            variant="positive"
          />
          
          <MetroRankingList
            metros={data.cooling.slice(0, 5)}
            title="Cooling Markets"
            icon={<TrendingDown className="w-5 h-5 text-rose-400" />}
            variant="negative"
          />
        </div>
      </div>

      {/* Featured Markets */}
      <section className="mt-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Building2 className="w-5 h-5 text-teal-400" />
            Featured Markets
          </h2>
          <Link
            href="/metros"
            className="text-sm text-teal-400 hover:text-teal-300 flex items-center gap-1"
          >
            View all markets
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {demoMetrosWithMetrics.slice(0, 8).map((metro) => (
            <Link
              key={metro.id}
              href={`/metro/${metro.id}`}
              className="bg-slate-800/30 rounded-xl border border-slate-700/50 p-4 hover:border-slate-600/50 hover:bg-slate-800/50 transition-all group"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-white group-hover:text-teal-400 transition-colors">
                    {metro.name}
                  </h3>
                  <p className="text-sm text-slate-400">
                    {metro.latest_metrics ? formatCurrency(metro.latest_metrics.zhvi_value || 0, true) : 'N/A'}
                  </p>
                </div>
                {metro.yoy_change !== null && (
                  <span
                    className={`text-sm font-mono font-medium ${
                      metro.yoy_change >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {formatPercent(metro.yoy_change)}
                  </span>
                )}
              </div>
              
              {metro.latest_metrics && (
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-900/50 rounded-lg p-2">
                    <span className="text-slate-500">Rent</span>
                    <p className="text-white font-mono">
                      {formatCurrency(metro.latest_metrics.zori_value || 0)}
                    </p>
                  </div>
                  <div className="bg-slate-900/50 rounded-lg p-2">
                    <span className="text-slate-500">P/R Ratio</span>
                    <p className="text-white font-mono">
                      {metro.latest_metrics.price_to_rent_ratio?.toFixed(1) || 'N/A'}
                    </p>
                  </div>
                </div>
              )}
            </Link>
          ))}
        </div>
      </section>

      {/* Data Sources Footer */}
      <footer className="mt-16 pt-8 border-t border-slate-800">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h3 className="text-sm font-semibold text-white mb-2">Data Sources</h3>
            <p className="text-xs text-slate-500">
              Zillow Research (ZHVI, ZORI) • Redfin Data Center • FRED Economic Data • FHFA House Price Index
            </p>
          </div>
          <div className="text-xs text-slate-500">
            <p>Updated monthly. Not financial advice.</p>
            <p className="text-slate-600 mt-1">
              Built by{' '}
              <a href="#" className="text-teal-400 hover:text-teal-300">
                TFBE Global
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
