import { AffordabilityInputs, AffordabilityResults } from '@/types';

/**
 * Calculate monthly mortgage payment (Principal & Interest)
 */
export function calculateMonthlyPayment(
  principal: number,
  annualRate: number,
  years: number
): number {
  const monthlyRate = annualRate / 100 / 12;
  const numPayments = years * 12;
  
  if (monthlyRate === 0) return principal / numPayments;
  
  const payment = principal * 
    (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) /
    (Math.pow(1 + monthlyRate, numPayments) - 1);
  
  return payment;
}

/**
 * Calculate full affordability analysis
 */
export function calculateAffordability(inputs: AffordabilityInputs): AffordabilityResults {
  const {
    homePrice,
    downPaymentPercent,
    interestRate,
    loanTermYears,
    annualIncome,
    propertyTaxRate = 1.1, // default 1.1% of home value
    insuranceAnnual = 1200, // default $1200/year
  } = inputs;

  const downPayment = homePrice * (downPaymentPercent / 100);
  const loanAmount = homePrice - downPayment;
  
  const monthlyPrincipalInterest = calculateMonthlyPayment(
    loanAmount,
    interestRate,
    loanTermYears
  );
  
  const monthlyPropertyTax = (homePrice * (propertyTaxRate / 100)) / 12;
  const monthlyInsurance = insuranceAnnual / 12;
  
  const totalMonthlyPayment = monthlyPrincipalInterest + monthlyPropertyTax + monthlyInsurance;
  
  const monthlyIncome = annualIncome / 12;
  const debtToIncomeRatio = (totalMonthlyPayment / monthlyIncome) * 100;
  
  const priceToIncomeRatio = homePrice / annualIncome;
  
  // Generally affordable if DTI <= 28% for housing
  const isAffordable = debtToIncomeRatio <= 28;
  
  return {
    loanAmount,
    monthlyPrincipalInterest,
    monthlyPropertyTax,
    monthlyInsurance,
    totalMonthlyPayment,
    debtToIncomeRatio,
    priceToIncomeRatio,
    isAffordable,
  };
}

/**
 * Calculate Price-to-Rent Ratio
 * > 20 = better to rent, < 15 = better to buy
 */
export function calculatePriceToRent(homePrice: number, monthlyRent: number): number {
  const annualRent = monthlyRent * 12;
  return homePrice / annualRent;
}

/**
 * Get rental market interpretation
 */
export function interpretPriceToRent(ratio: number): {
  recommendation: 'buy' | 'neutral' | 'rent';
  description: string;
} {
  if (ratio < 15) {
    return {
      recommendation: 'buy',
      description: 'Buying is likely more advantageous than renting',
    };
  } else if (ratio <= 20) {
    return {
      recommendation: 'neutral',
      description: 'Buying and renting are relatively comparable',
    };
  } else {
    return {
      recommendation: 'rent',
      description: 'Renting may be more cost-effective than buying',
    };
  }
}

/**
 * Calculate Gross Rental Yield
 */
export function calculateRentalYield(homePrice: number, monthlyRent: number): number {
  const annualRent = monthlyRent * 12;
  return (annualRent / homePrice) * 100;
}

/**
 * Calculate Months of Supply
 */
export function calculateMonthsOfSupply(activeInventory: number, monthlySales: number): number {
  if (monthlySales === 0) return 0;
  return activeInventory / monthlySales;
}

/**
 * Interpret months of supply as market condition
 */
export function interpretMonthsOfSupply(months: number): {
  market: 'seller' | 'balanced' | 'buyer';
  description: string;
} {
  if (months < 4) {
    return {
      market: 'seller',
      description: "Seller's market - low inventory, high competition",
    };
  } else if (months <= 6) {
    return {
      market: 'balanced',
      description: 'Balanced market - healthy supply and demand',
    };
  } else {
    return {
      market: 'buyer',
      description: "Buyer's market - high inventory, more negotiating power",
    };
  }
}

/**
 * Calculate Year-over-Year change
 */
export function calculateYoYChange(current: number, previous: number): number {
  if (previous === 0) return 0;
  return ((current - previous) / previous) * 100;
}

/**
 * Format currency
 */
export function formatCurrency(value: number, compact = false): string {
  if (compact && value >= 1000000) {
    return `$${(value / 1000000).toFixed(2)}M`;
  }
  if (compact && value >= 1000) {
    return `$${(value / 1000).toFixed(0)}K`;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Format percentage
 */
export function formatPercent(value: number, decimals = 1): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
}

/**
 * Format large numbers
 */
export function formatNumber(value: number): string {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`;
  }
  return value.toLocaleString();
}
