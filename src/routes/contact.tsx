import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { MarketingLayout } from "@/components/marketing";
import { EnvelopeIcon } from "@phosphor-icons/react/dist/csr/Envelope";
import { XLogoIcon } from "@phosphor-icons/react/dist/csr/XLogo";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { toast } from "sonner";
import { useAction } from "convex/react";
import { api } from "@convex/_generated/api";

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

import { getSeoMeta } from "@/lib/seo";

export const Route = createFileRoute("/contact")({
  component: ContactPage,
  head: () => getSeoMeta({
    title: "Contact - Evaly Testing Platform",
    description: "Get in touch with the Evaly team. We'd love to hear from you.",
    path: "/contact",
  }),
});

const contactMethods = [
  {
    icon: EnvelopeIcon,
    title: "Email",
    description: "For general inquiries and support",
    value: "hello@evaly.io",
    href: "mailto:hello@evaly.io",
  },
  {
    icon: XLogoIcon,
    title: "X (Twitter)",
    description: "Follow us for updates",
    value: "@evalyio",
    href: "https://x.com/evalyio",
  },
];

function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const sendContactMessage = useAction(api.contact.sendContactMessage);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.message) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);

    try {
      await sendContactMessage({
        name: formData.name,
        email: formData.email,
        subject: formData.subject || undefined,
        message: formData.message,
      });

      setIsSubmitting(false);
      setIsSubmitted(true);
      toast.success("Message sent! We'll get back to you soon.");
    } catch (error) {
      setIsSubmitting(false);
      console.error("Failed to send message:", error);
      toast.error("Failed to send message. Please try again.");
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  return (
    <MarketingLayout>
      {/* Hero */}
      <section className="pt-24 md:pt-40 pb-8 md:pb-12 bg-background">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          <motion.div
            className="text-center"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            <motion.div
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4"
            >
              Contact
            </motion.div>

            <motion.h1
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="text-2xl sm:text-3xl md:text-4xl font-medium tracking-tight mb-4"
            >
              Get in touch
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              transition={{ duration: 0.4 }}
              className="text-sm text-muted-foreground"
            >
              Have questions, feedback, or need help? We'd love to hear from you.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Contact Methods */}
      <section className="py-8 bg-background">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-3"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            {contactMethods.map((method) => (
              <motion.a
                key={method.title}
                variants={fadeInUp}
                transition={{ duration: 0.4 }}
                href={method.href}
                target={method.href.startsWith("http") ? "_blank" : undefined}
                rel={method.href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="p-5 rounded-2xl border border-border/50 bg-card hover:border-primary/50 transition-colors text-center"
              >
                <method.icon className="h-5 w-5 mx-auto mb-3 text-primary" weight="fill" />
                <h3 className="text-sm font-medium mb-1">{method.title}</h3>
                <p className="text-xs text-muted-foreground mb-2">
                  {method.description}
                </p>
                <p className="text-xs text-primary font-medium">{method.value}</p>
              </motion.a>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Contact Form */}
      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6 max-w-xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
          >
            <div className="text-center mb-8">
              <h2 className="text-lg font-medium mb-2">Send us a message</h2>
              <p className="text-sm text-muted-foreground">
                Fill out the form below and we'll get back to you as soon as possible.
              </p>
            </div>

            {isSubmitted ? (
              <div className="text-center py-12 rounded-2xl border border-border/50 bg-card">
                <CheckCircleIcon className="h-12 w-12 mx-auto mb-4 text-primary" weight="fill" />
                <h3 className="text-base font-medium mb-2">Message Sent!</h3>
                <p className="text-sm text-muted-foreground mb-6">
                  Thanks for reaching out. We'll get back to you within 24-48 hours.
                </p>
                <Button
                  variant="outline"
                  className="rounded-full"
                  onClick={() => {
                    setIsSubmitted(false);
                    setFormData({ name: "", email: "", subject: "", message: "" });
                  }}
                >
                  Send Another Message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-xs">
                      Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="name"
                      name="name"
                      placeholder="Your name"
                      value={formData.name}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      required
                      className="rounded-lg"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-xs">
                      Email <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      required
                      className="rounded-lg"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject" className="text-xs">Subject</Label>
                  <Input
                    id="subject"
                    name="subject"
                    placeholder="What's this about?"
                    value={formData.subject}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className="rounded-lg"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message" className="text-xs">
                    Message <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="message"
                    name="message"
                    placeholder="Tell us more..."
                    rows={5}
                    value={formData.message}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    required
                    className="rounded-lg"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full rounded-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Sending..." : "Send Message"}
                </Button>
              </form>
            )}
          </motion.div>
        </div>
      </section>
    </MarketingLayout>
  );
}
