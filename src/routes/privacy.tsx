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

export const Route = createFileRoute("/privacy")({
  component: PrivacyPage,
  head: () => ({
    meta: [
      {
        title: "Privacy Policy - Evaly",
      },
      {
        name: "description",
        content: "Privacy Policy for Evaly testing platform.",
      },
    ],
  }),
});

function PrivacyPage() {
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
              Privacy Policy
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
          <h2>1. Introduction</h2>
          <p>
            Welcome to Evaly ("we," "our," or "us"). We are committed to protecting your privacy and ensuring the security of your personal information. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our testing platform.
          </p>

          <h2>2. Information We Collect</h2>
          <h3>2.1 Information You Provide</h3>
          <ul>
            <li><strong>Account Information:</strong> When you create an account, we collect your name, email address, and password.</li>
            <li><strong>Profile Information:</strong> You may provide additional information such as your organization name, role, and profile picture.</li>
            <li><strong>Test Content:</strong> Questions, answers, and other content you create or upload to the platform.</li>
            <li><strong>Test Results:</strong> Responses and scores from tests you create or participate in.</li>
          </ul>

          <h3>2.2 Information Collected Automatically</h3>
          <ul>
            <li><strong>Usage Data:</strong> Information about how you interact with our platform, including pages visited and features used.</li>
            <li><strong>Device Information:</strong> Browser type, operating system, and device identifiers.</li>
            <li><strong>Log Data:</strong> IP addresses, access times, and referring URLs.</li>
          </ul>

          <h2>3. How We Use Your Information</h2>
          <p>We use the information we collect to:</p>
          <ul>
            <li>Provide, maintain, and improve our services</li>
            <li>Process and manage your account</li>
            <li>Enable test creation, distribution, and analysis</li>
            <li>Send you important updates and notifications</li>
            <li>Respond to your inquiries and provide customer support</li>
            <li>Analyze usage patterns to improve our platform</li>
            <li>Protect against fraud and abuse</li>
          </ul>

          <h2>4. Data Sharing and Disclosure</h2>
          <p>We do not sell your personal information. We may share your information in the following circumstances:</p>
          <ul>
            <li><strong>With Your Consent:</strong> When you explicitly authorize us to share your information.</li>
            <li><strong>Service Providers:</strong> With trusted third-party providers who assist in operating our platform.</li>
            <li><strong>Legal Requirements:</strong> When required by law or to protect our rights and safety.</li>
            <li><strong>Business Transfers:</strong> In connection with a merger, acquisition, or sale of assets.</li>
          </ul>

          <h2>5. Data Security</h2>
          <p>
            We implement industry-standard security measures to protect your information, including encryption, secure servers, and regular security audits. However, no method of transmission over the Internet is 100% secure.
          </p>

          <h2>6. Data Retention</h2>
          <p>
            We retain your information for as long as your account is active or as needed to provide services. You may request deletion of your account and associated data at any time.
          </p>

          <h2>7. Your Rights</h2>
          <p>Depending on your location, you may have the right to:</p>
          <ul>
            <li>Access your personal information</li>
            <li>Correct inaccurate data</li>
            <li>Delete your account and data</li>
            <li>Export your data</li>
            <li>Opt out of certain data processing</li>
          </ul>

          <h2>8. Cookies and Tracking</h2>
          <p>
            We use cookies and similar technologies to enhance your experience, analyze usage, and provide personalized content. You can control cookie settings through your browser preferences.
          </p>

          <h2>9. Children's Privacy</h2>
          <p>
            Our services are not intended for children under 13. We do not knowingly collect information from children under 13. If you believe we have collected such information, please contact us.
          </p>

          <h2>10. International Data Transfers</h2>
          <p>
            Your information may be transferred to and processed in countries other than your own. We ensure appropriate safeguards are in place for such transfers.
          </p>

          <h2>11. Changes to This Policy</h2>
          <p>
            We may update this Privacy Policy from time to time. We will notify you of any material changes by posting the new policy on this page and updating the "Last updated" date.
          </p>

          <h2>12. Contact Us</h2>
          <p>
            If you have questions about this Privacy Policy or our privacy practices, please contact us at:
          </p>
          <ul>
            <li>Email: privacy@evaly.io</li>
            <li>Website: <Link to="/contact" className="text-primary hover:underline">Contact Page</Link></li>
          </ul>
          </motion.div>
        </div>
      </section>
    </MarketingLayout>
  );
}
