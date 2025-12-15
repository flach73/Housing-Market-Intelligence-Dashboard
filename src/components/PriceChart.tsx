'use client';

import { useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { formatCurrency } from '@/lib/calculations';

interface DataPoint {
  date: string;
  value: number;
  [key: string]: string | number;
}

interface PriceChartProps {
  data: DataPoint[];
  dataKey?: string;
  color?: string;
  showArea?: boolean;
  height?: number;
  title?: string;
  valueFormatter?: (value: number) => string;
  dateRange?: '1Y' | '3Y' | '5Y' | 'MAX';
  onRangeChange?: (range: '1Y' | '3Y' | '5Y' | 'MAX') => void;
}

const ranges = ['1Y', '3Y', '5Y', 'MAX'] as const;

export function PriceChart({
  data,
  dataKey = 'value',
  color = '#14b8a6',
  showArea = true,
  height = 300,
  title,
  valueFormatter = formatCurrency,
  dateRange = '5Y',
  onRangeChange,
}: PriceChartProps) {
  const [activeRange, setActiveRange] = useState(dateRange);

  const handleRangeChange = (range: '1Y' | '3Y' | '5Y' | 'MAX') => {
    setActiveRange(range);
    onRangeChange?.(range);
  };

  // Filter data based on range
  const filterData = () => {
    if (!data.length) return [];
    
    const now = new Date();
    let cutoff: Date;
    
    switch (activeRange) {
      case '1Y':
        cutoff = new Date(now.setFullYear(now.getFullYear() - 1));
        break;
      case '3Y':
        cutoff = new Date(now.setFullYear(now.getFullYear() - 3));
        break;
      case '5Y':
        cutoff = new Date(now.setFullYear(now.getFullYear() - 5));
        break;
      default:
        return data;
    }
    
    return data.filter(d => new Date(d.date) >= cutoff);
  };

  const filteredData = filterData();

  const CustomTooltip = ({ active, payload, label }: {
    active?: boolean;
    payload?: Array<{ value: number }>;
    label?: string;
  }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-3 shadow-xl">
          <p className="text-slate-400 text-sm mb-1">
            {label && new Date(label).toLocaleDateString('en-US', {
              month: 'short',
              year: 'numeric',
            })}
          </p>
          <p className="text-white font-bold font-mono">
            {valueFormatter(payload[0].value)}
          </p>
        </div>
      );
    }
    return null;
  };

  const formatXAxis = (dateStr: string) => {
    const date = new Date(dateStr);
    if (activeRange === '1Y') {
      return date.toLocaleDateString('en-US', { month: 'short' });
    }
    return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
  };

  return (
    <div className="w-full">
      {(title || onRangeChange) && (
        <div className="flex items-center justify-between mb-4">
          {title && (
            <h3 className="text-lg font-semibold text-white">{title}</h3>
          )}
          <div className="flex gap-1 bg-slate-800/50 rounded-lg p-1">
            {ranges.map((range) => (
              <button
                key={range}
                onClick={() => handleRangeChange(range)}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${
                  activeRange === range
                    ? 'bg-teal-500/20 text-teal-400'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>
      )}
      
      <ResponsiveContainer width="100%" height={height}>
        {showArea ? (
          <AreaChart data={filteredData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={`gradient-${color}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={formatXAxis}
              stroke="#64748b"
              tick={{ fill: '#64748b', fontSize: 12 }}
              axisLine={{ stroke: '#334155' }}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              tickFormatter={(value) => formatCurrency(value, true)}
              stroke="#64748b"
              tick={{ fill: '#64748b', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={70}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey={dataKey}
              stroke={color}
              strokeWidth={2}
              fill={`url(#gradient-${color})`}
              dot={false}
              activeDot={{ r: 6, fill: color, stroke: '#0f172a', strokeWidth: 2 }}
            />
          </AreaChart>
        ) : (
          <LineChart data={filteredData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={formatXAxis}
              stroke="#64748b"
              tick={{ fill: '#64748b', fontSize: 12 }}
              axisLine={{ stroke: '#334155' }}
              tickLine={false}
            />
            <YAxis
              tickFormatter={(value) => formatCurrency(value, true)}
              stroke="#64748b"
              tick={{ fill: '#64748b', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={70}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey={dataKey}
              stroke={color}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 6, fill: color, stroke: '#0f172a', strokeWidth: 2 }}
            />
          </LineChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

// Multi-line chart for comparisons
interface MultiLineChartProps {
  data: Array<{
    date: string;
    [key: string]: string | number;
  }>;
  lines: Array<{
    dataKey: string;
    color: string;
    name: string;
  }>;
  height?: number;
  valueFormatter?: (value: number) => string;
}

export function MultiLineChart({
  data,
  lines,
  height = 300,
  valueFormatter = formatCurrency,
}: MultiLineChartProps) {
  const CustomTooltip = ({ active, payload, label }: {
    active?: boolean;
    payload?: Array<{ value: number; dataKey: string; color: string; name: string }>;
    label?: string;
  }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-3 shadow-xl">
          <p className="text-slate-400 text-sm mb-2">
            {label && new Date(label).toLocaleDateString('en-US', {
              month: 'short',
              year: 'numeric',
            })}
          </p>
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-slate-400 text-sm">{entry.name}:</span>
              <span className="text-white font-bold font-mono text-sm">
                {valueFormatter(entry.value)}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
        <XAxis
          dataKey="date"
          tickFormatter={(d) => new Date(d).toLocaleDateString('en-US', { month: 'short', year: '2-digit' })}
          stroke="#64748b"
          tick={{ fill: '#64748b', fontSize: 12 }}
          axisLine={{ stroke: '#334155' }}
          tickLine={false}
        />
        <YAxis
          tickFormatter={(value) => formatCurrency(value, true)}
          stroke="#64748b"
          tick={{ fill: '#64748b', fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          width={70}
        />
        <Tooltip content={<CustomTooltip />} />
        {lines.map((line) => (
          <Line
            key={line.dataKey}
            type="monotone"
            dataKey={line.dataKey}
            stroke={line.color}
            strokeWidth={2}
            dot={false}
            name={line.name}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
