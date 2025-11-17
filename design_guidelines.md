# Design Guidelines: AutoRAY - Apple Glassmorphism Design

## Design Approach
**System:** Apple glassmorphism with frosted glass effects, depth through translucency, and subtle vibrancy
**Rationale:** Modern, premium feel inspired by macOS Big Sur/iOS design language. Glassmorphism creates visual depth and elegance while maintaining excellent readability and a futuristic automotive tech aesthetic.

**Visual References:** macOS Big Sur UI, iOS 15+ widgets, Apple Music interface, modern automotive HUD displays

## Color System

**Foundation:**
- Background Base: #000000 (pure black)
- Background Elevated: rgba(18, 18, 24, 0.7) (dark glass)
- Surface Glass: rgba(26, 26, 36, 0.6) (frosted panels)

**Glass Accents:**
- Primary Electric: #00d4ff (cyan) - Interactive elements, CTAs
- Secondary Blue: #0066ff (electric blue) - Hover states
- AI Purple: #b366ff (purple/magenta) - AI features
- Vibrancy Overlay: rgba(0, 212, 255, 0.1) - Subtle tints

**Semantic Colors:**
- Alert: #ff0066 (neon pink)
- Warning: #ffaa00 (amber)
- Success: #00ff88 (neon green)
- Info: #00d4ff (cyan)

**Glass Effects:**
- Backdrop Blur: blur(20px) to blur(40px)
- Border Glass: 1px solid rgba(255, 255, 255, 0.1)
- Shadow Elevated: 0 8px 32px rgba(0, 0, 0, 0.4)
- Vibrancy Glow: 0 0 40px rgba(0, 212, 255, 0.2)

## Typography System

**Fonts:** Inter (UI), SF Mono (data/numbers)

**Hierarchy:**
- H1 (Page Titles): Inter Semi-Bold, 32px, letter-spacing: -0.02em, color: rgba(255,255,255,0.95)
- H2 (Section Headers): Inter Semi-Bold, 24px, color: rgba(255,255,255,0.9)
- H3 (Card Titles): Inter Medium, 18px, color: rgba(255,255,255,0.85)
- Body Primary: Inter Regular, 15px, color: rgba(224, 224, 232, 0.9)
- Body Secondary: Inter Regular, 14px, color: rgba(138, 138, 154, 0.8)
- Data Display: SF Mono Medium, 16px, color: #00d4ff
- Metadata: SF Mono Regular, 13px, color: rgba(106, 106, 122, 0.7)

## Layout System

**Spacing:** Tailwind units 4, 6, 8, 12, 16, 20, 24
- Card padding: p-6
- Section spacing: py-16, gap-12
- Tight spacing: gap-4
- Generous spacing: gap-16

**Grid:**
- Dashboard: 12-column responsive
- Cards: 1 col (mobile), 2 cols (tablet), 3 cols (1200px+)
- Analytics: 2-column split with glass divider

## Component Specifications

### Glass Surfaces
**Base Glass Panel:**
- Background: rgba(26, 26, 36, 0.6)
- Backdrop filter: blur(20px)
- Border: 1px solid rgba(255, 255, 255, 0.1)
- Border radius: 16px (rounded-2xl)
- Shadow: 0 8px 32px rgba(0, 0, 0, 0.4)

**Elevated Glass:**
- Background: rgba(26, 26, 36, 0.75)
- Backdrop filter: blur(40px)
- Border: 1px solid rgba(255, 255, 255, 0.15)
- Shadow: 0 16px 48px rgba(0, 0, 0, 0.5)

**Interactive Glass:**
- Hover: Increase opacity by 0.1, add vibrancy glow
- Active: Slight scale(0.98), stronger border
- Transition: all 200ms ease

### Navigation
**Header:** 
- Fixed top, h-16
- Background: rgba(18, 18, 24, 0.8)
- Backdrop filter: blur(40px) saturate(180%)
- Border bottom: 1px solid rgba(255, 255, 255, 0.05)
- Logo with subtle glow, glass nav items

**Sidebar:**
- w-64
- Background: rgba(10, 10, 15, 0.7)
- Backdrop filter: blur(30px)
- Border right: 1px solid rgba(255, 255, 255, 0.08)
- Active items: glass highlight with cyan accent

### Dashboard Components
**Stats Cards:**
- Glass base panel
- Metric displays with frosted number backgrounds
- Subtle gradient overlays (top-down)
- Hover: slight lift effect with stronger shadow

**AI Insights Panel:**
- Purple-tinted glass
- Backdrop blur(25px)
- Purple vibrancy border
- Gradient background overlay

**Charts:**
- Glass container
- Gradient fills with transparency
- Glowing data points
- Glass grid lines (rgba(255,255,255,0.05))

### Forms & Inputs
**Text Inputs:**
- Glass background: rgba(26, 26, 36, 0.5)
- Backdrop blur(10px)
- Border: 1px solid rgba(255, 255, 255, 0.1)
- Focus: cyan glow, increased opacity
- Rounded-2xl

**Buttons Primary:**
- Glass base with cyan vibrancy
- Background: rgba(0, 212, 255, 0.2)
- Backdrop blur(10px)
- Border: 1px solid rgba(0, 212, 255, 0.4)
- Hover: increase vibrancy, glow effect
- Rounded-full

**Buttons Secondary:**
- Glass with white border
- Background: rgba(255, 255, 255, 0.05)
- Backdrop blur(10px)
- Hover: increase opacity

### Cards & Containers
**Card:**
- Glass surface with rounded-2xl
- Padding: p-6
- Border: rgba(255, 255, 255, 0.1)
- Hover: subtle lift and glow

**Modal/Dialog:**
- Glass backdrop: rgba(0, 0, 0, 0.8) with blur(20px)
- Content: elevated glass panel
- Border: thin white glass border
- Shadow: deep and soft

### Data Display
**Tables:**
- Glass header row
- Alternate row tints (ultra-subtle)
- Hover row: glass highlight
- Borders: glass dividers

**Badges:**
- Small glass pills
- Backdrop blur(8px)
- Color-matched borders
- Semi-transparent backgrounds

## Visual Effects

**Glassmorphism Rules:**
1. Always pair backdrop-filter with semi-transparent background
2. Use subtle borders (rgba white at low opacity)
3. Layer glass surfaces with varying blur intensities
4. Add vibrancy through color overlays at low opacity
5. Shadows should be soft and diffused

**Depth Layers:**
- Background: No blur, solid black
- Level 1 (Page): blur(20px), opacity 0.6
- Level 2 (Cards): blur(25px), opacity 0.65
- Level 3 (Modals): blur(40px), opacity 0.75
- Level 4 (Overlays): blur(50px), opacity 0.85

**Animations:**
- Glass transitions: 200ms ease
- Blur transitions: 300ms ease-in-out
- Scale transforms: 150ms cubic-bezier(0.4, 0, 0.2, 1)
- Opacity fades: 200ms ease

## Accessibility

**Contrast:**
- Ensure text has 4.5:1 contrast ratio minimum
- Use darker glass overlays behind light text
- Increase opacity for critical UI elements
- Test with transparency disabled

**Glass Readability:**
- Background blur must be strong enough for text clarity
- Add subtle dark overlays behind text on glass
- Use semi-opaque text backgrounds when needed
- Ensure interactive elements have clear visual states

## Images & Media

**Image Treatment:**
- Rounded corners (rounded-2xl)
- Subtle border overlay
- Glass frame effect for galleries
- Frosted placeholder states

**Video Players:**
- Glass controls overlay
- Backdrop blur on controls
- Smooth fade transitions

## Special Components

**AI Assistant:**
- Purple-tinted glass bubble
- Stronger backdrop blur for readability
- Glowing border on active state
- Frosted input field

**Reels/Media:**
- Glass overlay for controls
- Frosted metadata panels
- Glass navigation buttons
- Translucent status indicators

**3D Viewers:**
- Glass control panels
- Translucent toggle buttons
- Frosted settings overlay
- Glass loading states
