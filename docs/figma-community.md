# Figma Community listing

Text for publishing the file on Figma Community. Keep the numbers in sync with [figma.md](figma.md) and the README.

**Status:** published and approved on 2026-10-19: https://www.figma.com/community/file/1694091498392766646

## Name

Pance Design System

## Tagline (up to 150 characters)

A token-driven design system for data-dense, social-impact products: 94 React components, 936 variables, WCAG 2.2 AA. Open source.

## Description

Pance is a design system for products where complex data and human impact meet. The Figma file mirrors an open-source React library, so what you inspect here is what ships in code.

**What's inside**
- **936 variables** in three tiers (Primitives, Semantic with Light, Dark and two high-contrast modes, Components), plus a Brand collection (Aqua, Indigo) and a Density collection (Compact, Default, Comfortable). Components alias Semantic, never hex.
- **70 component sets, 1,087 variants**, one page per component, for the 94 components of the React library. Each page has Overview, live Examples for every variant axis, Usage, API, Accessibility, every variant, a Tokens table and Related components.
- **71 icons** with semantic names, grouped in a gallery. They are a selection from Phosphor Icons, which has more than 1,000; any Phosphor icon works with Pance.
- **Foundations:** color ramps, intents, typography, spacing, radius and elevation, bound to variables and styles.
- **6 page templates** equal to the code: dashboard, list with filters, detail or profile, settings, create form and sign in.
- **8 patterns** built only from instances: onboarding, checkout, search results, team members, traffic report, notifications and toasts, destructive confirmation, and loading, empty and error states.
- **Decision records (DDR-DS):** the reasoning behind the system, one card per decision.

**Built for production**
- Every Figma component maps to a code component (`docs/figma-code-map.md`).
- WCAG 2.2 AA contrast checked on every token pair, in light, dark and high contrast, for both brands.
- English and Spanish documentation.

**Links**
- Icons: https://phosphoricons.com (MIT)
- Code and tokens: https://github.com/lermajonathan/pance-ds
- Documentation site: https://pance-ds.jonathanlerma.com
- npm: `@pance/react`, `@pance/tokens`, `@pance/mcp`

Designed and built by Jonathan Lerma. MIT licensed; Phosphor Icons (MIT), Plus Jakarta Sans, Inter and JetBrains Mono (SIL OFL).

## Tags

Up to 5 tags, each up to 25 characters, and none should repeat the category.

`design tokens`, `react`, `dashboard`, `accessibility`, `data visualization`

## Category

Design systems.

## Cover and previews

- **Cover:** the file's `Cover` page (1920 × 1080). Right-click the Cover frame, choose "Set as thumbnail". It uses a fill shader ("Pance Streamlines") that lives in the author's account library, so the thumbnail is a static render.
- **Preview images:** the `Community previews` page has eight 1920 × 1080 frames (components, tokens, buttons, light and dark, data visualization, templates, accessibility, component page). Export them as PNG at 1x and upload them as the listing's gallery, in that order.
- **Intro animation:** `Motion — Intro` on the same page is a 4-second Figma Motion clip. Community listings do not take video for files, so export it as MP4 for social posts.

## Setup and usage (listing "How to use" text)

1. Duplicate the file into your drafts.
2. Publish it as a team library (Assets → Publish).
3. In your project, enable the library and apply the Semantic variable collection; switch between Light, Dark and high contrast with its mode, and the brand and the density with the modes of their collections.
4. Start from a template or a pattern on the `Patterns` page, or drag components from the Assets panel.

## What's new (changelog for the listing)

1.7.0: high contrast in light and dark, density and brand modes, an indigo brand; command palette, tree view, context menu, slider, search field, close button, fieldset and label; funnel, radar, Sankey and stage bar charts; six page templates with Page layout, Page header, Heading and Icon.

1.4.0: second icon on Button, bordered calendars, 14 patterns, full dark mode, descriptions on every component and on every Semantic and Components variable, new Cover, a visual Getting started page, Community previews.

## Support

Issues and questions: https://github.com/lermajonathan/pance-ds/issues

## Before publishing a new version

1. Run `pnpm docs:check` and `pnpm test:figures`; the second one fails when a count above falls behind.
2. In Figma, publish the library first, then Share → Publish to Community, and choose "Free".
3. Confirm the license options offered in the publish dialog and choose the one that matches MIT as closely as possible. Link the full MIT text in the description (already above). Do not rely on a "Terms" field.
4. Create or confirm the Community profile (name, avatar) before publishing.
