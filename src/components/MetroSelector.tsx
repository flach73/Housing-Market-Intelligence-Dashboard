'use client';

import { useState, useRef, useEffect } from 'react';
import { Search, X, MapPin } from 'lucide-react';
import { MetroWithMetrics } from '@/types';
import { formatCurrency, formatPercent } from '@/lib/calculations';

interface MetroSelectorProps {
  metros: MetroWithMetrics[];
  selectedMetro?: MetroWithMetrics | null;
  onSelect: (metro: MetroWithMetrics) => void;
  placeholder?: string;
}

export function MetroSelector({
  metros,
  selectedMetro,
  onSelect,
  placeholder = 'Search metros...',
}: MetroSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const filteredMetros = metros.filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.state.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (metro: MetroWithMetrics) => {
    onSelect(metro);
    setSearch('');
    setIsOpen(false);
  };

  const handleClear = () => {
    setSearch('');
    inputRef.current?.focus();
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          ref={inputRef}
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={selectedMetro ? selectedMetro.name : placeholder}
          className="w-full pl-10 pr-10 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 transition-all"
        />
        {(search || selectedMetro) && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl overflow-hidden max-h-96 overflow-y-auto">
          {filteredMetros.length === 0 ? (
            <div className="p-4 text-center text-slate-400">
              No metros found
            </div>
          ) : (
            <div className="py-2">
              {filteredMetros.map((metro) => (
                <button
                  key={metro.id}
                  onClick={() => handleSelect(metro)}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-700/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    <div className="text-left">
                      <p className="text-white font-medium">{metro.name}</p>
                      {metro.latest_metrics && (
                        <p className="text-sm text-slate-400">
                          {formatCurrency(metro.latest_metrics.zhvi_value || 0, true)} median
                        </p>
                      )}
                    </div>
                  </div>
                  {metro.yoy_change !== null && (
                    <span
                      className={`text-sm font-medium ${
                        metro.yoy_change >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {formatPercent(metro.yoy_change)}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Compact metro list for rankings
interface MetroRankingListProps {
  metros: MetroWithMetrics[];
  title: string;
  icon?: React.ReactNode;
  showRank?: boolean;
  variant?: 'positive' | 'negative';
}

export function MetroRankingList({
  metros,
  title,
  icon,
  showRank = true,
  variant = 'positive',
}: MetroRankingListProps) {
  return (
    <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-700/50 flex items-center gap-2">
        {icon}
        <h3 className="font-semibold text-white">{title}</h3>
      </div>
      <div className="divide-y divide-slate-700/30">
        {metros.map((metro, index) => (
          <a
            key={metro.id}
            href={`/metro/${metro.id}`}
            className="flex items-center justify-between px-4 py-3 hover:bg-slate-700/30 transition-colors"
          >
            <div className="flex items-center gap-3">
              {showRank && (
                <span className="w-6 h-6 rounded-full bg-slate-700/50 flex items-center justify-center text-xs text-slate-400 font-medium">
                  {index + 1}
                </span>
              )}
              <span className="text-white">{metro.name}</span>
            </div>
            {metro.yoy_change !== null && (
              <span
                className={`font-mono font-medium ${
                  variant === 'positive'
                    ? 'text-emerald-400'
                    : 'text-rose-400'
                }`}
              >
                {formatPercent(metro.yoy_change)}
              </span>
            )}
          </a>
        ))}
      </div>
    </div>
  );
}
