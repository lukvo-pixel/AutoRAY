# Design Guidelines: Car Maintenance Tracking Application

## Design Approach
**System Selected:** Material Design with automotive industry refinements
**Rationale:** Data-intensive application requiring clear hierarchy, robust form patterns, and efficient information display. Material Design provides excellent patterns for complex data management while maintaining accessibility.

**Reference Inspiration:** Linear (clean data organization), Notion (flexible categorization), modern automotive dashboards (Tesla interface clarity)

## Typography System

**Font Family:** Inter (primary), Roboto Mono (data/numbers)
- Headings: Inter Semi-Bold (24px vehicle names, 20px section headers, 16px card titles)
- Body: Inter Regular (15px primary text, 14px secondary, 13px metadata)
- Data Display: Roboto Mono Medium (16px mileage, 14px part codes, 13px dates)
- Buttons: Inter Medium (15px primary, 14px secondary)

## Layout System

**Spacing Units:** Tailwind units of 2, 4, 6, 8, 12, 16 for consistent rhythm
- Component padding: p-6 (cards), p-8 (sections)
- Component gaps: gap-4 (tight lists), gap-6 (standard), gap-8 (section separation)
- Page margins: px-6 (mobile), px-12 (desktop)
- Vertical rhythm: space-y-6 (standard), space-y-8 (major sections)

**Grid System:**
- Dashboard: 12-column responsive grid
- Vehicle cards: 1 column (mobile), 2 columns (tablet), 3 columns (desktop+)
- Part categories: Expandable accordion with nested lists
- Maintenance logs: Full-width table on desktop, stacked cards on mobile

## Component Library

### Navigation
- **Top Bar:** Fixed header with app logo, active vehicle selector (dropdown), user profile, height h-16
- **Side Navigation (Desktop):** Fixed left sidebar (w-64) with collapsible sections: Dashboard, My Vehicles, Add Maintenance, Service History, Settings
- **Mobile Navigation:** Bottom navigation bar with 4 core actions, h-16

### Dashboard Components
- **Quick Stats Cards:** Grid of 4 cards showing: Next Service Due, Total Vehicles, Services This Month, Mileage Updated
- **Upcoming Maintenance Widget:** List view with part name, vehicle, due date/mileage, priority indicator
- **Recent Activity Feed:** Timeline-style list with icons, max 5 recent entries with "View All" link

### Vehicle Management
- **Vehicle Profile Card:** Prominent card with make/model/year, type badge (Gas/Electric), current mileage display, quick action buttons
- **Add Vehicle Form:** Modal with organized sections: Basic Info, Vehicle Type, Initial Mileage
- **Vehicle Selector:** Dropdown in header with vehicle thumbnails, make/model text, current selection highlighted

### Parts Organization
- **Category Accordion:** Collapsible sections for all 15+ categories (Exterior, Interior, Engine, etc.)
- **Part List Items:** Checkbox + part name + last serviced date + status indicator
- **Part Detail View:** Slide-out panel showing service history for selected part

### Maintenance Logging
- **Add Maintenance Form:** Step-based layout:
  1. Select Vehicle
  2. Select Category → Select Part(s)
  3. Service Details (date, mileage, type, cost, notes)
  4. Review & Submit
- **Service Type Tags:** Pill-shaped badges (Inspection, Replacement, Repair, Cleaning, Adjustment)

### Data Display
- **Maintenance History Table:** Sortable columns (Date, Vehicle, Part, Service Type, Mileage, Cost), filterable by vehicle/category/date range
- **Mobile Card View:** Stacked cards with key info, expandable for full details
- **Empty States:** Illustrated placeholders with clear CTAs for no vehicles/no maintenance records

### Forms
- **Input Fields:** 
  - Full-width with floating labels
  - Helper text below inputs (13px)
  - Error states with inline validation
  - Date pickers for service dates
  - Number inputs with increment controls for mileage
- **Dropdowns:** Searchable for long lists (parts catalog), standard for short lists
- **Text Areas:** Auto-expanding for notes, max-height with scroll

### Buttons
- **Primary:** Solid fill, medium weight text, px-6 py-3, rounded-lg
- **Secondary:** Outline style, px-6 py-3, rounded-lg
- **Icon Buttons:** Square (40x40), rounded-lg, for actions in tight spaces
- **Floating Action Button:** Fixed bottom-right on mobile for "Add Maintenance", 56x56 circle

### Status & Indicators
- **Priority Badges:** Pill shapes - High (urgent), Medium (soon), Low (routine)
- **Service Status:** Dot indicators - Overdue (alert), Due Soon (warning), Up to Date (success)
- **Vehicle Type Badge:** "GAS" or "ELECTRIC" pill badge on vehicle cards
- **Progress Indicators:** Linear progress for multi-step forms

### Overlays
- **Modals:** Centered, max-w-2xl, rounded-xl, for forms and confirmations
- **Slide-out Panels:** Right-side panel (w-96) for part details and quick actions
- **Toast Notifications:** Top-right corner, auto-dismiss after 4s, stacked if multiple

## Animations
**Minimal, purposeful motion only:**
- Accordion expand/collapse: 200ms ease
- Modal/panel entry: 300ms slide + fade
- Hover states: Instant (no transition)
- Page transitions: None (instant navigation)

## Images
**Vehicle Thumbnails:** Generic car silhouettes (gas vs electric variants) as placeholders in vehicle selector and cards. Optional: User-uploaded vehicle photos in profile.

**No hero images** - This is a utility application focused on data entry and tracking, not a marketing experience.