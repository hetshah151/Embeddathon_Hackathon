/**
 * Deterministic Matched Concept Tags Extractor
 * ZERO-LLM / Pure rule-based extraction
 * 
 * Maps every official scheme deterministically to 3-4 key policy highlights
 * (benefit amount, credit limit, demographic, collateral status, or operational mechanism).
 */

import type { Scheme } from '../types/scheme.ts';

const CURATED_CONCEPT_TAGS: Record<string, string[]> = {
  'pm-kisan': [
    'Direct Income Support',
    '₹6,000 / Year DBT',
    'Small & Marginal Farmers',
    'Zero Middlemen'
  ],
  'pm-mudra-yojana': [
    'Zero Collateral',
    '₹10 Lakh - ₹20 Lakh Loans',
    'Shishu / Kishore / Tarun',
    'Small Business & Shops'
  ],
  'ayushman-bharat-pmjay': [
    '₹5 Lakh Cashless Cover',
    'Secondary & Tertiary Care',
    'BPL & Seniors 70+',
    'Empanelled Hospitals'
  ],
  'sukanya-samriddhi-yojana': [
    'Girl Child Savings',
    '~8.2% p.a. (Subject to Revision)',
    'Triple Tax Exemption (EEE)',
    'Higher Studies & Marriage'
  ],
  'pm-svanidhi': [
    'Street Vendors & Hawkers',
    '₹10k - ₹50k Working Capital',
    '7% Interest Subsidy',
    'Cashback on Digital UPI'
  ],
  'stand-up-india': [
    'SC / ST & Women Enterprises',
    '₹10 Lakh - ₹1 Crore Loan',
    'Greenfield Ventures',
    '7-Year Repayment'
  ],
  'pm-surya-ghar': [
    '300 Units Free Power',
    'Up to ₹78,000 Rooftop Subsidy',
    'Net Metering Grid Feed',
    'Zero Electricity Bills'
  ],
  'nsp-post-matric-scholarship': [
    'SC/ST/OBC Students',
    'Course Fees Reimbursement',
    'Maintenance Allowance',
    'Direct DBT Disbursement'
  ],
  'lakhpati-didi': [
    'Women SHG Members',
    '₹1 Lakh+ Annual Income',
    'Micro-Enterprise Training',
    'Revolving Fund Access'
  ],
  'pm-vishwakarma': [
    'Traditional Artisans (18 Trades)',
    '₹15,000 Toolkit Incentive',
    '₹3 Lakh Collateral-Free Loan',
    '5% Concessional Interest'
  ],
  'pmay-urban': [
    'Urban Poor & Slum Dwellers',
    'Pucca Concrete Home',
    'Credit-Linked Subsidy (CLSS)',
    'Water & Sanitation Included'
  ],
  'pmay-gramin': [
    '₹1.20 - ₹1.30 Lakh Direct Grant',
    'Rural Homeless & BPL Families',
    '90-95 Days MGNREGA Wages',
    'Clean Pucca Brick House'
  ],
  'pm-ujjwala-yojana': [
    'Free LPG Connection',
    '₹1,600 Deposit Support',
    'BPL & Women Beneficiaries',
    'Subsidized Cylinder Refills'
  ],
  'atal-pension-yojana': [
    'Guaranteed ₹1,000-₹5,000 Pension',
    'Unorganized Sector Workers',
    'Entry Age 18-40 Years',
    'Lifelong Spouse Coverage'
  ],
  'pmfby-crop-insurance': [
    'Comprehensive Crop Loss Cover',
    'Low 1.5% - 2% Farmer Premium',
    'Drought / Flood / Hailstorm',
    'Direct Claim Settlement'
  ],
  'kisan-credit-card': [
    'Concessional 4% Interest',
    'Up to ₹3 Lakh Credit Limit',
    'Flexible Sowing & Harvest Cycle',
    'Zero Collateral up to ₹1.6 Lakh'
  ],
  'pmegp-loan-subsidy': [
    'Up to 35% Margin Money Subsidy',
    'Projects Up to ₹50 Lakh',
    'First-Generation Entrepreneurs',
    'Rural & Urban Micro Units'
  ],
  'pm-matru-vandana': [
    '₹5,000 Direct Cash Benefit',
    'First & Second Girl Child',
    'Maternal Nutrition & Health',
    'Wage Loss Compensation'
  ],
  'pm-matsya-sampada': [
    'Fishermen & Fish Farmers',
    '40% - 60% Infrastructure Subsidy',
    'Aquaculture & Boats',
    'Cold Chain & Marketing'
  ],
  'pm-poshan-mid-day-meal': [
    'Government School Students',
    'Free Hot Cooked Nutritious Meal',
    'Calorie & Protein Norms',
    'Class 1 to 8 Children'
  ],
  'pm-jan-dhan-yojana': [
    'Zero-Balance Savings Account',
    '₹2 Lakh RuPay Accident Insurance',
    '₹10,000 Overdraft Facility',
    'Direct DBT Delivery'
  ],
  'mahila-samman-savings': [
    'Closed to New Deposits',
    '~7.5% p.a. (Existing Only)',
    '2-Year Fixed Deposit',
    'Partial Withdrawal Option'
  ],
  'pm-usp-higher-education': [
    'College & University Merit',
    '₹12,000 - ₹20,000 Annual Grant',
    'Top 20th Percentile Students',
    'Direct Bank DBT'
  ],
  'day-nrlm-ajeevika': [
    'Women Self-Help Groups (SHGs)',
    'Revolving Fund & Capital Subsidy',
    'Concessional Bank Credit',
    'Sustainable Livelihoods'
  ],
  'naps-apprenticeship': [
    'Industrial Apprentices',
    '25% Stipend Support (Up to ₹1,500)',
    'On-the-Job Industry Training',
    'National Apprenticeship Certificate'
  ],
  'pm-krishi-sinchayee': [
    '55% Micro-Irrigation Subsidy',
    'Drip & Sprinkler Systems',
    'Per Drop More Crop',
    'Farm Water Efficiency'
  ],
  'pmkvy-skill-training': [
    '100% Free Industry Training',
    'NSQF Recognized Certification',
    '₹500 Assessment Incentive',
    'Placement Assistance'
  ],
  'pm-bjp-janaushadhi': [
    '50% - 90% Generic Medicine Discount',
    'Affordable Quality Drugs',
    'Empanelled PMBJP Kendras',
    'Over 2,000 Essential Medicines'
  ],
  'pm-sym-pension': [
    '₹3,000 / Month Assured Pension',
    'Unorganized Workers (Income < ₹15k)',
    '50% Central Govt Matching Contribution',
    'Age 18-40 Enrollment'
  ],
  'pm-kusum-solar-pump': [
    '60% Solar Pump Subsidy',
    'Off-Grid & Grid-Connected',
    'Diesel Replacement',
    'Earn by Selling Excess Power'
  ],
  'rashtriya-vayoshri-yojana': [
    'BPL Senior Citizens (Age 60+)',
    'Free Wheelchairs & Hearing Aids',
    'Spectacles & Walking Sticks',
    'Assistive Living Devices'
  ],
  'svamitva-property-card': [
    'Drone Rural Land Survey',
    'Legal Property Title Cards',
    'Bank Loan Collateral Eligibility',
    'Village Boundary Demarcation'
  ],
  'samagra-shiksha-kgbv': [
    'Disadvantaged & Dropout Girls',
    'Free Residential Hostels',
    'Class 6 to 12 Boarding School',
    'STEM & Vocational Skills'
  ],
  'pm-handloom-weavers': [
    'Traditional Handloom Weavers',
    '20% Yarn Price Subsidy',
    'Weaver MUDRA Loan at 6%',
    'Modern Looms & Tools Grant'
  ],
  'one-station-one-product': [
    'Local Artisans & Potters',
    'Subsidized Railway Stalls',
    '₹1,000 Token Fee for 15 Days',
    'Direct Passenger Marketplace'
  ]
};

/**
 * Deterministically extracts 3-4 concept highlight pills for any scheme.
 * Checks the curated dictionary first, and falls back to regex-based extraction
 * on monetary figures, percentage subsidies, and eligibility categories.
 */
export function extractMatchedConceptTags(scheme: Scheme): string[] {
  if (CURATED_CONCEPT_TAGS[scheme.id]) {
    return CURATED_CONCEPT_TAGS[scheme.id];
  }

  // Fallback deterministic regex extraction
  const tags: string[] = [];

  // Extract monetary mentions (e.g. ₹6,000, ₹10 Lakh, ₹5,00,000)
  const rupeeMatch = scheme.benefit_summary.match(/₹\s?[\d,]+(?:\s*(?:Lakhs?|Crores?|per\s+year|per\s+month|\/month|\/year))?/i);
  if (rupeeMatch) {
    tags.push(rupeeMatch[0].trim());
  }

  // Extract percentage subsidies or interest
  const percentMatch = scheme.benefit_summary.match(/\d+(?:\.\d+)?%\s*(?:subsidy|interest|margin\s+money)/i);
  if (percentMatch) {
    tags.push(percentMatch[0].trim());
  }

  // Extract collateral status
  if (/collateral[- ]free|zero collateral|without collateral/i.test(scheme.benefit_summary) || /no collateral/i.test(scheme.eligibility_criteria.join(' '))) {
    tags.push('Zero Collateral');
  } else if (/dbt|direct benefit transfer|direct cash/i.test(scheme.benefit_summary)) {
    tags.push('Direct DBT Transfer');
  }

  // Extract target group summary
  if (scheme.category) {
    tags.push(scheme.category);
  }

  return tags.slice(0, 4);
}
