---
name: Tierra & Bosque
colors:
  surface: '#fdfae7'
  surface-dim: '#dddbc8'
  surface-bright: '#fdfae7'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f7f4e1'
  surface-container: '#f1eedb'
  surface-container-high: '#ece9d6'
  surface-container-highest: '#e6e3d0'
  on-surface: '#1c1c11'
  on-surface-variant: '#414844'
  inverse-surface: '#313124'
  inverse-on-surface: '#f4f1de'
  outline: '#717973'
  outline-variant: '#c1c8c2'
  surface-tint: '#3f6653'
  primary: '#012d1d'
  on-primary: '#ffffff'
  primary-container: '#1b4332'
  on-primary-container: '#86af99'
  inverse-primary: '#a5d0b9'
  secondary: '#2c694e'
  on-secondary: '#ffffff'
  secondary-container: '#aeeecb'
  on-secondary-container: '#316e52'
  tertiary: '#002d1b'
  on-tertiary: '#ffffff'
  tertiary-container: '#00452d'
  on-tertiary-container: '#74b392'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#c1ecd4'
  primary-fixed-dim: '#a5d0b9'
  on-primary-fixed: '#002114'
  on-primary-fixed-variant: '#274e3d'
  secondary-fixed: '#b1f0ce'
  secondary-fixed-dim: '#95d4b3'
  on-secondary-fixed: '#002114'
  on-secondary-fixed-variant: '#0e5138'
  tertiary-fixed: '#b0f1cc'
  tertiary-fixed-dim: '#94d4b1'
  on-tertiary-fixed: '#002113'
  on-tertiary-fixed-variant: '#0c5136'
  background: '#fdfae7'
  on-background: '#1c1c11'
  surface-variant: '#e6e3d0'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  caption:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
  container-max: 1280px
  gutter: 24px
  margin-mobile: 16px
---

## Brand & Style
The design system embodies a "Corporate-Organic" aesthetic tailored for the agricultural and livestock sectors. It balances the rugged reliability of the land with the sophisticated precision of modern enterprise software. The brand personality is mature, stable, and deeply rooted in nature, designed to evoke trust among industrial producers and heritage farmers alike.

The visual style leans into **Minimalism** with a **Tactile** touch. It avoids sterile, purely digital aesthetics in favor of a palette and depth system that feels grounded. Expect high-quality whitespace, crisp structural alignment, and subtle environmental gradients that suggest the transition from deep forest shadows to open pasture light.

## Colors
The palette is derived from the natural lifecycle of the forest and the earth. 

- **Primary (#1b4332):** A deep, authoritative "Evergreen" used for navigation, primary actions, and high-level branding.
- **Secondary (#2d6a4f):** "Forest Green," used for interactive states and secondary highlighting.
- **Tertiary (#95d5b2):** "Sage Leaf," used for success states, subtle accents, and soft backgrounds.
- **Neutral (#f4f1de):** "Terracotta Sand," a warm, parchment-like off-white used for surfaces and containers to reduce eye strain compared to pure white.

Gradients should transition subtly from the Primary Evergreen to the Secondary Forest Green at a 135-degree angle to simulate natural top-down lighting.

## Typography
This design system utilizes **Inter** across all roles to maintain a systematic, highly legible, and utilitarian feel. The high x-height of Inter ensures that complex data—common in livestock management—remains readable even at small sizes.

Headlines should be set with tighter letter-spacing to appear more "locked-in" and authoritative. Body text uses standard tracking for maximum accessibility. For data-heavy tables or technical specifications, use the medium weight for labels to ensure clear hierarchy against the Neutral background.

## Layout & Spacing
The layout follows a **Fixed Grid** philosophy on desktop to maintain a sense of structured "ledgers," centering the content within a 1280px max-width container. 

- **Grid:** 12-column system for desktop, 4-column for mobile.
- **Rhythm:** An 8px base unit (linear scale) governs all padding and margins.
- **Adaptation:** On mobile, horizontal margins shrink to 16px, and vertical spacing between cards increases to create a clear "stack" of information. Complex data tables should transition to a card-based list view on screens narrower than 768px.

## Elevation & Depth
Depth is communicated through **Tonal Layers** rather than aggressive shadows. 
- **Surface Level 0:** The main background color (#fdfcf5).
- **Surface Level 1 (Cards/Containers):** Uses the Neutral color (#f4f1de) with a very thin (1px) border in a slightly darker earth tone (5% opacity black).
- **Interactive Depth:** Only the primary buttons and "active" cards should utilize a soft, ambient shadow (15% blur, 10% opacity of the Primary color) to suggest they are physically raised and ready for interaction.
- **Overlays:** Modals and dropdowns use a semi-transparent blur (backdrop-filter: blur(8px)) to maintain environmental context while focusing the user.

## Shapes
In line with the 8px requirement, the shape language is consistently **Rounded**. This softens the corporate edge, making the software feel more organic and approachable.

- **Standard Elements:** Buttons, input fields, and small chips use a 0.5rem (8px) radius.
- **Large Containers:** Dashboard cards and modals use 1rem (16px) to emphasize their role as distinct "plots" of information.
- **Selection Indicators:** Use pill-shaped (full radius) for toggle switches and status badges to differentiate them from functional buttons.

## Components
- **Buttons:** Primary buttons feature a subtle gradient from `#1b4332` to `#2d6a4f`. Text is always white (#FFFFFF). Secondary buttons are outlined in the Primary color with no fill.
- **Input Fields:** Use a solid Neutral (#f4f1de) background with a bottom-only border or a light 1px stroke. Focus states should transition the stroke to the Primary Green.
- **Cards:** Essential for livestock profiles and land data. Cards should have a 1px border. Use the Tertiary Sage Green for "Healthy" or "Active" status indicators within the card.
- **Chips:** Used for tagging animal breeds or health statuses. They should be low-contrast (light green background with dark green text) to avoid cluttering the visual field.
- **Lists:** High-density data lists should use alternating row colors (zebra striping) using the Neutral and Background colors to ensure line-tracking for the eye.
- **Progress Bars:** Use for growth cycles or resource levels. The "track" is the Neutral color, and the "fill" is a Forest Green gradient.