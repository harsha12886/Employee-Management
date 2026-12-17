/**
 * Computes New Tax Regime FY25-26 approximate annual income tax in INR
 * (including ₹75,000 standard deduction for salaried/full-time modeling).
 */
export function estimateAnnualTaxINR(annualCTC, employmentType = 'Full-Time') {
  if (annualCTC <= 0) return 0;
  const standardDeduction = employmentType === 'Full-Time' ? 75000 : 0;
  const taxable = Math.max(0, annualCTC - standardDeduction);

  // Rebate u/s 87A for taxable income up to ₹12,00,000
  if (taxable <= 1200000) return 0;

  let tax = 0;
  const slabs = [
    [400000, 0],
    [400000, 0.05],
    [400000, 0.1],
    [400000, 0.15],
    [400000, 0.2],
    [400000, 0.25],
    [Infinity, 0.3],
  ];

  let remaining = taxable;
  for (const [limit, rate] of slabs) {
    if (remaining <= 0) break;
    const chunk = Math.min(remaining, limit);
    tax += chunk * rate;
    remaining -= chunk;
  }

  // 4% Health & Education Cess
  return Math.round(tax * 1.04);
}

/**
 * Generates derived monthly/annual payroll metrics in INR for an employee.
 */
export function computeCompensationBreakdown(annualCTC, employmentType = 'Full-Time') {
  const safeAnnual = Math.max(0, Math.round(Number(annualCTC) || 0));
  const monthlyGross = Math.round(safeAnnual / 12);
  const basicMonthly = Math.round(monthlyGross * 0.5);
  const hraMonthly = Math.round(basicMonthly * 0.4);
  const specialAllowanceMonthly = Math.max(0, monthlyGross - basicMonthly - hraMonthly);

  const isSalaried = employmentType === 'Full-Time';
  const employeePFMonthly = isSalaried ? Math.round(basicMonthly * 0.12) : 0;
  const professionalTaxMonthly = isSalaried && monthlyGross >= 15000 ? 200 : 0;
  const estimatedAnnualTax = estimateAnnualTaxINR(safeAnnual, employmentType);
  const monthlyTDS = Math.round(estimatedAnnualTax / 12);

  const totalMonthlyDeductions = employeePFMonthly + professionalTaxMonthly + monthlyTDS;
  const monthlyNetTakeHome = Math.max(0, monthlyGross - totalMonthlyDeductions);

  return {
    annualCTC: safeAnnual,
    monthlyGross,
    basicMonthly,
    hraMonthly,
    specialAllowanceMonthly,
    employeePFMonthly,
    professionalTaxMonthly,
    monthlyTDS,
    totalMonthlyDeductions,
    monthlyNetTakeHome,
  };
}
