/**
 * Plan limits configuration
 * -1 means unlimited
 */
export const PLAN_LIMITS = {
  free: {
    // AI features (monthly)
    aiQuestionGeneration: 10, // per month
    aiTranslation: 10, // per month (batches)
    aiOptions: 20, // per month
    aiAnalysis: 0, // not available on free

    // Platform limits (monthly)
    results: 25, // test results per month

    // Real-time limits
    members: 1, // team members/seats
    activeTests: 3, // simultaneous active tests
    concurrentParticipants: 10, // participants taking tests at the same time (org-wide)

    // File upload limits
    fileUploadMaxSize: 10 * 1024 * 1024, // 10MB
  },
  pro: {
    // AI features (monthly)
    aiQuestionGeneration: 250,
    aiTranslation: 100,
    aiOptions: 500,
    aiAnalysis: 100,

    // Platform limits (monthly)
    results: 500, // test results per month

    // Real-time limits
    members: 5,
    activeTests: 20,
    concurrentParticipants: 200,

    // File upload limits
    fileUploadMaxSize: 50 * 1024 * 1024, // 50MB
  },
  max: {
    // AI features (monthly)
    aiQuestionGeneration: 1000,
    aiTranslation: 500,
    aiOptions: 2000,
    aiAnalysis: 500,

    // Platform limits (monthly)
    results: 2000, // test results per month

    // Real-time limits
    members: 25,
    activeTests: 100,
    concurrentParticipants: 1000,

    // File upload limits
    fileUploadMaxSize: 100 * 1024 * 1024, // 100MB
  },
} as const;

/**
 * Plan pricing configuration (in USD)
 * Monthly and yearly prices
 */
export const PLAN_PRICING = {
  free: {
    monthly: 0,
    yearly: 0,
  },
  pro: {
    monthly: 39,
    yearly: 390, // ~17% discount ($32.50/mo)
  },
  max: {
    monthly: 129,
    yearly: 1290, // ~17% discount ($107.50/mo)
  },
} as const;

export type PlanType = keyof typeof PLAN_LIMITS;
export type UsageType = keyof (typeof PLAN_LIMITS)["free"];

/**
 * Get the current month in "YYYY-MM" format
 */
export function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

/**
 * Get the start of next month as a Date
 */
export function getNextMonthStart(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + 1, 1);
}

/**
 * Check if a limit is unlimited (-1)
 */
export function isUnlimited(limit: number): boolean {
  return limit === -1;
}
