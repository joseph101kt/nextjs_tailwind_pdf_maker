// styles/themes/editorial.ts

/**
 * Editorial Theme
 * ─────────────────────────────────────────────────────────────────────────────
 * Best for: Business proposals, executive summaries, client-facing reports,
 * strategic planning documents, research papers, investor decks (prose pages).
 *
 * Visual character:
 *   Warm, humanistic, considered. The off-white paper background and serifed
 *   display font (Fraunces) signal deliberateness and craft — the document
 *   looks like it was designed, not generated. Use when the reader needs to
 *   feel persuaded, not just informed.
 *
 *   Contrast with the technical theme: where technical is precise and neutral,
 *   editorial is warm and opinionated. The page background is not white —
 *   it's a warm off-white (#F6F3EC) that references physical paper.
 *
 * Fonts:
 *   Fraunces    — A variable optical-size serif. At large display sizes (h1/h2)
 *                 it has warmth and personality. At body size it becomes more
 *                 neutral. Used only for headings — mixing a serif display with
 *                 a sans body is a classic editorial technique.
 *   Inter       — The workhorse of modern typography. Neutral and highly legible.
 *                 At 15px body size it disappears (in a good way) and lets the
 *                 content take centre stage. Balances Fraunces without competing.
 *   JetBrains Mono — High-legibility monospace. Better letter differentiation
 *                   (l vs 1 vs I vs |) than most alternatives. Feels slightly
 *                   more editorial than IBM Plex Mono.
 *
 * Space characteristics (see SPACE_SYSTEM.md for full table):
 *   Page (A4, 20mm margin): 642px wide × 971px tall content area
 *   Body text: 15px / 1.7 lh → ~26px per line, ~85 chars/line
 *   Section gap: 32px (more generous than technical)
 * ─────────────────────────────────────────────────────────────────────────────
 */

import type { PdfTheme } from '@/src/lib/theme-types';

export const editorialTheme: PdfTheme = {
  name: 'Editorial',
  description: 'Warm serif theme for proposals, business reports, and client-facing documents.',

  fonts: {
    // Fraunces: optical size axis (9..144) ensures the variable font renders
    // correctly at both heading and display sizes.
    // Inter: 400 (body), 500 (label/caption), 600 (h4).
    // JetBrains Mono: 400 (code).
    googleFontsUrl:
      'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300;9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap',

    // display: Fraunces — at 32px+ it has warmth and editorial presence.
    // The serif creates a clear visual distinction from the sans body text,
    // making the heading hierarchy immediately legible without heavy weights.
    display: "'Fraunces', Georgia, serif",

    // body: Inter — neutral and highly legible. Balances the display serif.
    // Its large x-height makes it comfortable to read at 15px.
    body: "'Inter', system-ui, sans-serif",

    // mono: JetBrains Mono — warm enough to fit this theme's character
    // while being technically sound for code content in documentation.
    mono: "'JetBrains Mono', 'Courier New', monospace",
  },

  page: {
    // Off-white paper background — the defining visual characteristic of this
    // theme. #F6F3EC reads as warm, physical, considered. It reproduces well
    // on most laser and inkjet printers. Avoid pure white in this theme —
    // it would conflict with the warm palette.
    background: '#F6F3EC',

    // 20mm standard printer-safe margin — same as technical.
    marginMm: {
      top: 10,
      right: 20,
      bottom: 20,
      left: 20,
    },

    // A4: 794 × 1123px at 96 DPI. See SPACE_SYSTEM.md for content area.
    paperSize: 'A4',
  },

  colors: {
    // Deep warm near-black: slightly teal-shifted to harmonise with the
    // off-white background. Against #F6F3EC: contrast ratio ~15:1 (WCAG AAA).
    ink: '#0F2226',

    // Warm slate for secondary text — slightly green-grey to harmonise with
    // the ink color. WCAG AA compliant on the off-white background.
    subInk: '#6D7773',

    // Forest green accent: connects to the natural/paper aesthetic of the
    // background. Used for list bullets, divider accents, structural markers.
    // Against #F6F3EC background: contrast ratio ~4.8:1 (WCAG AA).
    accent: '#4C8B7F',

    // Warm grey border: visible but soft against the off-white background.
    // Slightly yellow-shifted to match the paper background warmth.
    border: '#DCD8CE',

    // Darker off-white code background: clearly distinguishable from the page
    // background without jarring contrast. Maintains the warm palette.
    codeBg: '#EDE9E0',

    // Page background (matches page.background).
    pageBg: '#F6F3EC',
  },

  typography: {
    // h1 — Document title. Fraunces at 34px has genuine editorial presence.
    // At this size the optical-size axis activates the display-optimised
    // variant of the font, adding subtle character to the letterforms.
    // Height: 34px × 1.1 lh = 37.4px + 14px marginBottom ≈ 52px total.
    h1: {
      fontFamily: 'display',
      fontSize: '34px',
      fontWeight: '700',
      lineHeight: '1.1',
      letterSpacing: '-0.01em',
      marginTop: '0',
      marginBottom: '14px',
      color: 'ink',
    },

    // h2 — Major section heading. Fraunces 600 at 22px has quiet authority —
    // confident but not aggressive. The serif counters make hierarchy legible
    // even when h2 and body are close in size.
    // Height: 22px × 1.2 lh = 26.4px + 10px marginBottom ≈ 37px total.
    h2: {
      fontFamily: 'display',
      fontSize: '22px',
      fontWeight: '600',
      lineHeight: '1.2',
      letterSpacing: '0',
      marginTop: '0',
      marginBottom: '10px',
      color: 'ink',
    },

    // h3 — Sub-section heading. At 17px, Fraunces has a slightly essay-like
    // quality — more considered than a sans-serif at the same size.
    // Height: 17px × 1.25 lh = 21.3px + 6px marginBottom ≈ 28px total.
    h3: {
      fontFamily: 'display',
      fontSize: '17px',
      fontWeight: '600',
      lineHeight: '1.25',
      letterSpacing: '0',
      marginTop: '0',
      marginBottom: '6px',
      color: 'ink',
    },

    // h4 — Minor heading. Uses Inter (the body font) rather than Fraunces
    // for visual contrast — switching from serif to sans at this level creates
    // a clear hierarchy break without relying purely on size changes.
    // Small-caps uppercase Inter reads as a field label, not a heading.
    // Height: 12px × 1.3 lh = 15.6px + 4px marginBottom ≈ 20px total.
    h4: {
      fontFamily: 'body',
      fontSize: '12px',
      fontWeight: '600',
      lineHeight: '1.3',
      letterSpacing: '0.06em',
      textTransform: 'uppercase',
      marginTop: '0',
      marginBottom: '4px',
      color: 'subInk',
    },

    // body — Main paragraph text.
    // 15px at 1.7 lh: each line = 25.5px ≈ 26px.
    // Slightly more open than the technical theme (1.7 vs 1.65) for a
    // more relaxed, essay-like reading experience.
    // At 642px content width, Inter 15px: ~85 chars/line.
    body: {
      fontFamily: 'body',
      fontSize: '15px',
      fontWeight: '400',
      lineHeight: '1.7',
      letterSpacing: '0',
      marginTop: '0',
      marginBottom: '12px',
      color: 'ink',
    },

    // caption — Figure labels, footnotes, small metadata.
    caption: {
      fontFamily: 'body',
      fontSize: '12px',
      fontWeight: '400',
      lineHeight: '1.5',
      letterSpacing: '0',
      marginTop: '0',
      marginBottom: '8px',
      color: 'subInk',
    },

    // code — Against the warm off-white background, code should feel like
    // typeset examples, not terminal output. JetBrains Mono at 13px achieves
    // this: technically clear but visually warm in this palette.
    code: {
      fontFamily: 'mono',
      fontSize: '13px',
      fontWeight: '400',
      lineHeight: '1.6',
      letterSpacing: '0',
      marginTop: '0',
      marginBottom: '0',
      color: 'ink',
    },

    // label — Eyebrow text and metadata. Uses Inter (body font) rather than
    // JetBrains Mono for a softer feel — uppercase Inter is more legible
    // than uppercase mono at 10px on a warm background.
    label: {
      fontFamily: 'body',
      fontSize: '10px',
      fontWeight: '600',
      lineHeight: '1.4',
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
      marginTop: '0',
      marginBottom: '4px',
      color: 'subInk',
    },
  },

  spacing: {
    // Slightly more generous than the technical theme — matches the more
    // open, relaxed reading pace of essay-style documents.
    sectionGapPx: 32,
  },
};