'use client';

import { useState, useEffect } from 'react';
import {
  Calculator,
  AlertCircle,
  CheckCircle,
  DollarSign,
  Percent,
  Calendar,
  Home,
  PiggyBank,
  TrendingUp,
  Building,
  Wallet,
  ArrowRight,
} from 'lucide-react';
import { calculateAffordability, formatCurrency } from '@/lib/calculations';
import { demoNationalOverview, demoMetrosWithMetrics } from '@/lib/demo-data';

export default function CalculatorPage() {
  const nationalData = demoNationalOverview;
  const currentRate = nationalData.mortgageRate;

  // Purchase inputs
  const [homePrice, setHomePrice] = useState(400000);
  const [downPaymentPercent, setDownPaymentPercent] = useState(20);
  const [interestRate, setInterestRate] = useState(currentRate);
  const [loanTermYears, setLoanTermYears] = useState(30);
  const [annualIncome, setAnnualIncome] = useState(85000);
  const [propertyTaxRate, setPropertyTaxRate] = useState(1.1);
  const [monthlyHOA, setMonthlyHOA] = useState(0);
  const [insuranceAnnual, setInsuranceAnnual] = useState(1500);

  // Rent comparison
  const [monthlyRent, setMonthlyRent] = useState(2200);
  const [yearsToStay, setYearsToStay] = useState(5);
  const [homeAppreciation, setHomeAppreciation] = useState(3);
  const [investmentReturn, setInvestmentReturn] = useState(7);

  // Results
  const [results, setResults] = useState(
    calculateAffordability({
      homePrice,
      downPaymentPercent,
      interestRate,
      loanTermYears,
      annualIncome,
      propertyTaxRate,
      insuranceAnnual,
    })
  );

  const [activeTab, setActiveTab] = useState<'affordability' | 'rentVsBuy' | 'maxBudget'>('affordability');

  useEffect(() => {
    const newResults = calculateAffordability({
      homePrice,
      downPaymentPercent,
      interestRate,
      loanTermYears,
      annualIncome,
      propertyTaxRate,
      insuranceAnnual,
    });
    setResults(newResults);
  }, [homePrice, downPaymentPercent, interestRate, loanTermYears, annualIncome, propertyTaxRate, insuranceAnnual]);

  const downPaymentAmount = homePrice * (downPaymentPercent / 100);
  const totalMonthlyWithHOA = results.totalMonthlyPayment + monthlyHOA;

  // Rent vs Buy calculations
  const calculateRentVsBuy = () => {
    const months = yearsToStay * 12;
    
    // Renting costs
    const totalRent = monthlyRent * months * Math.pow(1 + 0.03 / 12, months); // 3% annual rent increase
    const investedDownPayment = downPaymentAmount * Math.pow(1 + investmentReturn / 100, yearsToStay);
    const monthlySavings = totalMonthlyWithHOA - monthlyRent;
    let investedSavings = 0;
    if (monthlySavings > 0) {
      for (let i = 0; i < months; i++) {
        investedSavings = (investedSavings + monthlySavings) * (1 + investmentReturn / 100 / 12);
      }
    }
    const rentWealth = investedDownPayment + (monthlySavings > 0 ? investedSavings : 0);

    // Buying costs
    const futureHomeValue = homePrice * Math.pow(1 + homeAppreciation / 100, yearsToStay);
    const totalMortgagePayments = results.monthlyPrincipalInterest * months;
    const totalInterest = totalMortgagePayments - (results.loanAmount * (months / (loanTermYears * 12)));
    const remainingLoan = results.loanAmount * (1 - months / (loanTermYears * 12)); // Simplified
    const homeEquity = futureHomeValue - remainingLoan;
    const totalOwnershipCosts = (results.monthlyPropertyTax + results.monthlyInsurance + monthlyHOA) * months;
    const closingCosts = homePrice * 0.03; // 3% closing costs
    
    const buyWealth = homeEquity - closingCosts;

    const difference = buyWealth - rentWealth;
    
    return {
      rentTotal: totalRent,
      rentWealth,
      buyWealth,
      homeEquity,
      futureHomeValue,
      difference,
      recommendation: difference > 0 ? 'buy' : 'rent',
    };
  };

  const rentVsBuyResults = calculateRentVsBuy();

  // Max budget calculation (based on 28% DTI)
  const calculateMaxBudget = () => {
    const maxMonthlyPayment = (annualIncome / 12) * 0.28;
    const monthlyForPI = maxMonthlyPayment * 0.75; // Rough estimate after taxes/insurance
    
    const monthlyRate = interestRate / 100 / 12;
    const numPayments = loanTermYears * 12;
    
    const maxLoan = monthlyForPI * (Math.pow(1 + monthlyRate, numPayments) - 1) / 
                    (monthlyRate * Math.pow(1 + monthlyRate, numPayments));
    
    const maxHomePrice = maxLoan / (1 - downPaymentPercent / 100);
    
    return {
      maxMonthlyPayment,
      maxLoan,
      maxHomePrice,
      requiredDownPayment: maxHomePrice * (downPaymentPercent / 100),
    };
  };

  const maxBudgetResults = calculateMaxBudget();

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
    tooltip,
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
    tooltip?: string;
  }) => (
    <div>
      <label className="block text-sm text-slate-400 mb-1.5" title={tooltip}>
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        )}
        {prefix && !Icon && (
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
            prefix || Icon ? 'pl-10' : 'pl-3'
          } ${suffix ? 'pr-12' : 'pr-3'}`}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );

  const tabs = [
    { id: 'affordability' as const, label: 'Affordability', icon: Calculator },
    { id: 'rentVsBuy' as const, label: 'Rent vs Buy', icon: Home },
    { id: 'maxBudget' as const, label: 'Max Budget', icon: Wallet },
  ];

  const presetPrices = [300000, 400000, 500000, 600000, 750000, 1000000];
  const presetIncomes = [50000, 75000, 100000, 125000, 150000, 200000];

  return (
    <div className="min-h-screen bg-slate-900 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Home Affordability Calculator
          </h1>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Calculate monthly payments, compare renting vs buying, and find your maximum budget based on income.
            Current 30-year mortgage rate: <span className="text-teal-400 font-mono">{currentRate}%</span>
          </p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center mb-8">
          <div className="bg-slate-800/50 rounded-xl p-1 inline-flex gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-teal-500 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Input Panel */}
          <div className="lg:col-span-1 space-y-6">
            {/* Purchase Details */}
            <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 p-6">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Home className="w-5 h-5 text-teal-400" />
                Purchase Details
              </h2>
              
              <div className="space-y-4">
                <div>
                  <InputField
                    label="Home Price"
                    value={homePrice}
                    onChange={setHomePrice}
                    icon={DollarSign}
                    step={10000}
                  />
                  <div className="flex flex-wrap gap-1 mt-2">
                    {presetPrices.map((price) => (
                      <button
                        key={price}
                        onClick={() => setHomePrice(price)}
                        className={`px-2 py-1 text-xs rounded transition-colors ${
                          homePrice === price
                            ? 'bg-teal-500/20 text-teal-400 border border-teal-500/30'
                            : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'
                        }`}
                      >
                        ${(price / 1000)}k
                      </button>
                    ))}
                  </div>
                </div>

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
                <p className="text-xs text-slate-500 -mt-2">
                  {formatCurrency(downPaymentAmount)}
                </p>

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
            </div>

            {/* Income */}
            <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 p-6">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <PiggyBank className="w-5 h-5 text-teal-400" />
                Income
              </h2>
              
              <div className="space-y-4">
                <div>
                  <InputField
                    label="Annual Household Income"
                    value={annualIncome}
                    onChange={setAnnualIncome}
                    icon={DollarSign}
                    step={5000}
                  />
                  <div className="flex flex-wrap gap-1 mt-2">
                    {presetIncomes.map((income) => (
                      <button
                        key={income}
                        onClick={() => setAnnualIncome(income)}
                        className={`px-2 py-1 text-xs rounded transition-colors ${
                          annualIncome === income
                            ? 'bg-teal-500/20 text-teal-400 border border-teal-500/30'
                            : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'
                        }`}
                      >
                        ${(income / 1000)}k
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Costs */}
            <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 p-6">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Building className="w-5 h-5 text-teal-400" />
                Additional Costs
              </h2>
              
              <div className="space-y-4">
                <InputField
                  label="Property Tax Rate"
                  value={propertyTaxRate}
                  onChange={setPropertyTaxRate}
                  icon={Percent}
                  suffix="%"
                  min={0}
                  max={5}
                  step={0.1}
                />

                <InputField
                  label="Annual Insurance"
                  value={insuranceAnnual}
                  onChange={setInsuranceAnnual}
                  icon={DollarSign}
                  step={100}
                />

                <InputField
                  label="Monthly HOA"
                  value={monthlyHOA}
                  onChange={setMonthlyHOA}
                  icon={DollarSign}
                  step={50}
                />
              </div>
            </div>

            {/* Rent vs Buy Inputs */}
            {activeTab === 'rentVsBuy' && (
              <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 p-6">
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-teal-400" />
                  Comparison Settings
                </h2>
                
                <div className="space-y-4">
                  <InputField
                    label="Current Monthly Rent"
                    value={monthlyRent}
                    onChange={setMonthlyRent}
                    icon={DollarSign}
                    step={100}
                  />

                  <InputField
                    label="Years You Plan to Stay"
                    value={yearsToStay}
                    onChange={setYearsToStay}
                    suffix="years"
                    min={1}
                    max={30}
                    step={1}
                  />

                  <InputField
                    label="Expected Home Appreciation"
                    value={homeAppreciation}
                    onChange={setHomeAppreciation}
                    icon={Percent}
                    suffix="%/yr"
                    min={-5}
                    max={15}
                    step={0.5}
                  />

                  <InputField
                    label="Investment Return (if renting)"
                    value={investmentReturn}
                    onChange={setInvestmentReturn}
                    icon={Percent}
                    suffix="%/yr"
                    min={0}
                    max={15}
                    step={0.5}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Results Panel */}
          <div className="lg:col-span-2 space-y-6">
            {activeTab === 'affordability' && (
              <>
                {/* Monthly Payment Summary */}
                <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 p-6">
                  <h2 className="text-lg font-semibold text-white mb-4">
                    Monthly Payment Breakdown
                  </h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Breakdown */}
                    <div className="space-y-3">
                      <div className="flex justify-between py-2">
                        <span className="text-slate-300">Principal & Interest</span>
                        <span className="font-mono text-white">
                          {formatCurrency(results.monthlyPrincipalInterest)}
                        </span>
                      </div>
                      <div className="flex justify-between py-2">
                        <span className="text-slate-300">Property Tax</span>
                        <span className="font-mono text-white">
                          {formatCurrency(results.monthlyPropertyTax)}
                        </span>
                      </div>
                      <div className="flex justify-between py-2">
                        <span className="text-slate-300">Insurance</span>
                        <span className="font-mono text-white">
                          {formatCurrency(results.monthlyInsurance)}
                        </span>
                      </div>
                      {monthlyHOA > 0 && (
                        <div className="flex justify-between py-2">
                          <span className="text-slate-300">HOA</span>
                          <span className="font-mono text-white">
                            {formatCurrency(monthlyHOA)}
                          </span>
                        </div>
                      )}
                      <div className="border-t border-slate-700 pt-3">
                        <div className="flex justify-between">
                          <span className="text-white font-semibold">Total Monthly</span>
                          <span className="font-mono text-2xl font-bold text-teal-400">
                            {formatCurrency(totalMonthlyWithHOA)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Visual */}
                    <div className="flex flex-col justify-center">
                      <div className="h-8 rounded-full overflow-hidden flex bg-slate-700">
                        <div 
                          className="bg-teal-500 transition-all"
                          style={{ width: `${(results.monthlyPrincipalInterest / totalMonthlyWithHOA) * 100}%` }}
                          title="Principal & Interest"
                        />
                        <div 
                          className="bg-blue-500 transition-all"
                          style={{ width: `${(results.monthlyPropertyTax / totalMonthlyWithHOA) * 100}%` }}
                          title="Property Tax"
                        />
                        <div 
                          className="bg-purple-500 transition-all"
                          style={{ width: `${(results.monthlyInsurance / totalMonthlyWithHOA) * 100}%` }}
                          title="Insurance"
                        />
                        {monthlyHOA > 0 && (
                          <div 
                            className="bg-amber-500 transition-all"
                            style={{ width: `${(monthlyHOA / totalMonthlyWithHOA) * 100}%` }}
                            title="HOA"
                          />
                        )}
                      </div>
                      <div className="flex flex-wrap gap-3 mt-4 text-xs">
                        <span className="flex items-center gap-1">
                          <span className="w-3 h-3 rounded bg-teal-500" /> P&I
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="w-3 h-3 rounded bg-blue-500" /> Tax
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="w-3 h-3 rounded bg-purple-500" /> Insurance
                        </span>
                        {monthlyHOA > 0 && (
                          <span className="flex items-center gap-1">
                            <span className="w-3 h-3 rounded bg-amber-500" /> HOA
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Affordability Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className={`rounded-xl border p-6 ${
                    results.isAffordable 
                      ? 'bg-emerald-500/10 border-emerald-500/30' 
                      : 'bg-rose-500/10 border-rose-500/30'
                  }`}>
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm text-slate-400 mb-1">Debt-to-Income Ratio</p>
                        <p className={`text-4xl font-bold font-mono ${
                          results.isAffordable ? 'text-emerald-400' : 'text-rose-400'
                        }`}>
                          {results.debtToIncomeRatio.toFixed(1)}%
                        </p>
                      </div>
                      {results.isAffordable ? (
                        <CheckCircle className="w-8 h-8 text-emerald-400" />
                      ) : (
                        <AlertCircle className="w-8 h-8 text-rose-400" />
                      )}
                    </div>
                    <p className="text-sm text-slate-400 mt-3">
                      {results.isAffordable
                        ? 'Within the recommended 28% housing expense limit'
                        : `Exceeds recommended 28% limit by ${(results.debtToIncomeRatio - 28).toFixed(1)}%`}
                    </p>
                    <div className="mt-4 h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all ${
                          results.isAffordable ? 'bg-emerald-500' : 'bg-rose-500'
                        }`}
                        style={{ width: `${Math.min(results.debtToIncomeRatio / 50 * 100, 100)}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-slate-500 mt-1">
                      <span>0%</span>
                      <span>28%</span>
                      <span>50%</span>
                    </div>
                  </div>

                  <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 p-6">
                    <p className="text-sm text-slate-400 mb-1">Price-to-Income Ratio</p>
                    <p className="text-4xl font-bold font-mono text-white">
                      {results.priceToIncomeRatio.toFixed(1)}x
                    </p>
                    <p className="text-sm text-slate-400 mt-3">
                      {results.priceToIncomeRatio <= 3
                        ? 'Conservative - well within typical lending guidelines'
                        : results.priceToIncomeRatio <= 5
                        ? 'Moderate - typical for most homebuyers'
                        : 'Stretched - consider a less expensive home'}
                    </p>
                    <div className="mt-4 flex gap-1">
                      {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                        <div
                          key={n}
                          className={`h-2 flex-1 rounded ${
                            n <= results.priceToIncomeRatio
                              ? n <= 3
                                ? 'bg-emerald-500'
                                : n <= 5
                                ? 'bg-amber-500'
                                : 'bg-rose-500'
                              : 'bg-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex justify-between text-xs text-slate-500 mt-1">
                      <span>Conservative</span>
                      <span>Moderate</span>
                      <span>Stretched</span>
                    </div>
                  </div>
                </div>

                {/* Loan Summary */}
                <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 p-6">
                  <h2 className="text-lg font-semibold text-white mb-4">Loan Summary</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-slate-400">Home Price</p>
                      <p className="text-xl font-mono text-white">{formatCurrency(homePrice)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-400">Down Payment</p>
                      <p className="text-xl font-mono text-white">{formatCurrency(downPaymentAmount)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-400">Loan Amount</p>
                      <p className="text-xl font-mono text-white">{formatCurrency(results.loanAmount)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-400">Total Interest</p>
                      <p className="text-xl font-mono text-white">
                        {formatCurrency(results.monthlyPrincipalInterest * loanTermYears * 12 - results.loanAmount)}
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'rentVsBuy' && (
              <>
                {/* Recommendation */}
                <div className={`rounded-xl border p-6 ${
                  rentVsBuyResults.recommendation === 'buy'
                    ? 'bg-emerald-500/10 border-emerald-500/30'
                    : 'bg-blue-500/10 border-blue-500/30'
                }`}>
                  <div className="flex items-center gap-3 mb-4">
                    {rentVsBuyResults.recommendation === 'buy' ? (
                      <Home className="w-8 h-8 text-emerald-400" />
                    ) : (
                      <Building className="w-8 h-8 text-blue-400" />
                    )}
                    <div>
                      <h2 className="text-2xl font-bold text-white">
                        {rentVsBuyResults.recommendation === 'buy' ? 'Buying may be better' : 'Renting may be better'}
                      </h2>
                      <p className="text-slate-400">
                        Over {yearsToStay} years with your assumptions
                      </p>
                    </div>
                  </div>
                  
                  <p className="text-lg text-slate-300">
                    {rentVsBuyResults.recommendation === 'buy' ? (
                      <>
                        Buying could put you ahead by approximately{' '}
                        <span className="text-emerald-400 font-mono font-bold">
                          {formatCurrency(Math.abs(rentVsBuyResults.difference))}
                        </span>{' '}
                        compared to renting and investing the difference.
                      </>
                    ) : (
                      <>
                        Renting and investing could put you ahead by approximately{' '}
                        <span className="text-blue-400 font-mono font-bold">
                          {formatCurrency(Math.abs(rentVsBuyResults.difference))}
                        </span>{' '}
                        compared to buying.
                      </>
                    )}
                  </p>
                </div>

                {/* Comparison */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Home className="w-5 h-5 text-emerald-400" />
                      <h3 className="text-lg font-semibold text-white">Buying</h3>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Monthly Payment</span>
                        <span className="font-mono text-white">{formatCurrency(totalMonthlyWithHOA)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Home Value in {yearsToStay}yr</span>
                        <span className="font-mono text-white">{formatCurrency(rentVsBuyResults.futureHomeValue)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Est. Equity</span>
                        <span className="font-mono text-white">{formatCurrency(rentVsBuyResults.homeEquity)}</span>
                      </div>
                      <div className="border-t border-slate-700 pt-3">
                        <div className="flex justify-between">
                          <span className="text-white font-semibold">Net Wealth</span>
                          <span className="font-mono text-xl font-bold text-emerald-400">
                            {formatCurrency(rentVsBuyResults.buyWealth)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Building className="w-5 h-5 text-blue-400" />
                      <h3 className="text-lg font-semibold text-white">Renting</h3>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Monthly Rent</span>
                        <span className="font-mono text-white">{formatCurrency(monthlyRent)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Down Payment Invested</span>
                        <span className="font-mono text-white">{formatCurrency(downPaymentAmount)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Monthly Savings</span>
                        <span className="font-mono text-white">
                          {totalMonthlyWithHOA > monthlyRent 
                            ? formatCurrency(totalMonthlyWithHOA - monthlyRent)
                            : '$0'}
                        </span>
                      </div>
                      <div className="border-t border-slate-700 pt-3">
                        <div className="flex justify-between">
                          <span className="text-white font-semibold">Net Wealth</span>
                          <span className="font-mono text-xl font-bold text-blue-400">
                            {formatCurrency(rentVsBuyResults.rentWealth)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Disclaimer */}
                <div className="bg-slate-800/20 rounded-lg p-4 text-sm text-slate-400">
                  <strong className="text-slate-300">Note:</strong> This is a simplified comparison. 
                  Actual results depend on many factors including tax benefits, maintenance costs, 
                  opportunity cost, and market conditions. Consult a financial advisor for personalized advice.
                </div>
              </>
            )}

            {activeTab === 'maxBudget' && (
              <>
                {/* Max Budget Result */}
                <div className="bg-gradient-to-br from-teal-500/20 to-blue-500/20 rounded-xl border border-teal-500/30 p-8">
                  <h2 className="text-lg text-slate-300 mb-2">Based on your income of {formatCurrency(annualIncome)}</h2>
                  <p className="text-5xl font-bold font-mono text-white mb-4">
                    {formatCurrency(maxBudgetResults.maxHomePrice)}
                  </p>
                  <p className="text-slate-400">
                    Maximum home price to stay within 28% debt-to-income ratio
                  </p>
                </div>

                {/* Breakdown */}
                <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 p-6">
                  <h2 className="text-lg font-semibold text-white mb-4">How we calculated this</h2>
                  
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-teal-400 font-bold">
                        1
                      </div>
                      <div className="flex-1">
                        <p className="text-slate-300">Monthly gross income</p>
                        <p className="font-mono text-white">{formatCurrency(annualIncome / 12)}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-teal-400 font-bold">
                        2
                      </div>
                      <div className="flex-1">
                        <p className="text-slate-300">28% of income for housing</p>
                        <p className="font-mono text-white">{formatCurrency(maxBudgetResults.maxMonthlyPayment)}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-teal-400 font-bold">
                        3
                      </div>
                      <div className="flex-1">
                        <p className="text-slate-300">Est. P&I portion (~75% of payment)</p>
                        <p className="font-mono text-white">{formatCurrency(maxBudgetResults.maxMonthlyPayment * 0.75)}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-teal-400 font-bold">
                        4
                      </div>
                      <div className="flex-1">
                        <p className="text-slate-300">Maximum loan amount</p>
                        <p className="font-mono text-white">{formatCurrency(maxBudgetResults.maxLoan)}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-teal-500 flex items-center justify-center text-white font-bold">
                        <ArrowRight className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <p className="text-slate-300">With {downPaymentPercent}% down payment</p>
                        <p className="font-mono text-xl text-teal-400 font-bold">
                          {formatCurrency(maxBudgetResults.maxHomePrice)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Requirements */}
                <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 p-6">
                  <h2 className="text-lg font-semibold text-white mb-4">To buy at this price you&apos;ll need</h2>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <p className="text-sm text-slate-400">Down Payment ({downPaymentPercent}%)</p>
                      <p className="text-2xl font-mono text-white">
                        {formatCurrency(maxBudgetResults.requiredDownPayment)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-400">Closing Costs (est. 3%)</p>
                      <p className="text-2xl font-mono text-white">
                        {formatCurrency(maxBudgetResults.maxHomePrice * 0.03)}
                      </p>
                    </div>
                    <div className="col-span-2 pt-4 border-t border-slate-700">
                      <p className="text-sm text-slate-400">Total Cash Needed</p>
                      <p className="text-3xl font-mono text-teal-400 font-bold">
                        {formatCurrency(maxBudgetResults.requiredDownPayment + maxBudgetResults.maxHomePrice * 0.03)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Market Context */}
                <div className="bg-slate-800/30 rounded-xl border border-slate-700/50 p-6">
                  <h2 className="text-lg font-semibold text-white mb-4">Markets in your budget</h2>
                  <div className="space-y-3">
                    {demoMetrosWithMetrics
                      .filter((m) => (m.latest_metrics?.zhvi_value || 0) <= maxBudgetResults.maxHomePrice)
                      .sort((a, b) => (b.latest_metrics?.zhvi_value || 0) - (a.latest_metrics?.zhvi_value || 0))
                      .slice(0, 5)
                      .map((metro) => (
                        <div key={metro.id} className="flex justify-between items-center py-2 border-b border-slate-700/50 last:border-0">
                          <span className="text-slate-300">{metro.name}</span>
                          <span className="font-mono text-white">{formatCurrency(metro.latest_metrics?.zhvi_value || 0)}</span>
                        </div>
                      ))}
                    {demoMetrosWithMetrics.filter((m) => (m.latest_metrics?.zhvi_value || 0) <= maxBudgetResults.maxHomePrice).length === 0 && (
                      <p className="text-slate-400">
                        No major metros in our database are within this budget. Consider smaller markets or increasing your down payment.
                      </p>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
