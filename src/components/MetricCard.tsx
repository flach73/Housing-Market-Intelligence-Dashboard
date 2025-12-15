'use client';

import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface MetricCardProps {
  label: string;
  value: string;
  change?: number;
  changeLabel?: string;
  suffix?: string;
  trend?: 'up' | 'down' | 'neutral';
  size?: 'sm' | 'md' | 'lg';
}

export function MetricCard({
  label,
  value,
  change,
  changeLabel,
  suffix,
  trend,
  size = 'md',
}: MetricCardProps) {
  const getTrendIcon = () => {
    if (trend === 'up' || (change !== undefined && change > 0)) {
      return <TrendingUp className="w-4 h-4" />;
    }
    if (trend === 'down' || (change !== undefined && change < 0)) {
      return <TrendingDown className="w-4 h-4" />;
    }
    return <Minus className="w-4 h-4" />;
  };

  const getTrendColor = () => {
    if (trend === 'up' || (change !== undefined && change > 0)) {
      return 'text-emerald-400';
    }
    if (trend === 'down' || (change !== undefined && change < 0)) {
      return 'text-rose-400';
    }
    return 'text-slate-400';
  };

  const sizeClasses = {
    sm: {
      card: 'p-3',
      value: 'text-xl',
      label: 'text-xs',
    },
    md: {
      card: 'p-4',
      value: 'text-2xl',
      label: 'text-sm',
    },
    lg: {
      card: 'p-5',
      value: 'text-3xl',
      label: 'text-base',
    },
  };

  const classes = sizeClasses[size];

  return (
    <div className={`bg-slate-800/50 rounded-xl border border-slate-700/50 ${classes.card} backdrop-blur-sm hover:border-slate-600/50 transition-colors`}>
      <p className={`${classes.label} text-slate-400 font-medium uppercase tracking-wider mb-1`}>
        {label}
      </p>
      <div className="flex items-baseline gap-2">
        <span className={`${classes.value} font-bold text-white font-mono`}>
          {value}
        </span>
        {suffix && (
          <span className="text-slate-400 text-sm">{suffix}</span>
        )}
      </div>
      {(change !== undefined || changeLabel) && (
        <div className={`flex items-center gap-1 mt-2 ${getTrendColor()}`}>
          {getTrendIcon()}
          <span className="text-sm font-medium">
            {change !== undefined && (
              <>{change >= 0 ? '+' : ''}{change.toFixed(1)}%</>
            )}
            {changeLabel && <span className="text-slate-400 ml-1">{changeLabel}</span>}
          </span>
        </div>
      )}
    </div>
  );
}

// Mini version for lists
export function MetricCardMini({
  label,
  value,
  subValue,
}: {
  label: string;
  value: string;
  subValue?: string;
}) {
  return (
    <div className="text-center p-2">
      <p className="text-xs text-slate-500 uppercase tracking-wider">{label}</p>
      <p className="text-lg font-bold text-white font-mono">{value}</p>
      {subValue && <p className="text-xs text-slate-400">{subValue}</p>}
    </div>
  );
}
