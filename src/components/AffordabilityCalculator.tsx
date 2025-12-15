'use client';

import { useState, useEffect } from 'react';
import { Calculator, AlertCircle, CheckCircle, DollarSign, Percent, Calendar } from 'lucide-react';
import { calculateAffordability, formatCurrency, formatPercent } from '@/lib/calculations';

interface AffordabilityCalculatorProps {
  defaultHomePrice?: number;
  defaultRate?: number;
  compact?: boolean;
}

export function AffordabilityCalculator({
  defaultHomePrice = 400000,
  defaultRate = 6.79,
  compact = false,
}: AffordabilityCalculatorProps) {
  const [homePrice, setHomePrice] = useState(defaultHomePrice);
  const [downPaymentPercent, setDownPaymentPercent] = useState(20);
  const [interestRate, setInterestRate] = useState(defaultRate);
  const [loanTermYears, setLoanTermYears] = useState(30);
  const [annualIncome, setAnnualIncome] = useState(85000);

  const [results, setResults] = useState(
    calculateAffordability({
      homePrice,
      downPaymentPercent,
      interestRate,
      loanTermYears,
      annualIncome,
      propertyTaxRate: 1.1,
      insuranceAnnual: 1200,
    })
  );

  useEffect(() => {
    const newResults = calculateAffordability({
      homePrice,
      downPaymentPercent,
      interestRate,
      loanTermYears,
      annualIncome,
      propertyTaxRate: 1.1,
      insuranceAnnual: 1200,
    });
    setResults(newResults);
  }, [homePrice, downPaymentPercent, interestRate, loanTermYears, annualIncome]);

  // Update when defaults change
  useEffect(() => {
    setHomePrice(defaultHomePrice);
    setInterestRate(defaultRate);
  }, [defaultHomePrice, defaultRate]);

  const InputField = ({
    label,
    value,
    onChange,
    prefix,
    suffix,
    min,
    max,
    step,
    icon: Icon,
  }: {
    label: string;
    value: number;
    onChange: (v: number) => void;
    prefix?: string;
    suffix?: string;
    min?: number;
    max?: number;
    step?: number;
    icon?: React.ComponentType<{ className?: string }>;
  }) => (
    <div>
      <label className="block text-sm text-slate-400 mb-1.5">{label}</label>
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        )}
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
            {prefix}
          </span>
        )}
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          min={min}
          max={max}
          step={step}
          className={`w-full py-2.5 bg-slate-800/50 border border-slate-700 rounded-lg text-white font-mono focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 transition-all ${
            prefix ? 'pl-7' : Icon ? 'pl-10' : 'pl-3'
          } ${suffix ? 'pr-10' : 'pr-3'}`}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );

  if (compact) {
    return (
      <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 p-4">
        <div className="flex items-center gap-2 mb-4">
          <Calculator className="w-5 h-5 text-teal-400" />
          <h3 className="font-semibold text-white">Quick Calculator</h3>
        </div>
        
        <div className="grid grid-cols-2 gap-3 mb-4">
          <InputField
            label="Home Price"
            value={homePrice}
            onChange={setHomePrice}
            prefix="$"
            step={10000}
          />
          <InputField
            label="Income"
            value={annualIncome}
            onChange={setAnnualIncome}
            prefix="$"
            step={5000}
          />
        </div>
        
        <div className="bg-slate-900/50 rounded-lg p-3">
          <div className="flex justify-between items-center mb-2">
            <span className="text-slate-400">Monthly Payment</span>
            <span className="text-xl font-bold text-white font-mono">
              {formatCurrency(results.totalMonthlyPayment)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400">DTI Ratio</span>
            <span className={`font-mono font-medium ${
              results.isAffordable ? 'text-emerald-400' : 'text-rose-400'
            }`}>
              {results.debtToIncomeRatio.toFixed(1)}%
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-700/50 flex items-center gap-2">
        <Calculator className="w-5 h-5 text-teal-400" />
        <h3 className="font-semibold text-white">Affordability Calculator</h3>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <InputField
            label="Home Price"
            value={homePrice}
            onChange={setHomePrice}
            icon={DollarSign}
            step={10000}
          />
          <InputField
            label="Annual Income"
            value={annualIncome}
            onChange={setAnnualIncome}
            icon={DollarSign}
            step={5000}
          />
          <InputField
            label="Down Payment"
            value={downPaymentPercent}
            onChange={setDownPaymentPercent}
            icon={Percent}
            suffix="%"
            min={0}
            max={100}
            step={5}
          />
          <InputField
            label="Interest Rate"
            value={interestRate}
            onChange={setInterestRate}
            icon={Percent}
            suffix="%"
            min={0}
            max={20}
            step={0.125}
          />
          <InputField
            label="Loan Term"
            value={loanTermYears}
            onChange={setLoanTermYears}
            icon={Calendar}
            suffix="years"
            min={10}
            max={30}
            step={5}
          />
        </div>

        {/* Results */}
        <div className="space-y-4">
          {/* Monthly Payment Breakdown */}
          <div className="bg-slate-900/50 rounded-lg p-4">
            <h4 className="text-sm text-slate-400 uppercase tracking-wider mb-3">
              Monthly Payment Breakdown
            </h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-300">Principal & Interest</span>
                <span className="font-mono text-white">
                  {formatCurrency(results.monthlyPrincipalInterest)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-300">Property Tax (est.)</span>
                <span className="font-mono text-white">
                  {formatCurrency(results.monthlyPropertyTax)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-300">Insurance (est.)</span>
                <span className="font-mono text-white">
                  {formatCurrency(results.monthlyInsurance)}
                </span>
              </div>
              <div className="h-px bg-slate-700 my-2" />
              <div className="flex justify-between">
                <span className="text-white font-semibold">Total Monthly</span>
                <span className="font-mono text-xl font-bold text-white">
                  {formatCurrency(results.totalMonthlyPayment)}
                </span>
              </div>
            </div>
          </div>

          {/* Key Ratios */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-900/50 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-400 mb-1">Debt-to-Income</p>
                  <p className={`text-2xl font-bold font-mono ${
                    results.isAffordable ? 'text-emerald-400' : 'text-rose-400'
                  }`}>
                    {results.debtToIncomeRatio.toFixed(1)}%
                  </p>
                </div>
                {results.isAffordable ? (
                  <CheckCircle className="w-6 h-6 text-emerald-400" />
                ) : (
                  <AlertCircle className="w-6 h-6 text-rose-400" />
                )}
              </div>
              <p className="text-xs text-slate-500 mt-2">
                {results.isAffordable
                  ? 'Within recommended 28% limit'
                  : 'Exceeds recommended 28% limit'}
              </p>
            </div>

            <div className="bg-slate-900/50 rounded-lg p-4">
              <p className="text-sm text-slate-400 mb-1">Price-to-Income</p>
              <p className="text-2xl font-bold font-mono text-white">
                {results.priceToIncomeRatio.toFixed(1)}x
              </p>
              <p className="text-xs text-slate-500 mt-2">
                {results.priceToIncomeRatio <= 3
                  ? 'Conservative (≤3x)'
                  : results.priceToIncomeRatio <= 5
                  ? 'Moderate (3-5x)'
                  : 'Stretched (>5x)'}
              </p>
            </div>
          </div>

          {/* Loan Details */}
          <div className="text-sm text-slate-400 flex justify-between">
            <span>
              Down Payment: {formatCurrency(homePrice * (downPaymentPercent / 100))}
            </span>
            <span>Loan Amount: {formatCurrency(results.loanAmount)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
