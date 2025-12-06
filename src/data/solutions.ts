import { GraduationCapIcon } from "@phosphor-icons/react/dist/csr/GraduationCap";
import { BuildingsIcon } from "@phosphor-icons/react/dist/csr/Buildings";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { BookOpenIcon } from "@phosphor-icons/react/dist/csr/BookOpen";
import { UserPlusIcon } from "@phosphor-icons/react/dist/csr/UserPlus";
import { CertificateIcon } from "@phosphor-icons/react/dist/csr/Certificate";
import { ShieldCheckIcon } from "@phosphor-icons/react/dist/csr/ShieldCheck";
import { RocketIcon } from "@phosphor-icons/react/dist/csr/Rocket";
import { ChartBarIcon } from "@phosphor-icons/react/dist/csr/ChartBar";
import { StudentIcon } from "@phosphor-icons/react/dist/csr/Student";
import type { Icon } from "@phosphor-icons/react";

// Feature support levels
export type FeatureSupport = "full" | "partial" | "none";

export interface FeatureItem {
  id: string;
  name: string;
  description: string;
}

// Master list of platform features
export const platformFeatures: FeatureItem[] = [
  { id: "live-monitoring", name: "Live Monitoring", description: "Real-time participant tracking and progress updates" },
  { id: "auto-grading", name: "Auto-Grading", description: "Instant automatic scoring for objective questions" },
  { id: "ai-questions", name: "AI Question Generation", description: "Generate questions from any topic using AI" },
  { id: "question-bank", name: "Question Bank", description: "Reusable question library with organization" },
  { id: "multi-language", name: "Multi-language", description: "AI-powered translation to 50+ languages" },
  { id: "team-collab", name: "Team Collaboration", description: "Invite team members with role-based access" },
  { id: "scheduling", name: "Scheduling", description: "Timed test windows with auto-activation" },
  { id: "anti-cheating", name: "Anti-Cheating", description: "Randomization, time limits, and access controls" },
  { id: "analytics", name: "Analytics & Reports", description: "Detailed performance insights and exports" },
  { id: "custom-branding", name: "Custom Branding", description: "Add your logo and brand colors" },
  { id: "api-access", name: "API Access", description: "Integrate with external tools and workflows" },
  { id: "certificates", name: "Certificates", description: "Auto-generate certificates on completion" },
];

export interface Solution {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  longDescription: string;
  icon: Icon;
  features: {
    title: string;
    description: string;
  }[];
  benefits: string[];
  featureSupport: Record<string, FeatureSupport>;
  stats?: {
    label: string;
    value: string;
  }[];
  useCases: string[];
}

export const solutionsByUserType: Solution[] = [
  {
    slug: "educators",
    title: "For Educators",
    shortTitle: "Educators",
    description: "Teachers, professors, and academic institutions",
    longDescription: "Whether you're running a pop quiz in your classroom or administering a final exam for hundreds of students, Evaly gives you the tools to create assessments quickly, monitor students in real-time, and get results instantly—so you can focus on teaching, not grading.",
    icon: GraduationCapIcon,
    stats: [
      { label: "Avg. grading time saved", value: "4 hrs/week" },
      { label: "Questions created with AI", value: "10x faster" },
      { label: "Immediate feedback", value: "100%" },
    ],
    useCases: [
      "Weekly quizzes to check understanding",
      "Midterm and final examinations",
      "Homework with instant feedback",
      "Test prep and practice exams",
    ],
    featureSupport: {
      "live-monitoring": "full",
      "auto-grading": "full",
      "ai-questions": "full",
      "question-bank": "full",
      "multi-language": "full",
      "team-collab": "partial",
      "scheduling": "full",
      "anti-cheating": "full",
      "analytics": "full",
      "custom-branding": "partial",
      "api-access": "none",
      "certificates": "partial",
    },
    features: [
      { title: "Watch Your Class in Real-Time", description: "See exactly who's working on what question, who's stuck, and who's finished. No more wondering if students are actually taking the test." },
      { title: "AI Creates Questions For You", description: "Paste your lesson notes or textbook chapter and get a full quiz in seconds. Edit, refine, or regenerate until it's perfect." },
      { title: "Grades Appear Instantly", description: "The moment a student submits, their score is calculated and ready. Export to your gradebook with one click." },
      { title: "See Who's Struggling", description: "The question progress grid shows you exactly which questions are giving students trouble—before the test is even over." },
      { title: "Set It and Forget It", description: "Schedule exams to start and end automatically. Set late penalties, time limits per section, and let Evaly handle the rest." },
      { title: "Works With Any Subject", description: "Math, history, science, languages—create assessments for any subject with multiple question types including essay and short answer." },
    ],
    benefits: [
      "Stop spending evenings grading—results are instant",
      "Catch struggling students early with real-time insights",
      "Create a week's worth of quizzes in an hour with AI",
      "Track class progress over the semester automatically",
    ],
  },
  {
    slug: "companies",
    title: "For Companies",
    shortTitle: "Companies",
    description: "HR teams, L&D departments, and enterprises",
    longDescription: "From screening job candidates to ensuring your team stays compliant, Evaly helps you build standardized assessments that scale across your organization. Create once, deploy everywhere, and get the data you need to make better decisions.",
    icon: BuildingsIcon,
    stats: [
      { label: "Faster candidate screening", value: "3x" },
      { label: "Training completion rate", value: "94%" },
      { label: "Time saved per hire", value: "5 hours" },
    ],
    useCases: [
      "Pre-hire technical assessments",
      "New employee onboarding quizzes",
      "Quarterly compliance checks",
      "Skills gap analysis across teams",
    ],
    featureSupport: {
      "live-monitoring": "full",
      "auto-grading": "full",
      "ai-questions": "full",
      "question-bank": "full",
      "multi-language": "full",
      "team-collab": "full",
      "scheduling": "full",
      "anti-cheating": "full",
      "analytics": "full",
      "custom-branding": "full",
      "api-access": "full",
      "certificates": "full",
    },
    features: [
      { title: "Screen Candidates at Scale", description: "Send assessment links to hundreds of applicants. Set time limits, prevent cheating, and automatically rank candidates by score." },
      { title: "Your Brand, Your Experience", description: "Add your company logo, customize colors, and create a professional assessment experience that reflects your brand." },
      { title: "Connect to Your Tools", description: "Integrate with your ATS, HRIS, or LMS via API. Automatically sync results and trigger workflows." },
      { title: "Build Your Question Library", description: "Create role-specific question banks that your whole HR team can use. Standardize assessments across all locations." },
      { title: "Translate for Global Teams", description: "Have offices worldwide? Translate any assessment to 50+ languages with AI-powered translation." },
      { title: "Track Everything", description: "See who completed training, who passed, and who needs follow-up. Export reports for compliance audits." },
    ],
    benefits: [
      "Cut time-to-hire by screening candidates faster",
      "Ensure consistent assessments across all locations",
      "Prove training compliance with detailed audit trails",
      "Scale L&D programs globally with translations",
    ],
  },
  {
    slug: "training-centers",
    title: "For Training Centers",
    shortTitle: "Training Centers",
    description: "Certification bodies, bootcamps, and training providers",
    longDescription: "Running a certification program or bootcamp? Evaly handles the heavy lifting—from scheduling exam windows to generating certificates automatically. Focus on teaching while we handle the testing infrastructure.",
    icon: UsersIcon,
    stats: [
      { label: "Exams proctored remotely", value: "100%" },
      { label: "Certificate delivery", value: "Instant" },
      { label: "Admin time reduction", value: "60%" },
    ],
    useCases: [
      "Professional certification exams",
      "Bootcamp module assessments",
      "Course completion verification",
      "Recertification and renewal tests",
    ],
    featureSupport: {
      "live-monitoring": "full",
      "auto-grading": "full",
      "ai-questions": "full",
      "question-bank": "full",
      "multi-language": "full",
      "team-collab": "full",
      "scheduling": "full",
      "anti-cheating": "full",
      "analytics": "full",
      "custom-branding": "full",
      "api-access": "full",
      "certificates": "full",
    },
    features: [
      { title: "Proctor Exams Remotely", description: "Monitor test-takers in real-time from anywhere. See who's online, their progress, and flag suspicious behavior." },
      { title: "Manage Large Question Banks", description: "Organize thousands of questions by course, topic, and difficulty. Randomize selections so no two exams are identical." },
      { title: "Certificates on Completion", description: "Automatically generate branded certificates when someone passes. Include expiration dates for certifications that need renewal." },
      { title: "Scheduled Exam Windows", description: "Set specific dates and times for certification exams. Control access with passwords and participant limits." },
      { title: "Detailed Audit Trails", description: "Every action is logged—when someone started, finished, and what answers they changed. Perfect for accreditation." },
      { title: "Retake Policies Built In", description: "Configure waiting periods between attempts, maximum retakes, and different passing scores per certification level." },
    ],
    benefits: [
      "Reduce administrative work by 60% with automation",
      "Maintain exam integrity with remote proctoring",
      "Deliver certificates instantly—no manual processing",
      "Track all certifications and renewals in one dashboard",
    ],
  },
  {
    slug: "individuals",
    title: "For Individuals",
    shortTitle: "Individuals",
    description: "Students, self-learners, and professionals",
    longDescription: "Studying for an exam? Learning a new skill? Evaly helps you create personalized practice tests, track your progress, and identify exactly what you need to review. Learn smarter, not harder.",
    icon: BookOpenIcon,
    stats: [
      { label: "Study efficiency boost", value: "+65%" },
      { label: "Time to exam ready", value: "2x faster" },
      { label: "Weak spots identified", value: "Instantly" },
    ],
    useCases: [
      "Exam preparation (SAT, GRE, certifications)",
      "Self-study for new skills",
      "Language learning practice",
      "Interview preparation",
    ],
    featureSupport: {
      "live-monitoring": "none",
      "auto-grading": "full",
      "ai-questions": "full",
      "question-bank": "partial",
      "multi-language": "full",
      "team-collab": "none",
      "scheduling": "partial",
      "anti-cheating": "partial",
      "analytics": "full",
      "custom-branding": "none",
      "api-access": "none",
      "certificates": "none",
    },
    features: [
      { title: "Generate Practice Questions", description: "Tell the AI what you're studying and get instant practice questions. From calculus to constitutional law to coding." },
      { title: "Track What You've Mastered", description: "See your performance over time. Know exactly which topics you've got down and which need more work." },
      { title: "Simulate Real Exams", description: "Set time limits, randomize questions, and practice under test-day conditions. Build confidence before the real thing." },
      { title: "Learn From Your Mistakes", description: "Get instant feedback on every question. Understand why the right answer is right and where you went wrong." },
      { title: "Study in Any Language", description: "Learning a language? Create quizzes in your target language or translate existing content." },
      { title: "Study Anywhere", description: "Works on any device. Practice on your phone during your commute or on your laptop at home." },
    ],
    benefits: [
      "Study smarter with AI-generated practice tests",
      "Know exactly what to review before exam day",
      "Build test-taking confidence with timed practice",
      "Track your improvement over weeks and months",
    ],
  },
];

export const solutionsByUseCase: Solution[] = [
  {
    slug: "recruitment",
    title: "Recruitment",
    shortTitle: "Recruitment",
    description: "Pre-hire assessments and candidate screening",
    longDescription: "Stop wasting time interviewing unqualified candidates. Screen applicants with skills assessments before the first interview. Compare candidates objectively, reduce bias, and hire with confidence.",
    icon: UserPlusIcon,
    stats: [
      { label: "Bad hires prevented", value: "70%" },
      { label: "Time-to-hire reduction", value: "40%" },
      { label: "Candidates screened/day", value: "100+" },
    ],
    useCases: [
      "Technical skills tests for developers",
      "Cognitive ability assessments",
      "Role-specific knowledge checks",
      "Culture fit questionnaires",
    ],
    featureSupport: {
      "live-monitoring": "full",
      "auto-grading": "full",
      "ai-questions": "full",
      "question-bank": "full",
      "multi-language": "full",
      "team-collab": "full",
      "scheduling": "full",
      "anti-cheating": "full",
      "analytics": "full",
      "custom-branding": "full",
      "api-access": "full",
      "certificates": "none",
    },
    features: [
      { title: "Send Assessments to Hundreds", description: "Generate unique test links for each candidate. They take the test on their own time, you get the results automatically ranked." },
      { title: "Prevent Cheating", description: "Randomize questions and answers, set time limits, and detect if candidates switch tabs or copy text." },
      { title: "Compare Candidates Objectively", description: "See side-by-side score breakdowns. Know exactly who performed best in which areas." },
      { title: "Set Automatic Cutoffs", description: "Define passing scores. Candidates who don't meet the bar are filtered out automatically." },
      { title: "Connect to Your ATS", description: "Sync results to Greenhouse, Lever, Workday, or your custom system via API." },
      { title: "Create Role-Specific Tests", description: "Build assessments for any role—from junior developer to senior manager. Reuse question banks across positions." },
    ],
    benefits: [
      "Interview only qualified candidates",
      "Remove unconscious bias with standardized tests",
      "Reduce time spent on screening by 40%",
      "Make data-driven hiring decisions",
    ],
  },
  {
    slug: "certification",
    title: "Certification",
    shortTitle: "Certification",
    description: "Professional certification and credentialing exams",
    longDescription: "Issue professional certifications with confidence. Secure exam delivery, automatic certificate generation, and expiry tracking. Everything you need to run a credentialing program at scale.",
    icon: CertificateIcon,
    stats: [
      { label: "Exam security rate", value: "99.5%" },
      { label: "Certificate delivery", value: "Instant" },
      { label: "Renewal tracking", value: "Automated" },
    ],
    useCases: [
      "Industry certification exams",
      "Professional license renewals",
      "Accreditation assessments",
      "Continuing education credits",
    ],
    featureSupport: {
      "live-monitoring": "full",
      "auto-grading": "full",
      "ai-questions": "partial",
      "question-bank": "full",
      "multi-language": "full",
      "team-collab": "full",
      "scheduling": "full",
      "anti-cheating": "full",
      "analytics": "full",
      "custom-branding": "full",
      "api-access": "full",
      "certificates": "full",
    },
    features: [
      { title: "Secure Exam Delivery", description: "Question randomization, time limits, browser lockdown warnings, and full activity logging for audit compliance." },
      { title: "Large Question Pools", description: "Build banks of thousands of questions. Each test-taker gets a unique random selection." },
      { title: "Automatic Certificates", description: "When someone passes, generate a branded PDF certificate instantly. Include credential IDs, issue dates, and expiry dates." },
      { title: "Expiry Tracking", description: "Set certificate validity periods. Get notified when credentials are expiring. Send automated renewal reminders." },
      { title: "Complete Audit Trail", description: "Log every action—exam start, answer submissions, time spent per question. Export for accreditation reviews." },
      { title: "Retake Management", description: "Configure maximum attempts, waiting periods between retakes, and different fees per attempt." },
    ],
    benefits: [
      "Maintain certification integrity with secure delivery",
      "Eliminate manual certificate processing",
      "Track all credentials and renewals automatically",
      "Meet accreditation requirements with detailed logs",
    ],
  },
  {
    slug: "compliance",
    title: "Compliance",
    shortTitle: "Compliance",
    description: "Mandatory training and regulatory compliance",
    longDescription: "Annual safety training. Security awareness. Harassment prevention. Whatever compliance training your organization requires, Evaly helps you track completion, send reminders, and generate the reports auditors need.",
    icon: ShieldCheckIcon,
    stats: [
      { label: "Training completion", value: "98%" },
      { label: "Audit prep time", value: "-90%" },
      { label: "Compliance incidents", value: "-75%" },
    ],
    useCases: [
      "Annual compliance training verification",
      "Safety certification requirements",
      "Policy acknowledgment tracking",
      "Regulatory requirement testing",
    ],
    featureSupport: {
      "live-monitoring": "partial",
      "auto-grading": "full",
      "ai-questions": "partial",
      "question-bank": "full",
      "multi-language": "full",
      "team-collab": "full",
      "scheduling": "full",
      "anti-cheating": "partial",
      "analytics": "full",
      "custom-branding": "full",
      "api-access": "full",
      "certificates": "full",
    },
    features: [
      { title: "Track Completion by Employee", description: "Dashboard showing who's completed required training, who's in progress, and who hasn't started." },
      { title: "Automated Reminders", description: "Send email notifications to employees with incomplete training. Escalate to managers after deadlines." },
      { title: "Audit-Ready Reports", description: "Generate compliance reports with one click. Show completion rates, scores, and timestamps for any auditor." },
      { title: "Recurring Training Schedules", description: "Set up annual or quarterly training requirements. Employees automatically get assigned when their previous completion expires." },
      { title: "Role-Based Assignments", description: "Different roles need different training. Assign requirements by department, location, or job function." },
      { title: "Digital Attestation", description: "Capture digital signatures acknowledging policy understanding. Store timestamped records for legal compliance." },
    ],
    benefits: [
      "Achieve 98%+ training completion rates",
      "Reduce compliance risk and potential fines",
      "Generate audit reports in minutes, not days",
      "Automate the entire compliance training cycle",
    ],
  },
  {
    slug: "onboarding",
    title: "Onboarding",
    shortTitle: "Onboarding",
    description: "New employee training and verification",
    longDescription: "Get new hires productive faster. Verify they understand company policies, procedures, and their role responsibilities. Identify knowledge gaps early and ensure consistent onboarding across all locations.",
    icon: RocketIcon,
    stats: [
      { label: "Time-to-productivity", value: "-30%" },
      { label: "Onboarding consistency", value: "100%" },
      { label: "First-year retention", value: "+20%" },
    ],
    useCases: [
      "Day-one orientation verification",
      "Company policy knowledge checks",
      "Role-specific training assessments",
      "30/60/90 day milestone evaluations",
    ],
    featureSupport: {
      "live-monitoring": "partial",
      "auto-grading": "full",
      "ai-questions": "full",
      "question-bank": "full",
      "multi-language": "full",
      "team-collab": "full",
      "scheduling": "full",
      "anti-cheating": "none",
      "analytics": "full",
      "custom-branding": "full",
      "api-access": "full",
      "certificates": "partial",
    },
    features: [
      { title: "Onboarding Checklists", description: "Track completion of all required modules. New hires see their progress, managers see the whole team." },
      { title: "Verify Understanding", description: "Don't just check that they watched the video—verify they actually understood it with comprehension quizzes." },
      { title: "Manager Dashboards", description: "Managers see which new hires are on track and which need attention. Get alerts when someone falls behind." },
      { title: "Reusable Content Library", description: "Build onboarding assessments once, use them for every new hire. Update centrally when policies change." },
      { title: "30/60/90 Day Check-ins", description: "Schedule follow-up assessments at key milestones. Catch issues before they become problems." },
      { title: "Collect Feedback", description: "Ask new hires about their onboarding experience. Continuously improve your program with their input." },
    ],
    benefits: [
      "Get new hires productive 30% faster",
      "Ensure consistent onboarding at every location",
      "Catch knowledge gaps before they cause mistakes",
      "Improve retention with better first experiences",
    ],
  },
  {
    slug: "assessments",
    title: "Assessments",
    shortTitle: "Assessments",
    description: "Skills testing and knowledge evaluation",
    longDescription: "Measure what your team knows. Identify skill gaps. Plan training investments. From technical skills to soft skills, get objective data on capabilities across your organization.",
    icon: ChartBarIcon,
    stats: [
      { label: "Skills visibility", value: "100%" },
      { label: "Training ROI improvement", value: "+45%" },
      { label: "Skill gaps identified", value: "Within days" },
    ],
    useCases: [
      "Technical skills verification",
      "Leadership competency evaluation",
      "Team capability mapping",
      "Training needs analysis",
    ],
    featureSupport: {
      "live-monitoring": "full",
      "auto-grading": "full",
      "ai-questions": "full",
      "question-bank": "full",
      "multi-language": "full",
      "team-collab": "full",
      "scheduling": "full",
      "anti-cheating": "full",
      "analytics": "full",
      "custom-branding": "partial",
      "api-access": "full",
      "certificates": "partial",
    },
    features: [
      { title: "Multiple Question Types", description: "Multiple choice, short answer, essay, file upload—choose the format that best measures the skill." },
      { title: "Tag Questions to Skills", description: "Map every question to a competency. Get skill-level breakdowns, not just total scores." },
      { title: "Compare Against Benchmarks", description: "How does your team compare to the company average? To industry standards? See where you stand." },
      { title: "Find Skill Gaps", description: "See exactly where individuals and teams are weak. Prioritize training investments accordingly." },
      { title: "Track Growth Over Time", description: "Run assessments quarterly. Watch skills improve. Prove the ROI of your training programs." },
      { title: "Recommend Next Steps", description: "Based on assessment results, suggest specific training resources or development activities." },
    ],
    benefits: [
      "Make objective decisions about talent and training",
      "Identify high performers and emerging leaders",
      "Invest training budget where it matters most",
      "Prove training ROI with before/after data",
    ],
  },
  {
    slug: "education",
    title: "Education",
    shortTitle: "Education",
    description: "K-12 and higher education assessments",
    longDescription: "From daily formative checks to high-stakes final exams, Evaly supports every stage of the learning journey. Give teachers the tools they need to assess effectively and give students timely feedback to improve.",
    icon: StudentIcon,
    stats: [
      { label: "Teacher time saved", value: "6 hrs/week" },
      { label: "Student feedback time", value: "Instant" },
      { label: "Learning gains", value: "+25%" },
    ],
    useCases: [
      "Daily exit tickets and bell ringers",
      "Unit tests and chapter quizzes",
      "Midterm and final examinations",
      "Standardized test preparation",
    ],
    featureSupport: {
      "live-monitoring": "full",
      "auto-grading": "full",
      "ai-questions": "full",
      "question-bank": "full",
      "multi-language": "full",
      "team-collab": "partial",
      "scheduling": "full",
      "anti-cheating": "full",
      "analytics": "full",
      "custom-branding": "partial",
      "api-access": "partial",
      "certificates": "partial",
    },
    features: [
      { title: "Quick Formative Checks", description: "Create 5-question exit tickets in seconds. Know immediately if students understood today's lesson." },
      { title: "Comprehensive Exams", description: "Build multi-section tests with different question types, time limits, and point values." },
      { title: "Real-Time Class View", description: "See the whole class's progress during a test. Help students who are stuck without waiting for them to ask." },
      { title: "Learning Analytics", description: "Which concepts are students struggling with? Which questions were too easy? Get actionable insights." },
      { title: "Works with Your LMS", description: "Integrate with Google Classroom, Canvas, Blackboard, or Schoology. Sync grades automatically." },
      { title: "Accessible to All", description: "Extended time accommodations, text-to-speech compatibility, and mobile-friendly design for all learners." },
    ],
    benefits: [
      "Spend time teaching, not grading",
      "Give students immediate feedback to improve",
      "Identify learning gaps before summative exams",
      "Support diverse learners with accommodations",
    ],
  },
];

// Combined list of all solutions
export const allSolutions = [...solutionsByUserType, ...solutionsByUseCase];

// Helper to find a solution by slug
export function getSolutionBySlug(slug: string): Solution | undefined {
  return allSolutions.find((s) => s.slug === slug);
}

// Get feature support summary for a solution
export function getFeatureSupportSummary(solution: Solution) {
  const entries = Object.entries(solution.featureSupport);
  const full = entries.filter(([, v]) => v === "full").length;
  const partial = entries.filter(([, v]) => v === "partial").length;
  return { full, partial, total: entries.length };
}
