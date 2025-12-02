# Frontend Design System Guidelines

This document provides consistent design patterns for the Evaly frontend. Follow these guidelines to maintain UI/UX consistency across all features.

---

## Design Philosophy

- **Clean & Minimal**: Avoid gradients, blurs, and decorative effects. Use solid colors and subtle borders.
- **Functional First**: Every element should serve a purpose. No unnecessary embellishments.
- **Consistent Spacing**: Use the established spacing scale (4px base unit).
- **Dark Mode Support**: All colors use CSS variables that automatically adapt to theme.

---

## Color System

### Semantic Colors
```
background       - Page/app background
foreground       - Primary text color
card             - Card/container backgrounds
card-foreground  - Text on cards
muted            - Subtle backgrounds
muted-foreground - Secondary/helper text
primary          - Main action color (dark in light mode, light in dark mode)
primary-foreground - Text on primary elements
secondary        - Secondary backgrounds
destructive      - Error/danger states
destructive-foreground - Text on destructive elements
border           - Borders and dividers
```

### Status Colors
```
success          - bg-success text-success-foreground (green)
warning          - bg-warning text-warning-foreground (amber)
destructive      - bg-destructive/10 text-destructive (red)
```

### Usage Rules
- Use `text-foreground` for primary text
- Use `text-muted-foreground` for secondary/helper text
- Use `bg-card` for card backgrounds
- Use `bg-muted` or `bg-muted/50` for subtle backgrounds
- Use `border` class for standard borders
- Use color opacity variants like `bg-primary/10` for subtle tinted backgrounds

---

## Typography

### Font Stack
- **Sans**: Geist (primary font for all UI)
- **Mono**: Geist Mono (code blocks, technical text)

### Text Sizes
```
text-xs   - 12px (badges, captions, timestamps)
text-sm   - 14px (body text, labels, descriptions)
text-base - 16px (default body)
text-lg   - 18px (card titles, section headers)
text-xl   - 20px (page sub-headings)
text-2xl  - 24px (page titles)
text-3xl  - 30px (large numbers, stats)
```

### Font Weights
```
font-normal   - Regular body text
font-medium   - Labels, titles, emphasis
font-semibold - Headings, important values
```

### Text Color Hierarchy
1. `text-foreground` - Primary content
2. `text-muted-foreground` - Secondary/helper text
3. `text-primary` - Actionable/link text
4. Status colors for states (destructive, success, etc.)

---

## Spacing Scale

Use Tailwind's default spacing scale based on 4px units:
```
0.5 = 2px    1 = 4px     1.5 = 6px    2 = 8px
2.5 = 10px   3 = 12px    4 = 16px     5 = 20px
6 = 24px     8 = 32px    10 = 40px    12 = 48px
```

### Common Patterns
- **Card padding**: `p-4` (16px)
- **Card header padding**: `p-4 border-b`
- **Section gaps**: `gap-4` or `gap-6`
- **Page bottom padding**: `pb-12` or `pb-20`
- **Component spacing**: `space-y-4` or `space-y-6`

---

## Border Radius

```
rounded-sm  - Small elements (checkboxes, small badges)
rounded-md  - Inputs, small buttons
rounded-lg  - Cards, dialogs, standard buttons (0.75rem = 12px)
rounded-xl  - Larger cards, icon containers (1rem = 16px)
rounded-2xl - Feature cards, main sections (1.5rem = 24px)
rounded-full - Avatars, circular buttons
```

### Standard Usage
- **Cards/Sections**: `rounded-2xl`
- **Buttons**: `rounded-lg`
- **Inputs**: `rounded-lg`
- **Icon containers**: `rounded-xl`
- **Badges**: `rounded-md`
- **Avatars**: `rounded-full`

---

## Component Patterns

### Card with Header Pattern
Use this for all main content sections:
```tsx
<div className="rounded-2xl border bg-card overflow-hidden">
  {/* Header */}
  <div className="p-4 border-b">
    <div className="flex items-center gap-3">
      <div className="size-9 rounded-xl bg-primary/10 flex items-center justify-center">
        <Icon className="size-4 text-primary" weight="fill" />
      </div>
      <div>
        <h3 className="text-sm font-medium">Section Title</h3>
        <p className="text-xs text-muted-foreground">Description text</p>
      </div>
    </div>
  </div>

  {/* Content */}
  <div className="p-4">
    {/* Content here */}
  </div>

  {/* Optional Footer */}
  <div className="px-4 py-3 border-t bg-muted/30 flex justify-end">
    <Button>Action</Button>
  </div>
</div>
```

### Stats Card Pattern
```tsx
<div className="p-4 rounded-2xl border bg-card">
  <div className="flex items-center gap-3 mb-3">
    <div className="size-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
      <Icon className="size-5 text-emerald-600" weight="fill" />
    </div>
    <span className="text-xs text-muted-foreground font-medium">Label</span>
  </div>
  <div className="text-3xl font-semibold tracking-tight tabular-nums">42</div>
  <p className="text-xs text-muted-foreground mt-1">Helper text</p>
</div>
```

### Compact Stats (for monitoring/results)
```tsx
<div className="p-3 rounded-xl border bg-card">
  <div className="flex items-center gap-2 mb-2">
    <div className="size-6 rounded-lg bg-primary/10 flex items-center justify-center">
      <Icon className="size-3 text-primary" weight="fill" />
    </div>
    <span className="text-[10px] text-muted-foreground">Label</span>
  </div>
  <div className="text-lg font-semibold text-left">35</div>
</div>
```

### Empty State Pattern
```tsx
<Empty className="border-0 py-8">
  <EmptyHeader>
    <EmptyMedia variant="icon">
      <Icon />
    </EmptyMedia>
    <EmptyTitle className="text-sm">No items found</EmptyTitle>
    <EmptyDescription className="text-xs">
      Description of what would appear here
    </EmptyDescription>
  </EmptyHeader>
</Empty>
```

### List Item Pattern
```tsx
<button className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors text-left group">
  <div className="size-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
    <Icon className="size-4 text-amber-600" weight="fill" />
  </div>
  <div className="flex-1 min-w-0">
    <p className="text-sm font-medium truncate">Title</p>
    <p className="text-xs text-muted-foreground">Subtitle</p>
  </div>
  <ArrowRightIcon className="size-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
</button>
```

---

## Button Variants

### Primary Actions
```tsx
<Button>Primary Action</Button>              // Default - dark bg
<Button variant="destructive">Delete</Button> // Red tinted bg
```

### Secondary Actions
```tsx
<Button variant="secondary">Secondary</Button>     // Light tinted bg
<Button variant="outline">Outline</Button>         // Border only
<Button variant="ghost">Ghost</Button>             // No bg, hover effect
```

### Sizes
```tsx
<Button size="xxs">Tiny</Button>      // h-6
<Button size="xs">Extra Small</Button> // h-7
<Button size="sm">Small</Button>       // h-8
<Button>Default</Button>               // h-9
<Button size="lg">Large</Button>       // h-10
<Button size="icon">              // Square icon button
  <Icon />
</Button>
```

### Quick Action Button Pattern
```tsx
<Button
  variant="outline"
  className="w-full justify-start gap-3 h-11 rounded-xl"
>
  <div className="size-7 rounded-lg bg-primary/10 flex items-center justify-center">
    <PlusIcon className="size-4 text-primary" weight="bold" />
  </div>
  <span className="text-sm">Create New Item</span>
</Button>
```

---

## Form Patterns

### Form Field
```tsx
<div className="space-y-2">
  <Label htmlFor="fieldId">Field Label</Label>
  <Input id="fieldId" placeholder="Enter value" />
  <p className="text-xs text-muted-foreground">Helper text</p>
</div>
```

### Form with Validation Error
```tsx
<div className="space-y-1">
  <Input aria-invalid={hasError} />
  {error && (
    <p className="text-xs text-destructive">{error.message}</p>
  )}
</div>
```

### Form Card with Save Button
```tsx
<form onSubmit={handleSubmit}>
  <div className="rounded-2xl border bg-card overflow-hidden">
    <div className="p-4 border-b">
      {/* Header */}
    </div>
    <div className="p-4 space-y-4">
      {/* Form fields */}
    </div>
    <div className="px-4 py-3 border-t bg-muted/30 flex justify-end">
      <Button
        disabled={!isDirty}
        variant={isDirty ? "default" : "secondary"}
      >
        Save Changes
      </Button>
    </div>
  </div>
</form>
```

---

## Page Layout Patterns

### Standard Page
```tsx
<div className="space-y-6 pb-12">
  {/* Page Header */}
  <div>
    <h1 className="text-2xl font-medium tracking-tight">Page Title</h1>
    <p className="text-sm text-muted-foreground mt-1">
      Page description
    </p>
  </div>

  {/* Content Sections */}
  <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
    {/* Stats or cards */}
  </div>

  <div className="rounded-2xl border bg-card">
    {/* Main content */}
  </div>
</div>
```

### Two Column Layout
```tsx
<div className="grid gap-4 grid-cols-1 lg:grid-cols-[1fr_300px]">
  {/* Main content */}
  <div className="rounded-2xl border bg-card">...</div>

  {/* Sidebar */}
  <div className="rounded-2xl border bg-card">...</div>
</div>
```

---

## Icons

### Library
Use Phosphor Icons with the following import pattern:
```tsx
import { IconName } from "@phosphor-icons/react/dist/csr/IconName";
```

### Icon Sizes
- **In buttons/badges**: `size-3` to `size-4`
- **In icon containers**: `size-4` to `size-5`
- **Standalone**: `size-5` to `size-8`

### Icon Weights
```tsx
<Icon weight="fill" />      // Filled style (preferred for colored icons)
<Icon weight="bold" />      // Bold outline
<Icon />                    // Regular outline (default)
```

### Icon Container Pattern
```tsx
// Small (badges, inline)
<div className="size-6 rounded-lg bg-primary/10 flex items-center justify-center">
  <Icon className="size-3 text-primary" weight="fill" />
</div>

// Medium (card headers, list items)
<div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center">
  <Icon className="size-4 text-primary" weight="fill" />
</div>

// Large (section headers)
<div className="size-9 rounded-xl bg-primary/10 flex items-center justify-center">
  <Icon className="size-4 text-primary" weight="fill" />
</div>

// Extra large (stats cards)
<div className="size-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
  <Icon className="size-5 text-emerald-600" weight="fill" />
</div>
```

---

## Loading States

### Skeleton Pattern
```tsx
// Single skeleton
<Skeleton className="h-9 w-12" />

// Multiple skeletons (list)
<div className="space-y-3">
  {[1, 2, 3].map((i) => (
    <Skeleton key={i} className="h-12 w-full rounded-xl" />
  ))}
</div>

// Skeleton with avatar and text
<div className="flex items-center gap-3">
  <Skeleton className="size-8 rounded-full" />
  <div className="flex-1 space-y-1.5">
    <Skeleton className="h-4 w-3/4" />
    <Skeleton className="h-3 w-1/2" />
  </div>
</div>
```

### Loading Button
```tsx
<Button loading loadingText="Saving...">
  Save Changes
</Button>
```

---

## Responsive Design

### Breakpoints
```
sm: 640px   - Mobile landscape, small tablets
md: 768px   - Tablets
lg: 1024px  - Small desktops
xl: 1280px  - Standard desktops
```

### Common Patterns
```tsx
// Hide on mobile
<div className="hidden sm:block">...</div>

// Show only on mobile
<div className="sm:hidden">...</div>

// Responsive grid
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

// Responsive text
<span className="hidden sm:inline">Full text</span>
<span className="sm:hidden">Short</span>

// Full width on mobile, fixed on desktop
<div className="w-full sm:w-auto sm:max-w-lg">
```

---

## Animation Guidelines

### Use motion/react for Enter/Exit Animations
```tsx
import { AnimatePresence, motion } from "motion/react";

<AnimatePresence>
  {isVisible && (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.15 }}
    >
      Content
    </motion.div>
  )}
</AnimatePresence>
```

### Transition Utilities
```tsx
// Standard transitions
transition-colors
transition-opacity
transition-all

// Duration
duration-100  // Fast (hover states)
duration-150  // Standard animations
duration-200  // Dialogs, modals

// Example hover state
className="hover:bg-muted/50 transition-colors"
```

---

## Accessibility

### Required Patterns
- Always use `Label` with form inputs
- Use semantic HTML (`button`, `nav`, `main`, etc.)
- Provide `aria-label` for icon-only buttons
- Use `aria-invalid` for error states
- Include `sr-only` text for screen readers when needed

### Focus States
All interactive elements should have visible focus states (handled by default in UI components).

---

## Things to AVOID

1. **NO gradients** - Use solid colors only
2. **NO blurs/glassmorphism** - Keep backgrounds solid
3. **NO decorative shadows** - Use subtle `border` instead
4. **NO custom fonts** - Stick to Geist
5. **NO emojis** - Unless explicitly in user-generated content
6. **NO fancy animations** - Keep transitions subtle and functional
7. **NO hardcoded colors** - Always use CSS variables via Tailwind classes
8. **NO text-center for data values** - Align numbers and values to the left
9. **NO inline styles** - Use Tailwind classes
10. **NO divs for buttons** - Use proper `<button>` elements

---

## Quick Reference

### Common Class Combinations
```tsx
// Card section
"rounded-2xl border bg-card overflow-hidden"

// Card header
"p-4 border-b"

// Card content
"p-4 space-y-4"

// Card footer
"px-4 py-3 border-t bg-muted/30 flex justify-end"

// Icon container (medium)
"size-9 rounded-xl bg-primary/10 flex items-center justify-center"

// Muted text
"text-xs text-muted-foreground"

// Page title
"text-2xl font-medium tracking-tight"

// Section title
"text-sm font-medium"

// Large number/stat
"text-3xl font-semibold tracking-tight tabular-nums"

// Clickable row
"flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors cursor-pointer"

// Truncated text
"min-w-0 truncate"
```
