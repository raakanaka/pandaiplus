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
}

export const solutionsByUserType: Solution[] = [
  {
    slug: "educators",
    title: "For Educators",
    shortTitle: "Educators",
    description: "Teachers, schools, universities",
    longDescription: "Create engaging assessments for your students. From pop quizzes to final exams, monitor progress in real-time and get instant insights on student performance.",
    icon: GraduationCapIcon,
    features: [
      { title: "Live Classroom Monitoring", description: "Watch students take tests in real-time with progress tracking" },
      { title: "AI Question Generation", description: "Generate quiz questions from any topic in seconds" },
      { title: "Instant Auto-Grading", description: "Grades appear the moment students submit" },
      { title: "Question Progress Grid", description: "See correct, wrong, and unanswered at a glance" },
      { title: "Flexible Scheduling", description: "Schedule tests with automatic start/end times" },
      { title: "Export & Reports", description: "Export results to CSV for gradebooks" },
    ],
    benefits: [
      "Save hours on manual grading",
      "Identify struggling students early",
      "Create tests in minutes with AI",
      "Track class progress over time",
    ],
  },
  {
    slug: "companies",
    title: "For Companies",
    shortTitle: "Companies",
    description: "HR, L&D, enterprise teams",
    longDescription: "Streamline employee training and validate skills across your organization. From onboarding to compliance, Evaly helps HR and L&D teams create standardized assessments that scale.",
    icon: BuildingsIcon,
    features: [
      { title: "Secure Assessments", description: "Anti-cheating measures with question randomization and time limits" },
      { title: "Skills Gap Analysis", description: "Visualize team performance with detailed analytics" },
      { title: "Team Collaboration", description: "Multiple team members can create and manage tests" },
      { title: "Multi-language Support", description: "Translate tests to any language with AI" },
      { title: "Custom Branding", description: "Add your logo and brand colors" },
      { title: "API Access", description: "Integrate with your existing tools and workflows" },
    ],
    benefits: [
      "Standardize hiring assessments",
      "Track compliance training completion",
      "Reduce time-to-hire with screening tests",
      "Scale training across locations",
    ],
  },
  {
    slug: "training-centers",
    title: "For Training Centers",
    shortTitle: "Training Centers",
    description: "Certification bodies, bootcamps",
    longDescription: "Deliver professional certification exams and track learner progress. Manage courses, issue certificates, and ensure exam integrity with real-time proctoring.",
    icon: UsersIcon,
    features: [
      { title: "Real-time Exam Monitoring", description: "Proctor certification exams remotely" },
      { title: "Question Bank Management", description: "Build reusable question libraries by course" },
      { title: "Certification Tracking", description: "Track who passed and when certificates expire" },
      { title: "Scheduled Exam Windows", description: "Set specific exam dates and times" },
      { title: "Access Controls", description: "Password protection and participant limits" },
      { title: "Detailed Reports", description: "Generate comprehensive reports for compliance" },
    ],
    benefits: [
      "Reduce administrative overhead",
      "Ensure exam integrity remotely",
      "Generate certificates automatically",
      "Track certification renewals",
    ],
  },
  {
    slug: "individuals",
    title: "For Individuals",
    shortTitle: "Individuals",
    description: "Self-learners, students",
    longDescription: "Create personal quizzes, practice for exams, and track your learning progress over time. Perfect for self-study and exam preparation.",
    icon: BookOpenIcon,
    features: [
      { title: "AI Practice Tests", description: "Generate practice questions on any topic" },
      { title: "Progress Tracking", description: "See your performance improve over time" },
      { title: "Timed Practice", description: "Simulate real exam conditions" },
      { title: "Instant Feedback", description: "Get immediate results and explanations" },
      { title: "Study Any Language", description: "Translate content to your preferred language" },
      { title: "Mobile Friendly", description: "Practice anywhere, anytime" },
    ],
    benefits: [
      "Study smarter with AI-generated quizzes",
      "Track what you've mastered",
      "Prepare for exams effectively",
      "Learn at your own pace",
    ],
  },
];

export const solutionsByUseCase: Solution[] = [
  {
    slug: "recruitment",
    title: "Recruitment",
    shortTitle: "Recruitment",
    description: "Candidate screening & hiring tests",
    longDescription: "Screen candidates efficiently with skills assessments. Create standardized tests for any role, compare candidates objectively, and make data-driven hiring decisions.",
    icon: UserPlusIcon,
    features: [
      { title: "Skills Assessment Tests", description: "Create role-specific technical assessments" },
      { title: "Candidate Comparison", description: "Compare scores and rankings across applicants" },
      { title: "Anti-Cheating Measures", description: "Ensure fair and valid assessments" },
      { title: "Automated Screening", description: "Set pass/fail thresholds automatically" },
      { title: "ATS Integration", description: "Connect with your applicant tracking system" },
      { title: "Branded Experience", description: "Deliver a professional candidate experience" },
    ],
    benefits: [
      "Reduce time-to-hire by 50%",
      "Screen candidates objectively",
      "Eliminate unqualified applicants early",
      "Make data-driven hiring decisions",
    ],
  },
  {
    slug: "certification",
    title: "Certification",
    shortTitle: "Certification",
    description: "Professional certification exams",
    longDescription: "Deliver high-stakes certification exams with confidence. Ensure exam integrity, automate certificate issuance, and track renewal deadlines.",
    icon: CertificateIcon,
    features: [
      { title: "Secure Exam Delivery", description: "Browser lockdown and activity monitoring" },
      { title: "Question Banks", description: "Randomize questions for each test-taker" },
      { title: "Certificate Generation", description: "Auto-generate certificates on passing" },
      { title: "Expiry Tracking", description: "Track and notify for renewals" },
      { title: "Audit Trails", description: "Complete logs for compliance" },
      { title: "Retake Management", description: "Configure retake policies and waiting periods" },
    ],
    benefits: [
      "Maintain certification integrity",
      "Automate certificate issuance",
      "Track all certifications centrally",
      "Reduce administrative burden",
    ],
  },
  {
    slug: "compliance",
    title: "Compliance",
    shortTitle: "Compliance",
    description: "Compliance & safety training",
    longDescription: "Ensure your team completes required compliance and safety training. Track completion, send reminders, and maintain audit-ready records.",
    icon: ShieldCheckIcon,
    features: [
      { title: "Mandatory Training Tracking", description: "Ensure 100% completion rates" },
      { title: "Automatic Reminders", description: "Send notifications for incomplete training" },
      { title: "Completion Reports", description: "Generate audit-ready compliance reports" },
      { title: "Recertification Scheduling", description: "Schedule recurring training" },
      { title: "Role-Based Requirements", description: "Assign training by department or role" },
      { title: "Attestation Records", description: "Capture digital signatures for acknowledgment" },
    ],
    benefits: [
      "Achieve 100% training compliance",
      "Reduce compliance risk",
      "Automate audit reporting",
      "Track all training centrally",
    ],
  },
  {
    slug: "onboarding",
    title: "Onboarding",
    shortTitle: "Onboarding",
    description: "Employee onboarding assessments",
    longDescription: "Accelerate new hire productivity with structured onboarding assessments. Verify understanding, identify knowledge gaps, and ensure consistent training.",
    icon: RocketIcon,
    features: [
      { title: "Onboarding Checklists", description: "Track completion of onboarding modules" },
      { title: "Knowledge Verification", description: "Confirm understanding of key policies" },
      { title: "Progress Dashboards", description: "Monitor new hire progress in real-time" },
      { title: "Manager Notifications", description: "Alert managers when milestones are reached" },
      { title: "Content Library", description: "Build reusable onboarding assessments" },
      { title: "Feedback Collection", description: "Gather new hire feedback on training" },
    ],
    benefits: [
      "Reduce time-to-productivity",
      "Ensure consistent onboarding",
      "Identify training gaps early",
      "Improve new hire retention",
    ],
  },
  {
    slug: "assessments",
    title: "Assessments",
    shortTitle: "Assessments",
    description: "Skills & knowledge testing",
    longDescription: "Measure skills and knowledge across your organization. From technical assessments to soft skills evaluations, get objective data on capabilities.",
    icon: ChartBarIcon,
    features: [
      { title: "Multi-Format Questions", description: "MCQ, essay, coding, and more" },
      { title: "Skill Mapping", description: "Map questions to competencies" },
      { title: "Benchmarking", description: "Compare against industry standards" },
      { title: "Gap Analysis", description: "Identify skill gaps across teams" },
      { title: "Learning Recommendations", description: "Suggest training based on results" },
      { title: "Historical Tracking", description: "Track skill development over time" },
    ],
    benefits: [
      "Make objective talent decisions",
      "Identify high performers",
      "Plan targeted training",
      "Track skill development",
    ],
  },
  {
    slug: "education",
    title: "Education",
    shortTitle: "Education",
    description: "Student exams & quizzes",
    longDescription: "Create engaging assessments for K-12 and higher education. From formative quizzes to summative exams, support every stage of the learning journey.",
    icon: StudentIcon,
    features: [
      { title: "Formative Assessments", description: "Quick checks for understanding" },
      { title: "Summative Exams", description: "End-of-unit and final exams" },
      { title: "Adaptive Testing", description: "Adjust difficulty based on performance" },
      { title: "Learning Analytics", description: "Deep insights into student understanding" },
      { title: "Parent Reports", description: "Share progress with parents" },
      { title: "LMS Integration", description: "Connect with your learning management system" },
    ],
    benefits: [
      "Improve learning outcomes",
      "Save teacher time on grading",
      "Personalize instruction",
      "Engage students with interactive tests",
    ],
  },
];

// Combined list of all solutions
export const allSolutions = [...solutionsByUserType, ...solutionsByUseCase];

// Helper to find a solution by slug
export function getSolutionBySlug(slug: string): Solution | undefined {
  return allSolutions.find((s) => s.slug === slug);
}
