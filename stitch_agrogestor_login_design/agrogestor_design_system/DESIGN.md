---
name: Agrogestor Design System
colors:
  surface: '#fbfaf2'
  surface-dim: '#dbdad3'
  surface-bright: '#fbfaf2'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f5f4ec'
  surface-container: '#efeee6'
  surface-container-high: '#e9e8e1'
  surface-container-highest: '#e3e3db'
  on-surface: '#1b1c17'
  on-surface-variant: '#424843'
  inverse-surface: '#30312c'
  inverse-on-surface: '#f2f1e9'
  outline: '#727973'
  outline-variant: '#c1c8c2'
  surface-tint: '#456553'
  primary: '#032416'
  on-primary: '#ffffff'
  primary-container: '#1a3a2a'
  on-primary-container: '#82a48f'
  inverse-primary: '#abcfb8'
  secondary: '#52634f'
  on-secondary: '#ffffff'
  secondary-container: '#d5e8cf'
  on-secondary-container: '#586955'
  tertiary: '#3f0c00'
  on-tertiary: '#ffffff'
  tertiary-container: '#631a01'
  on-tertiary-container: '#ea7e5d'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#c7ebd4'
  primary-fixed-dim: '#abcfb8'
  on-primary-fixed: '#002113'
  on-primary-fixed-variant: '#2d4d3c'
  secondary-fixed: '#d5e8cf'
  secondary-fixed-dim: '#baccb4'
  on-secondary-fixed: '#111f10'
  on-secondary-fixed-variant: '#3b4b38'
  tertiary-fixed: '#ffdbd0'
  tertiary-fixed-dim: '#ffb59f'
  on-tertiary-fixed: '#3a0a00'
  on-tertiary-fixed-variant: '#7d2c11'
  background: '#fbfaf2'
  on-background: '#1b1c17'
  surface-variant: '#e3e3db'
typography:
  headline-lg:
    fontFamily: Manrope
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Manrope
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Manrope
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-sm:
    fontFamily: Manrope
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Work Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Work Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Work Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-bold:
    fontFamily: Work Sans
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.05em
  metric-display:
    fontFamily: Manrope
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.03em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  margin-page: 32px
  gutter: 24px
  card-padding: 24px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 32px
---

## Brand & Style

The brand personality is **Professional, Organic, and Grounded**. It serves the agricultural sector by balancing data-driven precision with the tactile, natural reality of farm management. This design system uses a **Modern-Organic** aesthetic, characterized by high-legibility typography, soft-edged surfaces, and a color palette rooted in the earth.

The visual style prioritizes clarity and efficiency for field and office use. It employs a "Soft Professionalism" that avoids the harshness of traditional enterprise software, favoring instead a serene, trustworthy environment that reflects the growth and vitality of the land. Key visual traits include generous negative space, subtle depth through layering, and a focus on high-readability metrics.

## Colors

The palette is derived from deep coniferous forests and natural topsoil.

- **Primary (#1A3A2A):** A deep forest green used for high-importance UI elements like navigation sidebars, primary buttons, and headings. It conveys stability and authority.
- **Secondary (#B7C9B1):** A sage-tinted muted green for accents, icon backdrops, and illustrative elements.
- **Tertiary (#D16B4B):** A warm clay/terracotta used sparingly for alerts, status indicators, and call-to-actions that require immediate attention.
- **Neutral/Background (#F9F8F0):** A soft cream/off-white that reduces eye strain compared to pure white, providing a warm "canvas" feel for the platform.
- **Surface:** Pure white (#FFFFFF) is reserved specifically for elevated cards and input fields to differentiate them from the cream background.

## Typography

This design system utilizes a dual-font strategy. **Manrope** is used for headings and metrics to provide a modern, geometric clarity. **Work Sans** is used for body text and labels to ensure maximum legibility for data-heavy tables and long-form management logs.

For mobile devices, headline sizes scale down to prevent text wrapping issues. Special "Metric-Display" styles are used for high-level dashboard numbers (e.g., cattle count, hectare totals), emphasizing the platform's role as a monitoring tool.

## Layout & Spacing

The layout follows a **Fixed-Fluid Hybrid** model. The sidebar remains at a fixed width (280px), while the main content area utilizes a fluid 12-column grid that stretches to a maximum container width of 1440px.

**Breakpoints:**
- **Desktop (1024px+):** 12 columns, 24px gutters, 32px margins.
- **Tablet (768px - 1023px):** 8 columns, 16px gutters, 24px margins. Sidebar collapses to an icon-only rail or hamburger menu.
- **Mobile (<767px):** 4 columns, 16px gutters, 16px margins. Vertical stacking for all card components.

A consistent 4px baseline grid ensures vertical rhythm across all components.

## Elevation & Depth

Hierarchy is established through **Tonal Layering** and **Soft Ambient Shadows**. The design system avoids high-contrast shadows in favor of subtle, organic depth.

- **Level 0 (Base):** The cream-colored background (#F9F8F0).
- **Level 1 (Cards):** White surfaces (#FFFFFF) with a soft, diffused shadow (0px 4px 20px rgba(26, 58, 42, 0.05)). This shadow uses a primary-tinted green to feel more natural than a neutral grey.
- **Level 2 (Interactive):** Hover states on cards increase shadow spread and slightly lift the element (0px 8px 30px rgba(26, 58, 42, 0.08)).
- **Level 3 (Modals):** High elevation with a backdrop blur (12px) to focus the user's attention on critical tasks.

## Shapes

The design system utilizes **Rounded** shapes to mirror organic forms found in nature. 

- **Standard Radius (0.5rem):** Used for buttons, input fields, and small UI elements.
- **Large Radius (1rem):** Used for dashboard cards and container units to create a soft, welcoming interface.
- **Extra Large Radius (1.5rem):** Reserved for decorative elements or parent containers that wrap multiple card groups.

## Components

### Buttons
- **Primary:** Solid #1A3A2A background with white text. High-contrast, 8px corner radius.
- **Secondary:** Outlined with #1A3A2A and a soft #B7C9B1 tint on hover.
- **Ghost:** Text-only for secondary actions in tables, using primary green for text.

### Cards
Cards are the primary organizational unit. They must have a white background, 1rem roundedness, and Level 1 elevation. Internal padding should be a minimum of 24px.

### Input Fields
Inputs use a light beige stroke (#E8E6D9) and a 0.5rem corner radius. On focus, the stroke transitions to the primary forest green with a subtle 2px outer glow.

### Chips & Status Indicators
Status indicators (e.g., "Active," "Pending," "Alert") use low-saturation background tints of green, yellow, or terracotta with high-saturation text of the same hue for maximum readability and a professional appearance.

### Sidebar Navigation
The sidebar uses a dark primary background (#1A3A2A). Active links are indicated by a "pill" background in a slightly lighter shade or a secondary green accent bar on the left edge.