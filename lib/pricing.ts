export interface PricingPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  priceYearly?: number;
  currency: string;
  interval: 'month' | 'year' | 'lifetime';
  features: string[];
  popular?: boolean;
  stripePriceIdMonthly?: string;
  stripePriceIdYearly?: string;
  badge?: string;
  maxSpots?: number;
  discount?: number;
  category: 'personal' | 'practitioner';
}

// Personal Membership Plans
export const PERSONAL_PLANS: PricingPlan[] = [
  {
    id: 'founders',
    name: "Founders' Circle",
    description: 'Only 500 lifetime spots — locked forever',
    price: 9,
    priceYearly: 90,
    currency: 'USD',
    interval: 'month',
    popular: true,
    category: 'personal',
    badge: '500 SPOTS ONLY',
    maxSpots: 500,
    stripePriceIdMonthly: 'price_1SWKODIoLIk69obU7rKkONjf',
    stripePriceIdYearly: 'price_1SWKYjIoLIk69obUX6DPLTyj',
    features: [
      'Full personal platform forever at this price',
      'Constitutional Genome Report free ($495 value)',
      'Direct chat with the founder',
      'Praxis practitioner licensing at 50-70% permanent discount',
      'Optional Personal Premium concierge available at launch',
      'All future personal features included',
      'Priority feature requests',
    ],
  },
  {
    id: 'standard',
    name: 'Personal Standard',
    description: 'Full lifetime access to the entire personal platform',
    price: 37,
    priceYearly: 370,
    currency: 'USD',
    interval: 'month',
    category: 'personal',
    stripePriceIdMonthly: 'price_1SWKPrIoLIk69obUsQqooO0s',
    stripePriceIdYearly: 'price_1SWKPrIoLIk69obUtyz8kOzp',
    features: [
      'Unlimited BaZi calculations',
      'ECM constitution analysis',
      'Advanced Four Pillars reports',
      'Calculation history & storage',
      'Export to PDF',
      'Access to marketplace',
      'Email support',
      'All personal platform features',
    ],
  },
  {
    id: 'premium',
    name: 'Personal Premium',
    description: 'Optional add-on or standalone — direct access to founder',
    price: 331,
    priceYearly: 3333,
    currency: 'USD',
    interval: 'month',
    category: 'personal',
    stripePriceIdMonthly: 'price_1SWKQiIoLIk69obUzvCBCLGx',
    stripePriceIdYearly: 'price_1SWKQiIoLIk69obUCeQiJu0S',
    features: [
      'Everything in Standard',
      'Monthly 1-on-1 calls with the founder',
      'Custom protocol creation',
      'Quarterly deep-dive reviews',
      'Priority support',
      'Early access to new features',
    ],
  },
];

// Practitioner Licensing Plans
export const PRACTITIONER_PLANS: PricingPlan[] = [
  {
    id: 'practitioner_l1',
    name: 'Practitioner Level 1',
    description: 'For solo practitioners and coaches',
    price: 179,
    priceYearly: 1790,
    currency: 'USD',
    interval: 'month',
    category: 'practitioner',
    stripePriceIdMonthly: 'price_1SWKRaIoLIk69obUmsKNUGyK',
    stripePriceIdYearly: 'price_1SWKRaIoLIk69obU4NQGn4qt',
    features: [
      'Unlimited client constitutions',
      'White-label reports',
      'Client management dashboard',
      'Export & PDF generation',
      'Email support',
      'Professional liability coverage info',
    ],
  },
  {
    id: 'practitioner_l2',
    name: 'Practitioner Level 2',
    description: 'For clinics and teams (up to 15 seats)',
    price: 331,
    priceYearly: 3313,
    currency: 'USD',
    interval: 'month',
    popular: true,
    category: 'practitioner',
    stripePriceIdMonthly: 'price_1SWKSJIoLIk69obUFhU0bLmi',
    stripePriceIdYearly: 'price_1SWKSJIoLIk69obUcu9T3psr',
    features: [
      'Everything in Level 1',
      'Up to 15 team accounts',
      'API access',
      'Priority support',
      'Custom branding options',
      'Advanced analytics',
      'Bulk calculations',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'Full white-label under your brand',
    price: 0, // Custom pricing
    currency: 'USD',
    interval: 'month',
    category: 'practitioner',
    features: [
      'Full white-label solution',
      'Unlimited seats',
      'Custom domain',
      'Revenue-share options',
      'Dedicated account manager',
      'Custom integrations',
      'SLA guarantee',
      'Custom contract terms',
    ],
  },
];

export const ALL_PLANS = [...PERSONAL_PLANS, ...PRACTITIONER_PLANS];

export interface MarketplaceItem {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  category: 'report' | 'template' | 'guide' | 'course';
  image?: string;
  stripePriceId?: string;
  requiredPlan?: string[];
}

export const MARKETPLACE_ITEMS: MarketplaceItem[] = [
  {
    id: 'detailed-report',
    name: 'Comprehensive BaZi Report',
    description: 'In-depth 30+ page analysis with life cycle predictions',
    price: 49.99,
    currency: 'USD',
    category: 'report',
    stripePriceId: 'price_detailed_report',
    requiredPlan: ['pro', 'expert', 'lifetime'],
  },
  {
    id: 'compatibility-report',
    name: 'Relationship Compatibility Analysis',
    description: 'Compare two BaZi charts for compatibility insights',
    price: 39.99,
    currency: 'USD',
    category: 'report',
    stripePriceId: 'price_compatibility',
    requiredPlan: ['pro', 'expert', 'lifetime'],
  },
  {
    id: 'business-timing',
    name: 'Business Timing Strategy',
    description: 'Optimal timing for business decisions based on your chart',
    price: 59.99,
    currency: 'USD',
    category: 'report',
    stripePriceId: 'price_business_timing',
    requiredPlan: ['expert', 'lifetime'],
  },
  {
    id: 'bazi-mastery-course',
    name: 'BaZi Mastery Course',
    description: 'Complete video course on BaZi interpretation',
    price: 199,
    currency: 'USD',
    category: 'course',
    stripePriceId: 'price_course',
  },
  {
    id: 'ecm-diet-guide',
    name: 'ECM Constitution Diet Guide',
    description: 'Personalized diet recommendations based on your ECM type',
    price: 29.99,
    currency: 'USD',
    category: 'guide',
    stripePriceId: 'price_diet_guide',
    requiredPlan: ['pro', 'expert', 'lifetime'],
  },
];
