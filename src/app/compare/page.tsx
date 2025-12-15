'use client';

import { useState, useMemo } from 'react';
import { X, Plus, GitCompare } from 'lucide-react';
import { MetroSelector, MultiLineChart } from '@/components';
import { demoMetrosWithMetrics, generateMetroTimeSeries } from '@/lib/demo-data';
import { formatCurrency, formatPercent } from '@/lib/calculations';
import { MetroWithMetrics } from '@/types';

const COLORS = ['#14b8a6', '#f97316', '#8b5cf6', '#ec4899'];

export default function ComparePage() {
  const [selectedMetros, setSelectedMetros] = useState<MetroWithMetrics[]>([
    demoMetrosWithMetrics[0], // Phoenix
    demoMetrosWithMetrics[4], // Austin
  ]);

  const handleAddMetro = (metro: MetroWithMetrics) => {
    if (selectedMetros.length < 4 && !selectedMetros.find(m => m.id === metro.id)) {
      setSelectedMetros([...selectedMetros, metro]);
    }
  };

  const handleRemoveMetro = (metroId: number) => {
    setSelectedMetros(selectedMetros.filter(m => m.id !== metroId));
  };

  // Generate comparison chart data
  const chartData = useMemo(() => {
    if (selectedMetros.length === 0) return [];

    // Get time series for each metro
    const seriesData = selectedMetros.map(metro => ({
      metro,
      data: generateMetroTimeSeries(metro.id),
    }));

    // Merge into chart format
    const dateMap = new Map<string, Record<string, number>>();

    seriesData.forEach(({ metro, data }) => {
      data.forEach(point => {
        const existing = dateMap.get(point.period_date) || {};
        existing[metro.name] = point.zhvi_value || 0;
        dateMap.set(point.period_date, existing);
      });
    });

    return Array.from(dateMap.entries())
      .map(([date, values]) => ({ date, ...values }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [selectedMetros]);

  const chartLines = selectedMetros.map((metro, index) => ({
    dataKey: metro.name,
    color: COLORS[index % COLORS.length],
    name: metro.name,
  }));

  // Available metros (not already selected)
  const availableMetros = demoMetrosWithMetrics.filter(
    m => !selectedMetros.find(s => s.id === m.id)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <GitCompare className="w-8 h-8 text-teal-400" />
          <h1 className="text-3xl font-bold text-white">Compare Markets</h1>
        </div>
        <p className="text-slate-400">
          Compare up to 4 metro areas side by side
        </p>
      </div>

      {/* Selected Metros */}
      <div className="flex flex-wrap gap-3 mb-6">
        {selectedMetros.map((metro, index) => (
          <div
            key={metro.id}
            className="flex items-center gap-2 px-3 py-2 bg-slate-800/50 border border-slate-700 rounded-lg"
          >
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: COLORS[index % COLORS.length] }}
            />
            <span className="text-white font-medium">{metro.name}</span>
            <button
              onClick={() => handleRemoveMetro(metro.id)}
              className="p-0.5 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
        
        {selectedMetros.length < 4 && (
          <div className="w-64">
            <MetroSelector
              metros={availableMetros}
              onSelect={handleAddMetro}
              placeholder="Add metro to compare..."
            />
          </div>
        )}
      </div>

      {selectedMetros.length === 0 ? (
        <div className="text-center py-20 bg-slate-800/30 rounded-xl border border-slate-700/50">
          <Plus className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 mb-2">No metros selected</p>
          <p className="text-sm text-slate-500">
            Add metros using the search above to start comparing
          </p>
        </div>
      ) : (
        <>
          {/* Price Comparison Chart */}
          <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 p-6 mb-8">
            <h2 className="text-lg font-semibold text-white mb-4">
              Home Value Comparison
            </h2>
            <MultiLineChart
              data={chartData}
              lines={chartLines}
              height={400}
            />
          </div>

          {/* Comparison Table */}
          <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-700/50">
                    <th className="px-4 py-3 text-left text-sm font-medium text-slate-400">
                      Metric
                    </th>
                    {selectedMetros.map((metro, index) => (
                      <th
                        key={metro.id}
                        className="px-4 py-3 text-right text-sm font-medium"
                      >
                        <div className="flex items-center justify-end gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          />
                          <span className="text-white">{metro.name}</span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/30">
                  <tr className="hover:bg-slate-700/20">
                    <td className="px-4 py-3 text-slate-400">Median Price</td>
                    {selectedMetros.map(metro => (
                      <td key={metro.id} className="px-4 py-3 text-right font-mono text-white">
                        {formatCurrency(metro.latest_metrics?.zhvi_value || 0)}
                      </td>
                    ))}
                  </tr>
                  <tr className="hover:bg-slate-700/20">
                    <td className="px-4 py-3 text-slate-400">YoY Change</td>
                    {selectedMetros.map(metro => (
                      <td
                        key={metro.id}
                        className={`px-4 py-3 text-right font-mono ${
                          (metro.yoy_change || 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {formatPercent(metro.yoy_change || 0)}
                      </td>
                    ))}
                  </tr>
                  <tr className="hover:bg-slate-700/20">
                    <td className="px-4 py-3 text-slate-400">Median Rent</td>
                    {selectedMetros.map(metro => (
                      <td key={metro.id} className="px-4 py-3 text-right font-mono text-white">
                        {formatCurrency(metro.latest_metrics?.zori_value || 0)}/mo
                      </td>
                    ))}
                  </tr>
                  <tr className="hover:bg-slate-700/20">
                    <td className="px-4 py-3 text-slate-400">Price-to-Rent Ratio</td>
                    {selectedMetros.map(metro => (
                      <td key={metro.id} className="px-4 py-3 text-right font-mono text-white">
                        {metro.latest_metrics?.price_to_rent_ratio?.toFixed(1) || 'N/A'}
                      </td>
                    ))}
                  </tr>
                  <tr className="hover:bg-slate-700/20">
                    <td className="px-4 py-3 text-slate-400">Days on Market</td>
                    {selectedMetros.map(metro => (
                      <td key={metro.id} className="px-4 py-3 text-right font-mono text-white">
                        {metro.latest_metrics?.median_days_on_market || 'N/A'}
                      </td>
                    ))}
                  </tr>
                  <tr className="hover:bg-slate-700/20">
                    <td className="px-4 py-3 text-slate-400">Active Inventory</td>
                    {selectedMetros.map(metro => (
                      <td key={metro.id} className="px-4 py-3 text-right font-mono text-white">
                        {(metro.latest_metrics?.active_inventory || 0).toLocaleString()}
                      </td>
                    ))}
                  </tr>
                  <tr className="hover:bg-slate-700/20">
                    <td className="px-4 py-3 text-slate-400">Months of Supply</td>
                    {selectedMetros.map(metro => (
                      <td key={metro.id} className="px-4 py-3 text-right font-mono text-white">
                        {metro.latest_metrics?.months_of_supply?.toFixed(1) || 'N/A'}
                      </td>
                    ))}
                  </tr>
                  <tr className="hover:bg-slate-700/20">
                    <td className="px-4 py-3 text-slate-400">% Sold Above List</td>
                    {selectedMetros.map(metro => (
                      <td key={metro.id} className="px-4 py-3 text-right font-mono text-white">
                        {metro.latest_metrics?.pct_sold_above_list?.toFixed(1) || 'N/A'}%
                      </td>
                    ))}
                  </tr>
                  <tr className="hover:bg-slate-700/20">
                    <td className="px-4 py-3 text-slate-400">% Price Drops</td>
                    {selectedMetros.map(metro => (
                      <td key={metro.id} className="px-4 py-3 text-right font-mono text-white">
                        {metro.latest_metrics?.pct_price_drops?.toFixed(1) || 'N/A'}%
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
