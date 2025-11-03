import { useState, useCallback } from "react";

// Types
export type TestStatus = "draft" | "active" | "scheduled" | "finished";

export type QuestionType = "multiple_choice" | "true_false" | "short_answer" | "essay";

export interface Question {
  id: string;
  text: string;
  type: QuestionType;
  points: number;
  required: boolean;
  options?: string[];
  correctAnswer?: string | string[];
  order: number;
}

export interface TestSettings {
  name: string;
  description: string;
  category: string;
  language: string;
  // Timing
  duration: number; // in minutes
  startDate?: Date;
  endDate?: Date;
  timeLimit?: number;
  // Grading
  passingScore: number;
  totalPoints: number;
  showScoreImmediately: boolean;
  allowReview: boolean;
}

export interface TestDesign {
  logo?: string;
  coverImage?: string;
  primaryColor: string;
  backgroundColor: string;
  fontFamily: string;
  customCSS?: string;
}

export interface AccessSettings {
  isPublic: boolean;
  requirePassword: boolean;
  password?: string;
  allowedEmails: string[];
  maxAttempts: number;
  preventCheating: boolean;
  randomizeQuestions: boolean;
  lockdownBrowser: boolean;
}

export interface AdvancedRules {
  skipLogic: boolean;
  branchingLogic: boolean;
  conditionalQuestions: Array<{
    id: string;
    condition: string;
    action: string;
  }>;
  timePerQuestion?: number;
  allowBackNavigation: boolean;
  showProgressBar: boolean;
}

export interface ShareSettings {
  shareLink: string;
  qrCode?: string;
  embedCode: string;
  socialShare: {
    twitter: boolean;
    facebook: boolean;
    linkedin: boolean;
  };
}

export interface Participant {
  id: string;
  name: string;
  email: string;
  status: "in_progress" | "completed" | "not_started";
  progress: number; // percentage
  score?: number;
  startedAt?: Date;
  completedAt?: Date;
  timeSpent?: number; // in minutes
}

export interface TestAnalytics {
  totalParticipants: number;
  completed: number;
  inProgress: number;
  averageScore: number;
  averageTime: number; // in minutes
  passRate: number; // percentage
  questionStats: Array<{
    questionId: string;
    questionText: string;
    correctRate: number;
    averageTime: number;
  }>;
}

// Dummy data
const INITIAL_TEST_SETTINGS: TestSettings = {
  name: "New Test",
  description: "Configure your test settings",
  category: "General",
  language: "English",
  duration: 60,
  passingScore: 70,
  totalPoints: 100,
  showScoreImmediately: true,
  allowReview: true,
};

const INITIAL_QUESTIONS: Question[] = [
  {
    id: "q1",
    text: "What is the capital of France?",
    type: "multiple_choice",
    points: 10,
    required: true,
    options: ["London", "Paris", "Berlin", "Madrid"],
    correctAnswer: "Paris",
    order: 0,
  },
  {
    id: "q2",
    text: "The Earth is flat.",
    type: "true_false",
    points: 5,
    required: true,
    correctAnswer: "false",
    order: 1,
  },
];

const INITIAL_DESIGN: TestDesign = {
  primaryColor: "#000000",
  backgroundColor: "#ffffff",
  fontFamily: "Inter",
};

const INITIAL_ACCESS: AccessSettings = {
  isPublic: true,
  requirePassword: false,
  allowedEmails: [],
  maxAttempts: 3,
  preventCheating: true,
  randomizeQuestions: false,
  lockdownBrowser: false,
};

const INITIAL_ADVANCED: AdvancedRules = {
  skipLogic: false,
  branchingLogic: false,
  conditionalQuestions: [],
  allowBackNavigation: true,
  showProgressBar: true,
};

const INITIAL_SHARE: ShareSettings = {
  shareLink: "https://evaly.com/test/abc123",
  embedCode: '<iframe src="https://evaly.com/test/abc123" width="100%" height="600"></iframe>',
  socialShare: {
    twitter: true,
    facebook: true,
    linkedin: true,
  },
};

const DUMMY_PARTICIPANTS: Participant[] = [
  {
    id: "p1",
    name: "John Doe",
    email: "john@example.com",
    status: "completed",
    progress: 100,
    score: 85,
    startedAt: new Date("2024-01-10T10:00:00"),
    completedAt: new Date("2024-01-10T10:45:00"),
    timeSpent: 45,
  },
  {
    id: "p2",
    name: "Jane Smith",
    email: "jane@example.com",
    status: "in_progress",
    progress: 60,
    startedAt: new Date("2024-01-10T11:00:00"),
    timeSpent: 30,
  },
  {
    id: "p3",
    name: "Bob Johnson",
    email: "bob@example.com",
    status: "completed",
    progress: 100,
    score: 92,
    startedAt: new Date("2024-01-10T09:00:00"),
    completedAt: new Date("2024-01-10T09:50:00"),
    timeSpent: 50,
  },
];

const DUMMY_ANALYTICS: TestAnalytics = {
  totalParticipants: 3,
  completed: 2,
  inProgress: 1,
  averageScore: 88.5,
  averageTime: 47.5,
  passRate: 100,
  questionStats: [
    {
      questionId: "q1",
      questionText: "What is the capital of France?",
      correctRate: 100,
      averageTime: 1.2,
    },
    {
      questionId: "q2",
      questionText: "The Earth is flat.",
      correctRate: 50,
      averageTime: 0.8,
    },
  ],
};

// Custom hook
export function useTestV2(testId: string) {
  const [status, setStatus] = useState<TestStatus>("draft");
  const [settings, setSettings] = useState<TestSettings>(INITIAL_TEST_SETTINGS);
  const [questions, setQuestions] = useState<Question[]>(INITIAL_QUESTIONS);
  const [design, setDesign] = useState<TestDesign>(INITIAL_DESIGN);
  const [access, setAccess] = useState<AccessSettings>(INITIAL_ACCESS);
  const [advanced, setAdvanced] = useState<AdvancedRules>(INITIAL_ADVANCED);
  const [share] = useState<ShareSettings>(INITIAL_SHARE);
  const [participants] = useState<Participant[]>(DUMMY_PARTICIPANTS);
  const [analytics] = useState<TestAnalytics>(DUMMY_ANALYTICS);
  const [lastSaved, setLastSaved] = useState<Date>(new Date());

  // Questions management
  const addQuestion = useCallback((question: Omit<Question, "id" | "order">) => {
    const newQuestion: Question = {
      ...question,
      id: `q${Date.now()}`,
      order: questions.length,
    };
    setQuestions((prev) => [...prev, newQuestion]);
    setLastSaved(new Date());
  }, [questions.length]);

  const updateQuestion = useCallback((id: string, updates: Partial<Question>) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, ...updates } : q))
    );
    setLastSaved(new Date());
  }, []);

  const deleteQuestion = useCallback((id: string) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
    setLastSaved(new Date());
  }, []);

  const reorderQuestions = useCallback((newOrder: Question[]) => {
    setQuestions(newOrder.map((q, index) => ({ ...q, order: index })));
    setLastSaved(new Date());
  }, []);

  // Settings management
  const updateSettings = useCallback((updates: Partial<TestSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
    setLastSaved(new Date());
  }, []);

  // Design management
  const updateDesign = useCallback((updates: Partial<TestDesign>) => {
    setDesign((prev) => ({ ...prev, ...updates }));
    setLastSaved(new Date());
  }, []);

  // Access management
  const updateAccess = useCallback((updates: Partial<AccessSettings>) => {
    setAccess((prev) => ({ ...prev, ...updates }));
    setLastSaved(new Date());
  }, []);

  // Advanced management
  const updateAdvanced = useCallback((updates: Partial<AdvancedRules>) => {
    setAdvanced((prev) => ({ ...prev, ...updates }));
    setLastSaved(new Date());
  }, []);

  // Publish test
  const publishTest = useCallback(() => {
    setStatus("active");
    setLastSaved(new Date());
  }, []);

  // Unpublish test
  const unpublishTest = useCallback(() => {
    setStatus("draft");
    setLastSaved(new Date());
  }, []);

  return {
    // Data
    testId,
    status,
    settings,
    questions,
    design,
    access,
    advanced,
    share,
    participants,
    analytics,
    lastSaved,
    // Methods
    addQuestion,
    updateQuestion,
    deleteQuestion,
    reorderQuestions,
    updateSettings,
    updateDesign,
    updateAccess,
    updateAdvanced,
    publishTest,
    unpublishTest,
  };
}
