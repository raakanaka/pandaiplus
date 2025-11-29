import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { MarketingLayout } from "@/components/marketing";

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
};

export const Route = createFileRoute("/terms")({
  component: TermsPage,
  head: () => ({
    meta: [
      {
        title: "Terms of Service - Evaly",
      },
      {
        name: "description",
        content: "Terms of Service for Evaly testing platform.",
      },
    ],
  }),
});

function TermsPage() {
  return (
    <MarketingLayout>
      {/* Hero */}
      <section className="pt-32 md:pt-40 pb-12 bg-background">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            <motion.div
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4"
            >
              Legal
            </motion.div>
            <motion.h1
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="text-3xl md:text-4xl font-medium tracking-tight mb-4"
            >
              Terms of Service
            </motion.h1>
            <motion.p
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="text-sm text-muted-foreground"
            >
              Last updated: {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12 md:py-16 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          <motion.div
            className="prose prose-sm prose-neutral dark:prose-invert max-w-none
              prose-headings:font-medium prose-headings:tracking-tight
              prose-h2:text-base prose-h2:mt-8 prose-h2:mb-3
              prose-h3:text-sm prose-h3:mt-6 prose-h3:mb-2
              prose-p:text-muted-foreground prose-p:leading-relaxed
              prose-li:text-muted-foreground prose-li:leading-relaxed
              prose-strong:text-foreground prose-strong:font-medium"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
          <h2>1. Agreement to Terms</h2>
          <p>
            By accessing or using Evaly ("the Service"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, please do not use the Service.
          </p>

          <h2>2. Description of Service</h2>
          <p>
            Evaly is an online assessment platform that allows users to create, distribute, and analyze tests and quizzes. The Service includes both free and paid features.
          </p>

          <h2>3. User Accounts</h2>
          <h3>3.1 Registration</h3>
          <p>
            To use certain features, you must create an account. You agree to provide accurate, current, and complete information during registration and to update such information to keep it accurate.
          </p>
          <h3>3.2 Account Security</h3>
          <p>
            You are responsible for safeguarding your account credentials and for all activities that occur under your account. You must notify us immediately of any unauthorized access.
          </p>

          <h2>4. Acceptable Use</h2>
          <p>You agree not to:</p>
          <ul>
            <li>Use the Service for any illegal purpose or in violation of any laws</li>
            <li>Upload content that infringes on intellectual property rights</li>
            <li>Distribute malware or harmful code</li>
            <li>Attempt to gain unauthorized access to the Service or other users' accounts</li>
            <li>Interfere with or disrupt the Service</li>
            <li>Use the Service to harass, abuse, or harm others</li>
            <li>Create tests designed to discriminate unlawfully</li>
            <li>Scrape or collect data from the Service without permission</li>
          </ul>

          <h2>5. User Content</h2>
          <h3>5.1 Ownership</h3>
          <p>
            You retain ownership of content you create on the Service, including questions, tests, and other materials. By using the Service, you grant us a license to host, display, and process your content as necessary to provide the Service.
          </p>
          <h3>5.2 Responsibility</h3>
          <p>
            You are solely responsible for your content and ensuring it does not violate any laws or third-party rights.
          </p>

          <h2>6. Intellectual Property</h2>
          <p>
            The Service and its original content (excluding user content), features, and functionality are owned by Evaly and are protected by copyright, trademark, and other intellectual property laws.
          </p>

          <h2>7. Payment Terms</h2>
          <h3>7.1 Pricing</h3>
          <p>
            Some features require a paid subscription. Prices are subject to change with notice. Current pricing is available on our pricing page.
          </p>
          <h3>7.2 Billing</h3>
          <p>
            Subscriptions are billed in advance on a recurring basis (monthly or annually). You authorize us to charge your payment method on file.
          </p>
          <h3>7.3 Refunds</h3>
          <p>
            Refunds are handled on a case-by-case basis. Contact us within 14 days of purchase for refund requests.
          </p>

          <h2>8. Termination</h2>
          <p>
            We may suspend or terminate your account at any time for violations of these Terms. You may cancel your account at any time. Upon termination, your right to use the Service will immediately cease.
          </p>

          <h2>9. Disclaimer of Warranties</h2>
          <p>
            THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED. WE DO NOT WARRANT THAT THE SERVICE WILL BE UNINTERRUPTED, SECURE, OR ERROR-FREE.
          </p>

          <h2>10. Limitation of Liability</h2>
          <p>
            TO THE MAXIMUM EXTENT PERMITTED BY LAW, EVALY SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS OR REVENUES.
          </p>

          <h2>11. Indemnification</h2>
          <p>
            You agree to indemnify and hold harmless Evaly and its officers, directors, employees, and agents from any claims, damages, or expenses arising from your use of the Service or violation of these Terms.
          </p>

          <h2>12. Changes to Terms</h2>
          <p>
            We reserve the right to modify these Terms at any time. We will provide notice of material changes by posting the updated Terms and updating the "Last updated" date. Continued use of the Service constitutes acceptance of the modified Terms.
          </p>

          <h2>13. Governing Law</h2>
          <p>
            These Terms shall be governed by and construed in accordance with the laws of the jurisdiction in which Evaly operates, without regard to conflict of law principles.
          </p>

          <h2>14. Dispute Resolution</h2>
          <p>
            Any disputes arising from these Terms or the Service shall first be attempted to be resolved through informal negotiation. If unresolved, disputes shall be submitted to binding arbitration.
          </p>

          <h2>15. Severability</h2>
          <p>
            If any provision of these Terms is found to be unenforceable, the remaining provisions will continue in full force and effect.
          </p>

          <h2>16. Contact Information</h2>
          <p>
            For questions about these Terms, please contact us at:
          </p>
          <ul>
            <li>Email: legal@evaly.io</li>
            <li>Website: <Link to="/contact" className="text-primary hover:underline">Contact Page</Link></li>
          </ul>
          </motion.div>
        </div>
      </section>
    </MarketingLayout>
  );
}
