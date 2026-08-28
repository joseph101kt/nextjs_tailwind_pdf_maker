// styles/themes/technical.ts

/**
 * Technical Theme
 * ─────────────────────────────────────────────────────────────────────────────
 * Best for: PRDs, architecture documents, API specifications, system design
 * docs, project reports, RFCs, internal technical proposals.
 *
 * Visual character:
 *   Clean, precise, and professional. Monospace accents (labels, code, h4)
 *   give it a "developer tooling" aesthetic without feeling cold. White
 *   background and near-black ink ensure it reads well both on screen and
 *   on any printer. A single steel-blue accent is used only for structural
 *   markers — one accent, used consistently, reads as deliberate.
 *
 * Fonts — IBM Plex family:
 *   IBM Plex Sans  — IBM's open-source humanist sans-serif. The 'Plex' family
 *                    was designed specifically for technical documentation and
 *                    has excellent legibility at small sizes. Covers both the
 *                    display (headings) and body roles, creating a coherent
 *                    single-family document.
 *   IBM Plex Mono  — The designed companion monospace. Used for code blocks,
 *                    h4 labels, and eyebrow text. At 13px it visually matches
 *                    the 15px IBM Plex Sans body text due to a larger x-height.
 *
 * Space characteristics (see SPACE_SYSTEM.md for full table):
 *   Page (A4, 20mm margin): 642px wide × 971px tall content area
 *   Body text: 15px / 1.65 lh → ~25px per line, ~82 chars/line
 *   Section gap: 28px
 * ─────────────────────────────────────────────────────────────────────────────
 */

import type { PdfTheme } from '@/src/lib/theme-types';

export const technicalTheme: PdfTheme = {
  name: 'Technical',
  description: 'Clean monospace-accented theme for PRDs, specs, and architecture docs.',

  fonts: {
    // Both Sans and Mono variants in one URL.
    // Weights: Sans 400 (body), 500 (label), 600 (h3), 700 (h1/h2)
    //          Mono 400 (code), 500 (h4/label)
    googleFontsUrl:
      'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap',

    // display: IBM Plex Sans Bold — weighty enough for 32px titles, humanist
    // enough to stay readable. The same family as body keeps the doc cohesive.
    display: "'IBM Plex Sans', system-ui, sans-serif",

    // body: Same family as display — deliberate. At 15px/400 it's highly
    // legible and prints cleanly on any standard printer.
    body: "'IBM Plex Sans', system-ui, sans-serif",

    // mono: IBM Plex Mono — the designed companion to IBM Plex Sans.
    // Using the matched mono creates visual harmony between code and prose.
    mono: "'IBM Plex Mono', 'Courier New', monospace",
  },

  page: {
    // White — non-negotiable for technical docs. These get printed, shared
    // as PDFs, and embedded in slide decks. Anything off-white reads oddly.
    background: '#FFFFFF',

    // 20mm: the standard "printer-safe" margin. Most laser printers have a
    // 10mm unprintable zone; 20mm leaves a comfortable buffer plus breathing
    // room. Matches ISO/DIN conventions for formal internal documents.
    marginMm: {
      top: 10,
      right: 20,
      bottom: 20,
      left: 20,
    },

    // A4: 210mm × 297mm = 794 × 1123px at 96 DPI.
    // See SPACE_SYSTEM.md for content area calculations.
    paperSize: 'A4',
  },

  colors: {
    // Near-black ink: #0F1117 reduces harshness vs pure #000000 while keeping
    // WCAG AAA contrast ratio (18.8:1) on white background.
    ink: '#0F1117',

    // Mid-grey secondary: WCAG AA compliant (4.7:1 on white). Used for
    // captions, metadata, and muted annotations.
    subInk: '#6B7280',

    // Steel blue accent: #2563EB against white = 5.9:1 contrast (WCAG AA).
    // Used ONLY for structural markers: bullet points, numbered list counters,
    // divider accent lines, inline code. Not for decorative use.
    accent: '#2563EB',

    // Light grey border: subtle enough not to compete with content. Used for
    // code block outlines and Divider lines.
    border: '#E5E7EB',

    // Very light grey code background: clearly distinct from white without
    // jarring contrast. Distinguishes code blocks from prose at a glance.
    codeBg: '#F3F4F6',

    // Page background (matches page.background — kept here for components that
    // need the background color directly, e.g. for inset regions).
    pageBg: '#FFFFFF',
  },

  typography: {
    // h1 — Document title. Use exactly once, at the top of the first page.
    // Height: 32px × 1.15 lh = 36.8px rendered + 12px marginBottom ≈ 49px total.
    h1: {
      fontFamily: 'display',
      fontSize: '32px',
      fontWeight: '700',
      lineHeight: '1.15',
      letterSpacing: '-0.02em',  // Tight tracking at large sizes = modern, confident
      marginTop: '0',
      marginBottom: '12px',
      color: 'ink',
    },

    // h2 — Major section heading: Overview, Requirements, Architecture, etc.
    // SectionHeading applies break-after: avoid, so this heading is always
    // attached to its first content block — never orphaned at page bottom.
    // Height: 22px × 1.2 lh = 26.4px + 8px marginBottom ≈ 35px total.
    h2: {
      fontFamily: 'display',
      fontSize: '22px',
      fontWeight: '600',
      lineHeight: '1.2',
      letterSpacing: '-0.01em',
      marginTop: '0',
      marginBottom: '8px',
      color: 'ink',
    },

    // h3 — Sub-section heading. Smaller than h2, same weight — hierarchy is
    // communicated by size alone, keeping the document visually calm.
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

    // h4 — Minor label-style heading. All-caps mono at 11px creates a
    // visually distinct category from the size-based h1–h3 hierarchy.
    // This reads as "this is a field label" not "this is a heading".
    // Height: 11px × 1.3 lh = 14.3px + 4px marginBottom ≈ 21px total.
    h4: {
      fontFamily: 'mono',
      fontSize: '11px',
      fontWeight: '500',
      lineHeight: '1.3',
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
      marginTop: '0',
      marginBottom: '4px',
      color: 'subInk',
    },

    // body — Main paragraph text.
    // 15px at 1.65 lh: each line = 24.75px ≈ 25px.
    // At 642px content width, IBM Plex Sans 15px: ~82 chars/line.
    // 1.65 line-height is in the 1.5–2.0 readability sweet spot for 15px text
    // in a print context (slightly tighter than web recommendations).
    body: {
      fontFamily: 'body',
      fontSize: '15px',
      fontWeight: '400',
      lineHeight: '1.65',
      letterSpacing: '0',
      marginTop: '0',
      marginBottom: '12px',
      color: 'ink',
    },

    // caption — Figure labels, table footnotes, small metadata.
    // 12px is the minimum comfortable reading size for printed documents.
    // Below 12px, text becomes illegible on standard printer output.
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

    // code — Used inside <CodeBlock> and for inline code.
    // IBM Plex Mono at 13px optically matches IBM Plex Sans at 15px — the
    // mono font's larger x-height compensates for the smaller point size.
    code: {
      fontFamily: 'mono',
      fontSize: '13px',
      fontWeight: '400',
      lineHeight: '1.6',
      letterSpacing: '0',
      marginTop: '0',
      marginBottom: '0',  // CodeBlock wrapper handles its own marginBottom
      color: 'ink',
    },

    // label — Eyebrow text above headings, metadata tags, section markers.
    // All-caps 11px mono creates a visual break without adding heading weight.
    // Use for: document type labels ("DRAFT", "v1.2"), section kickers,
    // field labels in structured data sections.
    label: {
      fontFamily: 'mono',
      fontSize: '11px',
      fontWeight: '500',
      lineHeight: '1.4',
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
      marginTop: '0',
      marginBottom: '4px',
      color: 'subInk',
    },
  },

  spacing: {
    // 28px between top-level <Section> components. Clearly separates major
    // sections without wasting vertical space. At 971px page height, this
    // allows ~34 sections per page at section-only content (theoretical max).
    sectionGapPx: 28,
  },
};