import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { MarketingLayout, Section, SectionHeader } from "@/components/marketing";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { StarIcon } from "@phosphor-icons/react/dist/csr/Star";
import { QuotesIcon } from "@phosphor-icons/react/dist/csr/Quotes";

export const Route = createFileRoute("/customers")({
  component: CustomersPage,
  head: () => ({
    meta: [
      {
        title: "Customers - Evaly Testing Platform",
      },
      {
        name: "description",
        content:
          "See how educators, businesses, and organizations use Evaly for their assessment needs.",
      },
    ],
  }),
});

// Placeholder testimonials
const testimonials = [
  {
    quote:
      "Evaly transformed how we assess our students. The AI question generation saves us hours of work every week. We can now focus more on teaching and less on test creation.",
    author: "Sarah Johnson",
    role: "High School Teacher",
    company: "Lincoln High School",
    image: null,
  },
  {
    quote:
      "We use Evaly for all our technical interviews. The real-time analytics help us make better hiring decisions, and the anti-cheating features give us confidence in our assessments.",
    author: "Michael Chen",
    role: "Head of Recruitment",
    company: "TechCorp Inc.",
    image: null,
  },
  {
    quote:
      "The real-time monitoring feature is a game-changer for our certification exams. We can track hundreds of participants simultaneously without any issues.",
    author: "Emily Rodriguez",
    role: "Training Director",
    company: "Professional Academy",
    image: null,
  },
  {
    quote:
      "As a university professor, I needed a platform that could handle large-scale exams with academic integrity. Evaly delivers on all fronts.",
    author: "Dr. James Wilson",
    role: "Professor of Computer Science",
    company: "State University",
    image: null,
  },
  {
    quote:
      "The multi-language support has been invaluable for our international training programs. We can now reach learners in their native language.",
    author: "Ana Martinez",
    role: "Global Training Manager",
    company: "GlobalTech Solutions",
    image: null,
  },
  {
    quote:
      "Open source and feature-rich - exactly what we were looking for. The ability to self-host gives us complete control over our data.",
    author: "David Kim",
    role: "CTO",
    company: "StartupXYZ",
    image: null,
  },
];

// Placeholder case studies
const caseStudies = [
  {
    title: "How Lincoln High Improved Test Creation Efficiency by 70%",
    category: "Education",
    description:
      "Learn how a high school reduced test preparation time from hours to minutes using AI-powered question generation.",
    metrics: [
      { label: "Time Saved", value: "70%" },
      { label: "Tests Created", value: "500+" },
      { label: "Students Assessed", value: "2,000+" },
    ],
  },
  {
    title: "TechCorp's Journey to Better Technical Assessments",
    category: "Recruitment",
    description:
      "Discover how a tech company streamlined their hiring process and improved candidate quality with skills assessments.",
    metrics: [
      { label: "Hiring Time", value: "-40%" },
      { label: "Candidates Tested", value: "5,000+" },
      { label: "Better Hires", value: "35%" },
    ],
  },
  {
    title: "Professional Academy's Certification Program Success",
    category: "Training",
    description:
      "See how a training center scaled their certification exams to serve thousands of professionals globally.",
    metrics: [
      { label: "Certifications", value: "10,000+" },
      { label: "Pass Rate", value: "85%" },
      { label: "Countries", value: "25+" },
    ],
  },
];

// Placeholder logos
const trustedBy = [
  "Lincoln High School",
  "TechCorp Inc.",
  "Professional Academy",
  "State University",
  "GlobalTech Solutions",
  "StartupXYZ",
];

function CustomersPage() {
  return (
    <MarketingLayout>
      {/* Hero */}
      <Section className="pt-16 pb-8">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-block border px-3 py-1 text-xs text-muted-foreground mb-6">
            CUSTOMERS
          </div>

          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-6">
            Trusted by educators and
            <br />
            <span className="text-primary">businesses worldwide</span>
          </h1>

          <p className="text-lg text-muted-foreground mb-8">
            See how organizations use Evaly to create better assessments and
            make data-driven decisions.
          </p>
        </div>
      </Section>

      {/* Trusted By Logos */}
      <Section className="py-8 border-y border-border">
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-8">
            Trusted by leading organizations
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12 opacity-60">
            {trustedBy.map((company) => (
              <div
                key={company}
                className="text-sm font-semibold text-muted-foreground"
              >
                {company}
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* Testimonials */}
      <Section>
        <SectionHeader
          title="What our customers say"
          description="Real feedback from educators and teams using Evaly"
          align="center"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="p-6 border rounded-lg bg-background">
              <QuotesIcon className="h-8 w-8 text-primary/30 mb-4" />
              <p className="text-sm mb-6 leading-relaxed">{testimonial.quote}</p>
              <div className="flex items-center gap-1 mb-3">
                {[...Array(5)].map((_, i) => (
                  <StarIcon
                    key={i}
                    className="h-4 w-4 text-yellow-500"
                    weight="fill"
                  />
                ))}
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-sm font-semibold">
                  {testimonial.author
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </div>
                <div>
                  <p className="font-semibold text-sm">{testimonial.author}</p>
                  <p className="text-xs text-muted-foreground">
                    {testimonial.role}, {testimonial.company}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Case Studies */}
      <Section bordered variant="muted">
        <SectionHeader
          title="Customer Stories"
          description="Dive deeper into how organizations achieve results with Evaly"
          align="center"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {caseStudies.map((study) => (
            <div
              key={study.title}
              className="p-6 bg-background border rounded-lg"
            >
              <div className="inline-block px-2 py-1 text-xs font-medium text-primary bg-primary/10 rounded mb-4">
                {study.category}
              </div>
              <h3 className="font-semibold text-lg mb-3">{study.title}</h3>
              <p className="text-sm text-muted-foreground mb-6">
                {study.description}
              </p>
              <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                {study.metrics.map((metric) => (
                  <div key={metric.label} className="text-center">
                    <div className="text-lg font-bold text-primary">
                      {metric.value}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {metric.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* CTA */}
      <Section bordered>
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">
            Join thousands of happy customers
          </h2>
          <p className="text-muted-foreground mb-8">
            Start creating better assessments today. Free to get started, no
            credit card required.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/app">
              <Button size="lg">
                Start for Free
                <ArrowRightIcon className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link to="/contact">
              <Button variant="outline" size="lg">
                Contact Sales
              </Button>
            </Link>
          </div>
        </div>
      </Section>
    </MarketingLayout>
  );
}
