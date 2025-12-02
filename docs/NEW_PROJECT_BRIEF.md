# New Project: Quiz Platform for Course Creators

---

## The Problem

Course creators need to assess their students, but current options suck:

| Current Solution | Why It Fails |
|------------------|--------------|
| **Built-in LMS quizzes** (Teachable, Kajabi) | Ugly, limited features, no certificates, no customization |
| **Google Forms** | Looks cheap/unprofessional, no grading, no certificates, doesn't match their brand |
| **Typeform** | Expensive ($29+/mo), per-response pricing, not designed for assessments |
| **Build it themselves** | Time-consuming, need technical skills, takes focus away from content |

**The gap:** No dedicated tool exists for course creators to create professional, branded assessments with certificates.

---

## The Value We Deliver

1. **Look professional** — Quizzes that match the quality of their course, not generic Google Forms
2. **Certificates sell courses** — "Get certified" increases perceived value and course sales
3. **Save hours** — Auto-grading, instant results, zero manual work
4. **Prove outcomes** — "95% pass rate" becomes marketing material
5. **Works everywhere** — Embed in any platform, no switching tools

**In one sentence:** We help course creators turn their courses into certification programs.

---

## What We're Building

A simple, embeddable quiz and assessment tool designed specifically for course creators and online educators.

**One-liner:** "Professional quizzes and certificates for your online course"

---

## Target Audience

- Teachable / Kajabi / Thinkific users
- Udemy / Skillshare instructors
- Bootcamp operators
- Coaches selling online programs
- Cohort-based course creators

---

## Core Features (MVP)

| Feature | Priority |
|---------|----------|
| Create quizzes (multiple choice, true/false, short answer) | P0 |
| Auto-grading | P0 |
| Embed widget (iframe) | P0 |
| Certificate generation (PDF) | P0 |
| Custom branding (logo, colors) | P1 |
| API access | P1 |
| Webhooks (on completion/pass) | P1 |
| Progress tracking dashboard | P1 |

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | TanStack Start (React) |
| Backend | ElysiaJS (Bun) |
| Database | PostgreSQL |
| Deployment | Cloudflare Workers (separate projects) |
| Structure | Monorepo |

---

## Pricing Model

**Flat pricing with feature tiers:**

| Plan | Price | Includes |
|------|-------|----------|
| Free | $0 | 3 quizzes, basic features |
| Pro | $19/mo | Unlimited quizzes, certificates, embed |
| Business | $49/mo | API, custom branding, webhooks, priority support |

---

## What Makes This Different

1. **Not Google Forms** - Professional look that matches their brand
2. **Certificates included** - Auto-generated, customizable
3. **Built for embedding** - Works with any course platform
4. **API-first** - Integrations with their existing tools
5. **Simple pricing** - No per-response anxiety

---

## What We're NOT Building

- Real-time monitoring / proctoring
- Complex test scheduling
- HR recruitment features
- LMS / course builder
- Video hosting

---

## Name

TBD - Options being considered:
- Certly
- Gradekit
- Passmark
- Quizly
- (your choice)

---

## Next Steps

1. Pick a name & secure domain
2. Set up monorepo (ElysiaJS + TanStack Start)
3. Build quiz creator (reuse UI components from Evaly)
4. Build embed widget
5. Build certificate generator
6. Launch on Product Hunt / AppSumo

---

*This is a separate project from Evaly. Evaly continues as-is for users who need real-time monitoring.*
