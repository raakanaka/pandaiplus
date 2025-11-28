import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { MarketingLayout, Section } from "@/components/marketing";
import { EnvelopeIcon } from "@phosphor-icons/react/dist/csr/Envelope";
import { XLogoIcon } from "@phosphor-icons/react/dist/csr/XLogo";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { toast } from "sonner";

export const Route = createFileRoute("/contact")({
  component: ContactPage,
  head: () => ({
    meta: [
      {
        title: "Contact - Evaly Testing Platform",
      },
      {
        name: "description",
        content:
          "Get in touch with the Evaly team. We'd love to hear from you.",
      },
    ],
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
    value: "@evaborateHQ",
    href: "https://x.com/evaborateHQ",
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.message) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);

    // Simulate form submission
    await new Promise((resolve) => setTimeout(resolve, 1000));

    setIsSubmitting(false);
    setIsSubmitted(true);
    toast.success("Message sent! We'll get back to you soon.");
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
    <MarketingLayout maxWidth="4xl">
      {/* Hero */}
      <Section className="pt-16 pb-8">
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-block border px-3 py-1 text-xs text-muted-foreground mb-6">
            CONTACT
          </div>

          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
            Get in touch
          </h1>

          <p className="text-lg text-muted-foreground">
            Have questions, feedback, or need help? We'd love to hear from you.
          </p>
        </div>
      </Section>

      {/* Contact Methods */}
      <Section className="py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {contactMethods.map((method) => (
            <a
              key={method.title}
              href={method.href}
              target={method.href.startsWith("http") ? "_blank" : undefined}
              rel={method.href.startsWith("http") ? "noopener noreferrer" : undefined}
              className="p-6 border rounded-lg hover:border-primary/50 hover:bg-muted/30 transition-all text-center"
            >
              <method.icon className="h-8 w-8 mx-auto mb-3 text-primary" />
              <h3 className="font-semibold mb-1">{method.title}</h3>
              <p className="text-sm text-muted-foreground mb-2">
                {method.description}
              </p>
              <p className="text-sm text-primary">{method.value}</p>
            </a>
          ))}
        </div>
      </Section>

      {/* Contact Form */}
      <Section bordered className="py-16">
        <div className="max-w-xl mx-auto">
          <h2 className="text-2xl font-bold mb-2 text-center">
            Send us a message
          </h2>
          <p className="text-muted-foreground text-center mb-8">
            Fill out the form below and we'll get back to you as soon as
            possible.
          </p>

          {isSubmitted ? (
            <div className="text-center py-12">
              <CheckCircleIcon className="h-16 w-16 mx-auto mb-4 text-primary" />
              <h3 className="text-xl font-semibold mb-2">Message Sent!</h3>
              <p className="text-muted-foreground mb-6">
                Thanks for reaching out. We'll get back to you within 24-48
                hours.
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setIsSubmitted(false);
                  setFormData({ name: "", email: "", subject: "", message: "" });
                }}
              >
                Send Another Message
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">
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
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">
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
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  name="subject"
                  placeholder="What's this about?"
                  value={formData.subject}
                  onChange={handleChange}
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">
                  Message <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="message"
                  name="message"
                  placeholder="Tell us more..."
                  rows={6}
                  value={formData.message}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  required
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Sending..." : "Send Message"}
              </Button>
            </form>
          )}
        </div>
      </Section>
    </MarketingLayout>
  );
}
