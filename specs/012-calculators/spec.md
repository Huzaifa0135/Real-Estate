# Module 012: Calculators

## Overview
Financial calculators for property investment decisions. Includes mortgage, ROI, affordability, and stamp duty calculators tailored for Pakistan market.

## Scope
- Mortgage Calculator (PKR, KIBOR-based rates)
- ROI Calculator (Appreciation, Rental Yield)
- Affordability Calculator (Income-based)
- Stamp Duty & Tax Calculator (Provincial rates)
- Calculator history and PDF reports

## Functional Requirements

### FR-001: Mortgage Calculator
- Inputs: Property Price, Down Payment (%), Loan Term (years), Interest Rate (%)
- Rate presets: Bank AL Habib, HBL, UBL, Meezan (current rates)
- Islamic financing option (Diminishing Musharakah)
- Outputs: Monthly Payment, Total Interest, Amortization Schedule
- Amortization: Yearly breakdown (Principal, Interest, Balance)
- Extra payment impact calculator

### FR-002: ROI Calculator
- Inputs: Purchase Price, Expected Sale Price, Holding Period, Rental Income/month
- Expenses: Maintenance (%), Property Tax, Management Fee, Vacancy Rate
- Outputs: Total Return, Annualized Return, Cash on Cash Return, IRR
- Scenario comparison: Conservative, Moderate, Optimistic
- Chart: Cumulative returns over time

### FR-003: Affordability Calculator
- Inputs: Monthly Income, Existing EMIs, Down Payment Available
- Assumptions: DTI ratio (40%), Interest Rate, Loan Term
- Outputs: Max Property Price, Max Loan Amount, Recommended Budget
- Breakdown: Monthly Payment, Down Payment, Closing Costs
- Affordability meter: Comfortable, Stretch, Unaffordable

### FR-004: Stamp Duty & Tax Calculator
- Provincial rates: Punjab, Sindh, KPK, Balochistan, ICT
- Property types: Residential, Commercial, Agricultural
- Calculations: Stamp Duty, Capital Value Tax (CVT), Withholding Tax
- Buyer/Seller split (configurable)
- Output: Itemized tax breakdown, Total Payable

### FR-005: Calculator Features
- Persistent inputs (localStorage)
- PDF report generation with inputs/outputs
- Shareable link with pre-filled values
- Mobile-responsive, step-by-step wizard on mobile
- Tooltips for each field with PKR context

## Non-Functional Requirements

### NFR-001: Accuracy
- Decimal precision for all calculations
- Rates configurable via admin (not hardcoded)
- Formula validation against known examples
- Unit tests for every calculation

### NFR-002: Performance
- Client-side calculation (no API latency)
- Chart rendering < 200ms (Chart.js or Recharts)
- PDF generation < 2s

### NFR-003: Compliance
- Disclaimer: "Estimates only, consult financial advisor"
- Rate sources cited with dates
- No personal data stored without consent

## Acceptance Criteria
- [ ] All 4 calculators produce correct results
- [ ] Amortization schedule accurate
- [ ] Provincial tax rates correct (configurable)
- [ ] PDF reports generated with branding
- [ ] Inputs persist across sessions
- [ ] Mobile wizard UX works
- [ ] Unit tests cover all formulas
- [ ] Accessibility: Keyboard, screen reader
- [ ] Tests pass