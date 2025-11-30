# TODO

## Features

### Question Types
- **Text Field Question Type Support**: Complete implementation of text-field questions across the platform
  - Add text-field option to "From Scratch" question creation dialog
  - Implement text-field question editor in question details page
  - Add participant-side UI for free-text answer submission
  - Currently only multiple-choice and yes-or-no questions are officially supported in the UI, though text-field already exists in AI generation

### AI & Usage
- **LLM Token Usage Tracking**: Implement per-user token-based usage tracking for AI features
  - Track tokens consumed for question generation, translation, and other AI operations
  - Display usage statistics in user dashboard
  - Set up usage limits and alerts

### Other
- **Export CSV**: Fix CSV export functionality
- **Polar Payment Subscription**: Implement subscription payment integration with Polar
- **Preview Test**: Implement 1:1 same flow for teacher/organizer

## Validation

- **Section Questions**: Enforce that each section must have at least 1 question (currently only validates 1 question per test total, allowing empty sections)
