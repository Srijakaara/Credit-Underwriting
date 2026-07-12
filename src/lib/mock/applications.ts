import type { Application, AIDecisionPackage, LoanSegment, ApplicationStatus } from '@/types';
import { generateId } from '@/lib/utils';

// --------------------------------------------
// MOCK APPLICANTS — realistic Indian banking data
// --------------------------------------------
const FIRST_NAMES = [
  'Rajesh', 'Priya', 'Arjun', 'Kavitha', 'Vikram', 'Sunita', 'Anand', 'Deepa',
  'Suresh', 'Meera', 'Karthik', 'Lakshmi', 'Ramesh', 'Anjali', 'Venkatesh', 'Pooja',
  'Naveen', 'Divya', 'Prakash', 'Sneha', 'Manoj', 'Swathi', 'Gopal', 'Rekha',
  'Srinivas', 'Kavya', 'Harish', 'Nisha', 'Ashok', 'Rashmi', 'Sanjay', 'Neha'
];

const LAST_NAMES = [
  'Sharma', 'Kumar', 'Patel', 'Nair', 'Iyer', 'Mehta', 'Singh', 'Gupta',
  'Reddy', 'Rao', 'Desai', 'Joshi', 'Shah', 'Agarwal', 'Malhotra', 'Banerjee',
  'Chatterjee', 'Mukherjee', 'Pillai', 'Menon', 'Nambiar', 'Kurup', 'Varma', 'Pandey'
];

const CITIES = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad'];
const OCCUPATIONS = ['Software Engineer', 'Doctor', 'Business Owner', 'Teacher', 'Accountant', 'Consultant', 'Manager', 'Sales Manager'];
const EMPLOYERS = ['Infosys', 'TCS', 'Wipro', 'HDFC Bank', 'ICICI Bank', 'Apollo Hospitals', 'Self Employed', 'State Govt'];

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateApplicantName(): string {
  return `${randomItem(FIRST_NAMES)} ${randomItem(LAST_NAMES)}`;
}

// --------------------------------------------
// GENERATE MOCK APPLICATIONS
// --------------------------------------------
export function generateMockApplications(count: number = 50): Application[] {
  const applications: Application[] = [];
  const now = new Date();

  for (let i = 0; i < count; i++) {
    const segment: LoanSegment = randomItem(['Retail', 'SME', 'Secured', 'Unsecured']);
    const submittedAt = new Date(now.getTime() - randomInt(1, 30) * 24 * 60 * 60 * 1000);
    const slaHours = segment === 'Retail' ? 2 : segment === 'SME' ? 24 : segment === 'Secured' ? 48 : 4;
    const slaDeadline = new Date(submittedAt.getTime() + slaHours * 60 * 60 * 1000);
    const slaBreached = slaDeadline < now && Math.random() < 0.1;

    const loanAmount = segment === 'SME' 
      ? randomInt(500000, 5000000) 
      : segment === 'Secured'
      ? randomInt(1000000, 10000000)
      : randomInt(50000, 500000);

    const statusWeights: Record<string, number> = {
      'Pending': 0.3,
      'In Review': 0.25,
      'Approved': 0.15,
      'Rejected': 0.1,
      'Escalated': 0.1,
      'Finalized': 0.1,
    };

    const statusRoll = Math.random();
    let status: ApplicationStatus = 'Pending';
    let cumulative = 0;
    for (const [s, w] of Object.entries(statusWeights)) {
      cumulative += w;
      if (statusRoll <= cumulative) {
        status = s as ApplicationStatus;
        break;
      }
    }

    const applicantAge = randomInt(25, 55);
    const existingCustomer = Math.random() > 0.6;

    applications.push({
      id: `app_${String(i + 1).padStart(4, '0')}`,
      referenceNumber: `PNB/${segment.charAt(0)}/${new Date().getFullYear()}/${String(i + 1).padStart(5, '0')}`,
      applicant: {
        id: `cust_${generateId()}`,
        name: generateApplicantName(),
        age: applicantAge,
        occupation: randomItem(OCCUPATIONS),
        employer: randomItem(EMPLOYERS),
        annualIncome: randomInt(300000, 2500000),
        city: randomItem(CITIES),
        state: 'Maharashtra',
        existingCustomer,
        customerSince: existingCustomer ? `${randomInt(2015, 2023)}` : undefined,
      },
      loanAmount,
      loanPurpose: randomItem(['Home Renovation', 'Medical Emergency', 'Education', 'Business Expansion', 'Vehicle Purchase', 'Debt Consolidation']),
      loanTenure: randomItem([12, 24, 36, 48, 60]),
      segment,
      status,
      priority: slaBreached ? 'High' : status === 'Escalated' ? 'High' : Math.random() > 0.7 ? 'Medium' : 'Low',
      submittedAt: submittedAt.toISOString(),
      assignedTo: status !== 'Pending' ? 'usr_op_001' : undefined,
      escalatedTo: status === 'Escalated' ? 'usr_dl_001' : undefined,
      decisionAt: ['Approved', 'Rejected', 'Finalized'].includes(status) ? new Date(submittedAt.getTime() + randomInt(1, 48) * 60 * 60 * 1000).toISOString() : undefined,
      finalDecision: status === 'Approved' || status === 'Finalized' ? 'Approved' : status === 'Rejected' ? 'Rejected' : undefined,
      slaDeadline: slaDeadline.toISOString(),
      slaBreached,
    });
  }

  return applications.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
}

// --------------------------------------------
// GENERATE AI DECISION PACKAGES
// --------------------------------------------
export function generateAIDecisionPackage(application: Application): AIDecisionPackage {
  const confidence = randomInt(45, 98);
  const confidenceLevel = confidence >= 80 ? 'High' : confidence >= 50 ? 'Medium' : 'Low';
  
  const recommendationRoll = Math.random();
  let overallRecommendation: 'Approve' | 'Reject' | 'Review' = 'Approve';
  if (recommendationRoll < 0.2) overallRecommendation = 'Reject';
  else if (recommendationRoll < 0.4) overallRecommendation = 'Review';

  const riskRating: 'Low' | 'Medium' | 'High' | 'Critical' = 
    confidence >= 85 && overallRecommendation === 'Approve' ? 'Low' :
    confidence >= 70 ? 'Medium' :
    confidence >= 55 ? 'High' : 'Critical';

  const positiveDrivers = [
    'Stable employment history with current employer',
    'Consistent salary credit for past 24 months',
    'Good credit utilization ratio below 30%',
    'No recent credit inquiries',
    'Existing relationship with bank',
    'Low debt-to-income ratio',
    'Positive banking behaviour patterns',
  ];

  const riskDrivers = [
    'Recent job change within last 6 months',
    'High credit utilization above 70%',
    'Multiple recent credit inquiries',
    'Irregular transaction patterns detected',
    'Existing loan obligations',
    'Limited banking history with primary bank',
    'Age factor - approaching retirement',
  ];

  const shuffledPositive = [...positiveDrivers].sort(() => Math.random() - 0.5);
  const shuffledRisk = [...riskDrivers].sort(() => Math.random() - 0.5);

  return {
    applicationId: application.id,
    overallRecommendation,
    confidence,
    confidenceLevel,
    riskRating,
    executiveSummary: `AI assessment indicates ${overallRecommendation.toLowerCase()} recommendation with ${confidenceLevel.toLowerCase()} confidence (${confidence}%). ${application.applicant.name} shows ${riskRating.toLowerCase()} risk profile based on multi-signal analysis.`,
    positiveDrivers: shuffledPositive.slice(0, randomInt(2, 4)),
    riskDrivers: shuffledRisk.slice(0, randomInt(1, 3)),
    assessmentFramework: `${application.segment} ${application.loanAmount > 1000000 ? 'High Value' : 'Standard'} Assessment Framework v2.1`,
    detectedSegment: application.segment,
    supportingIntelligence: {
      creditHistory: {
        creditScore: randomInt(650, 850),
        creditBureau: 'CIBIL',
        paymentHistory: randomItem(['Excellent', 'Good', 'Fair', 'Poor']),
        existingLoans: randomInt(0, 3),
        defaultHistory: Math.random() < 0.05,
        creditUtilization: randomInt(10, 80),
        oldestAccount: `${randomInt(2, 15)} years`,
        inquiriesLast6Months: randomInt(0, 5),
        summary: `Credit score of ${randomInt(650, 850)} with ${randomItem(['excellent', 'good', 'fair'])} payment history.`,
      },
      bankingBehaviour: {
        primaryBank: randomItem(['HDFC Bank', 'ICICI Bank', 'SBI', 'Axis Bank', 'Pinnacle Bank']),
        accountAge: `${randomInt(2, 10)} years`,
        averageMonthlyBalance: randomInt(25000, 500000),
        salaryCredit: Math.random() > 0.2,
        averageSalaryCredit: randomInt(30000, 200000),
        overdraftInstances: randomInt(0, 3),
        savingsPattern: randomItem(['Consistent', 'Variable', 'Seasonal']),
        summary: `${randomItem(['Strong', 'Moderate', 'Adequate'])} banking relationship with consistent transaction patterns.`,
      },
      transactionIntelligence: {
        monthlyInflow: randomInt(50000, 500000),
        monthlyOutflow: randomInt(40000, 450000),
        emiObligations: randomInt(0, 50000),
        discretionarySpend: randomInt(10000, 100000),
        irregularTransactions: randomInt(0, 5),
        cashWithdrawalPattern: randomItem(['Regular', 'Occasional', 'High']),
        merchantCategories: ['Retail', 'Utilities', 'Travel', 'Healthcare'],
        summary: 'Transaction analysis shows regular income patterns with manageable discretionary spending.',
      },
      behaviouralIndicators: {
        applicationCompleteness: randomInt(85, 100),
        documentSubmissionSpeed: randomItem(['Same Day', 'Within 2 Days', 'Within a Week']),
        responseToQueries: randomItem(['Prompt', 'Delayed', 'No Response']),
        digitalEngagement: randomItem(['High', 'Medium', 'Low']),
        consistencyScore: randomInt(70, 95),
        summary: 'Application demonstrates high completeness with prompt document submission.',
      },
      internalRelationship: {
        existingProducts: randomItem([[], ['Savings Account'], ['Savings', 'Credit Card'], ['Savings', 'FD', 'Credit Card']]),
        relationshipScore: randomInt(60, 95),
        crossSellHistory: randomItem(['None', 'Credit Card', 'Insurance', 'Multiple']),
        complaintHistory: randomInt(0, 2),
        npaHistory: Math.random() < 0.02,
        loyaltyTier: randomItem(['Gold', 'Silver', 'Bronze', 'New']),
        summary: application.applicant.existingCustomer 
          ? 'Existing customer with positive relationship history.'
          : 'New customer with no prior relationship.',
      },
    },
    version: '2.1.3',
    generatedAt: new Date().toISOString(),
  };
}

// --------------------------------------------
// EXPORT MOCK DATA — Lazy loaded for performance
// --------------------------------------------
let _cachedApplications: Application[] | null = null;
let _cachedAIPackages: Map<string, AIDecisionPackage> | null = null;

export function getMockApplications(): Application[] {
  if (!_cachedApplications) {
    _cachedApplications = generateMockApplications(50);
  }
  return _cachedApplications;
}

export function getMockAIPackages(): Map<string, AIDecisionPackage> {
  if (!_cachedAIPackages) {
    const apps = getMockApplications();
    _cachedAIPackages = new Map(
      apps.map(app => [app.id, generateAIDecisionPackage(app)])
    );
  }
  return _cachedAIPackages;
}

export const MOCK_APPLICATIONS = getMockApplications();
export const MOCK_AI_PACKAGES = getMockAIPackages();

export function getApplicationById(id: string): Application | undefined {
  return MOCK_APPLICATIONS.find(a => a.id === id);
}

export function getAIDecisionPackage(applicationId: string): AIDecisionPackage | undefined {
  return MOCK_AI_PACKAGES.get(applicationId);
}

export function getQueueForUser(userId: string): Application[] {
  return MOCK_APPLICATIONS.filter(a => 
    a.status === 'Pending' || 
    a.status === 'In Review' ||
    (a.status === 'Escalated' && a.escalatedTo === userId)
  );
}

export function getEscalatedQueue(): Application[] {
  return MOCK_APPLICATIONS.filter(a => a.status === 'Escalated');
}