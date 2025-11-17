# Design Guidelines: AutoRAY - AI-Powered Vehicle Maintenance Platform

## Design Approach
**System:** Material Design patterns with cyberpunk/sci-fi aesthetic overlay
**Rationale:** Data-intensive utility requiring clear hierarchy and robust forms, enhanced with futuristic visual treatment that reflects AI capabilities and cutting-edge technology.

**Visual References:** Cyberpunk interfaces (Blade Runner UI aesthetics), Tesla digital dashboards, Linear's data clarity with neon overlays, sci-fi HUD designs

## Color System

**Foundation:**
- Background Base: #0a0a0f (deep black)
- Surface Dark: #121218 (dark gray panels)
- Surface Medium: #1a1a24 (elevated cards)

**Neon Accents:**
- Primary Electric: #00d4ff (cyan) - Interactive elements, CTAs, links
- Secondary Neon: #0066ff (electric blue) - Hover states, active selections
- AI Highlight: #b366ff (purple/magenta) - EVO assistant, AI features, predictions

**Semantic Colors:**
- Alert: #ff0066 (neon pink) - Overdue maintenance
- Warning: #ffaa00 (amber) - Due soon
- Success: #00ff88 (neon green) - Up to date
- Info: #00d4ff (cyan) - General information

**Effects:**
- Glow Primary: 0 0 20px rgba(0, 212, 255, 0.5)
- Glow AI: 0 0 20px rgba(179, 102, 255, 0.5)
- Shadow Elevated: 0 8px 32px rgba(0, 0, 0, 0.6)

## Typography System

**Fonts:** Inter (UI), Roboto Mono (data/numbers)

**Hierarchy:**
- H1 (Page Titles): Inter Semi-Bold, 32px, letter-spacing: -0.02em
- H2 (Section Headers): Inter Semi-Bold, 24px, cyan glow on hover
- H3 (Card Titles): Inter Medium, 18px
- Body Primary: Inter Regular, 15px, #e0e0e8
- Body Secondary: Inter Regular, 14px, #8a8a9a
- Data Display: Roboto Mono Medium, 16px, cyan (#00d4ff)
- Metadata: Roboto Mono Regular, 13px, #6a6a7a

## Layout System

**Spacing:** Tailwind units 2, 4, 6, 8, 12, 16, 20
- Card padding: p-6
- Section spacing: py-12, gap-8
- Tight spacing: gap-4
- Generous spacing: gap-12

**Grid:**
- Dashboard: 12-column responsive
- Vehicle cards: 1 col (mobile), 2 cols (tablet), 3 cols (1200px+)
- Analytics: 2-column split (charts + insights)

## Component Specifications

### Navigation
**Header:** Fixed top, h-16, background #121218 with bottom border glow (1px cyan), contains: logo with neon accent, vehicle selector dropdown, EVO AI assistant button (purple glow), user profile
**Desktop Sidebar:** w-64, background #0a0a0f, sections with neon cyan line separators, active state: full-width cyan glow border-l-2
**Mobile:** Bottom nav bar, h-16, 4 icons with labels, active state glows cyan

### Dashboard Components
**Stats Grid:** 4 cards in grid, each card with gradient overlay (top: transparent, bottom: rgba(0,212,255,0.05)), displays metric in large Roboto Mono, cyan, with trend indicator
**AI Insights Panel:** Purple-tinted card with EVO avatar, predicted maintenance alerts, gradient background (purple to transparent)
**Maintenance Timeline:** Vertical timeline with neon connecting lines, status dots glow based on urgency

### Vehicle Management
**Vehicle Cards:** Elevated cards (#1a1a24), hover: cyan glow outline, vehicle type badge (GAS: blue glow, ELECTRIC: green glow), mileage in large Roboto Mono with cyan accent, quick action icons with individual glow on hover
**Add Vehicle Modal:** Centered modal, max-w-2xl, dark surface with cyan header glow, multi-step with progress bar (cyan gradient fill), floating labels with cyan active state

### Parts Organization
**Category Sections:** Accordion with neon cyan chevrons, expanded section shows subtle cyan top border glow, nested part lists with checkboxes (cyan when checked)
**Part Detail Panel:** Right slide-out, w-96, purple gradient header for AI-suggested parts, service history with timeline visualization

### Forms & Inputs
**Text Inputs:** Full-width, border-b-2 with cyan on focus, floating labels, background: rgba(26,26,36,0.6), glow effect on focus
**Dropdowns:** Custom styled with cyan accent, search highlight in cyan
**Date/Number:** Roboto Mono displays, cyan increment buttons with glow
**Buttons Primary:** Cyan background with glow, text white, px-6 py-3, rounded-lg
**Buttons Secondary:** Transparent with cyan border glow, hover: fill cyan

### Data Display
**Tables:** Dark surface, cyan header text, alternating row tints, sortable columns with cyan active indicator, hover row: subtle cyan glow
**Charts/Analytics:** Gradient fills (cyan to purple), glowing data points, neon grid lines, dark background with subtle texture
**Status Badges:** Pill shaped, corresponding neon color with matching glow

### AI Features (EVO Assistant)
**Chat Interface:** Fixed bottom-right toggle (purple glow), slide-up panel with purple gradient header, messages in dark bubbles, AI responses with purple left border accent
**Predictions Widget:** Purple-tinted card with confidence percentage in Roboto Mono, animated pulse on new predictions
**Smart Suggestions:** Inline purple badges with AI icon, hover shows detailed reasoning

### Overlays
**Modals:** Centered, dark surface with cyan accent line at top, backdrop: rgba(10,10,15,0.9)
**Toast Notifications:** Top-right, dark surface, left border matches notification type color with glow, auto-dismiss 4s
**Loading States:** Cyan animated spinner with glow effect, skeleton loaders with pulsing cyan shimmer

## Visual Effects

**Glows:** Applied to interactive elements on hover/active, icons, status indicators, borders (not backgrounds)
**Gradients:** Subtle overlays on cards (top-down, left-right), data visualizations, button backgrounds
**Borders:** Minimal usage - prefer 1px glowing lines or shadow-based separation
**Depth:** Achieved through shadows and subtle glow variations, not heavy borders

## Animations
**Interactions:** 200ms ease transitions on glows, 300ms for panel slides, instant hover color changes
**Data Updates:** Pulsing glow effect (1.5s) on newly updated values
**Page Transitions:** None - instant navigation maintains app-like feel

## Images
**No Hero Image:** Utility application focused on data and functionality
**Vehicle Placeholders:** Silhouette icons with neon outline treatment in vehicle selector
**EVO Avatar:** Geometric AI assistant icon with animated purple glow
**Empty States:** Minimalist tech illustrations with cyan line art on dark background