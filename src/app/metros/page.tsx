'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search, ArrowUpDown, TrendingUp, TrendingDown } from 'lucide-react';
import { demoMetrosWithMetrics } from '@/lib/demo-data';
import { formatCurrency, formatPercent } from '@/lib/calculations';

type SortField = 'name' | 'price' | 'yoy' | 'rent' | 'ptr' | 'dom';
type SortOrder = 'asc' | 'desc';

export default function MetrosPage() {
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('price');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [stateFilter, setStateFilter] = useState<string>('all');

  // Get unique states
  const states = useMemo(() => {
    const stateSet = new Set(demoMetrosWithMetrics.map(m => m.state));
    return Array.from(stateSet).sort();
  }, []);

  // Filter and sort metros
  const filteredMetros = useMemo(() => {
    let result = [...demoMetrosWithMetrics];

    // Search filter
    if (search) {
      const lowerSearch = search.toLowerCase();
      result = result.filter(
        m => m.name.toLowerCase().includes(lowerSearch) ||
             m.state.toLowerCase().includes(lowerSearch)
      );
    }

    // State filter
    if (stateFilter !== 'all') {
      result = result.filter(m => m.state === stateFilter);
    }

    // Sort
    result.sort((a, b) => {
      let aVal: number | string = 0;
      let bVal: number | string = 0;

      switch (sortField) {
        case 'name':
          aVal = a.name;
          bVal = b.name;
          break;
        case 'price':
          aVal = a.latest_metrics?.zhvi_value || 0;
          bVal = b.latest_metrics?.zhvi_value || 0;
          break;
        case 'yoy':
          aVal = a.yoy_change || 0;
          bVal = b.yoy_change || 0;
          break;
        case 'rent':
          aVal = a.latest_metrics?.zori_value || 0;
          bVal = b.latest_metrics?.zori_value || 0;
          break;
        case 'ptr':
          aVal = a.latest_metrics?.price_to_rent_ratio || 0;
          bVal = b.latest_metrics?.price_to_rent_ratio || 0;
          break;
        case 'dom':
          aVal = a.latest_metrics?.median_days_on_market || 0;
          bVal = b.latest_metrics?.median_days_on_market || 0;
          break;
      }

      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortOrder === 'asc' 
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }

      return sortOrder === 'asc' 
        ? (aVal as number) - (bVal as number)
        : (bVal as number) - (aVal as number);
    });

    return result;
  }, [search, stateFilter, sortField, sortOrder]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const SortButton = ({ field, label }: { field: SortField; label: string }) => (
    <button
      onClick={() => handleSort(field)}
      className={`flex items-center gap-1 text-left font-medium ${
        sortField === field ? 'text-teal-400' : 'text-slate-400 hover:text-white'
      }`}
    >
      {label}
      <ArrowUpDown className={`w-3 h-3 ${sortField === field ? 'opacity-100' : 'opacity-50'}`} />
    </button>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">All Markets</h1>
        <p className="text-slate-400">
          Compare housing metrics across {demoMetrosWithMetrics.length} major US metro areas
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search metros..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500"
          />
        </div>
        <select
          value={stateFilter}
          onChange={(e) => setStateFilter(e.target.value)}
          className="px-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500"
        >
          <option value="all">All States</option>
          {states.map(state => (
            <option key={state} value={state}>{state}</option>
          ))}
        </select>
      </div>

      {/* Results count */}
      <p className="text-sm text-slate-400 mb-4">
        Showing {filteredMetros.length} of {demoMetrosWithMetrics.length} metros
      </p>

      {/* Table */}
      <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700/50">
                <th className="px-4 py-3 text-left">
                  <SortButton field="name" label="Metro" />
                </th>
                <th className="px-4 py-3 text-right">
                  <SortButton field="price" label="Median Price" />
                </th>
                <th className="px-4 py-3 text-right">
                  <SortButton field="yoy" label="YoY Change" />
                </th>
                <th className="px-4 py-3 text-right hidden md:table-cell">
                  <SortButton field="rent" label="Median Rent" />
                </th>
                <th className="px-4 py-3 text-right hidden lg:table-cell">
                  <SortButton field="ptr" label="P/R Ratio" />
                </th>
                <th className="px-4 py-3 text-right hidden lg:table-cell">
                  <SortButton field="dom" label="Days on Market" />
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/30">
              {filteredMetros.map((metro) => (
                <tr
                  key={metro.id}
                  className="hover:bg-slate-700/20 transition-colors"
                >
                  <td className="px-4 py-4">
                    <Link
                      href={`/metro/${metro.id}`}
                      className="font-medium text-white hover:text-teal-400 transition-colors"
                    >
                      {metro.name}
                    </Link>
                  </td>
                  <td className="px-4 py-4 text-right font-mono text-white">
                    {formatCurrency(metro.latest_metrics?.zhvi_value || 0, true)}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <span className={`inline-flex items-center gap-1 font-mono ${
                      (metro.yoy_change || 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}>
                      {(metro.yoy_change || 0) >= 0 ? (
                        <TrendingUp className="w-3 h-3" />
                      ) : (
                        <TrendingDown className="w-3 h-3" />
                      )}
                      {formatPercent(metro.yoy_change || 0)}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-right font-mono text-white hidden md:table-cell">
                    {formatCurrency(metro.latest_metrics?.zori_value || 0)}
                  </td>
                  <td className="px-4 py-4 text-right font-mono text-slate-300 hidden lg:table-cell">
                    {metro.latest_metrics?.price_to_rent_ratio?.toFixed(1) || 'N/A'}
                  </td>
                  <td className="px-4 py-4 text-right font-mono text-slate-300 hidden lg:table-cell">
                    {metro.latest_metrics?.median_days_on_market || 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {filteredMetros.length === 0 && (
        <div className="text-center py-12">
          <p className="text-slate-400">No metros found matching your criteria.</p>
        </div>
      )}
    </div>
  );
}
