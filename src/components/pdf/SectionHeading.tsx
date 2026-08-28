// components/pdf/SectionHeading.tsx
'use client';

import type { ReactNode } from 'react';
import type { TypographyToken } from '@/src/lib/theme-types';
import { useTheme, resolveTypographyStyle } from '@/src/lib/theme-context';

interface SectionHeadingProps {
  /**
   * Heading level:
   *   1 — Document title. Use once per document, at the very top.
   *   2 — Major section (Overview, Requirements, Architecture, etc.)
   *   3 — Sub-section within a major section.
   *   4 — Minor label-style heading (field labels, metadata sections).
   */
  level: 1 | 2 | 3 | 4;
  children: ReactNode;
}

/**
 * SectionHeading — themed heading with automatic page-break control.
 *
 * Page break behaviour:
 *   All levels: break-after: avoid — the heading is always attached to the
 *   content that follows it. A heading will never appear alone at the bottom
 *   of a page. The browser moves the heading + at least one content block
 *   to the next page as a unit.
 *
 *   This is the most important page-break rule for readability. A section
 *   heading at the bottom of a page with its content on the next page is
 *   the #1 sign of poor pagination.
 *
 * Height reference (technical theme — see SPACE_SYSTEM.md for all themes):
 *   level 1: ~49px   (32px × 1.15 lh + 12px mb)
 *   level 2: ~35px   (22px × 1.2 lh  +  8px mb)
 *   level 3: ~28px   (17px × 1.25 lh +  6px mb)
 *   level 4: ~21px   (11px × 1.3 lh  +  4px mb)
 *
 * When estimating space: always reserve the heading height PLUS at least
 * one paragraph's height (≥37px for a 1-line paragraph). If that total
 * doesn't fit in the remaining page space, start a new Page.
 */
export function SectionHeading({ level, children }: SectionHeadingProps) {
  const theme = useTheme();

  const tokenMap: Record<1 | 2 | 3 | 4, TypographyToken> = {
    1: theme.typography.h1,
    2: theme.typography.h2,
    3: theme.typography.h3,
    4: theme.typography.h4,
  };

  const token = tokenMap[level];
  const baseStyle = resolveTypographyStyle(token, theme.fonts, theme.colors);

  const style = {
    ...baseStyle,
    // break-after: avoid — keeps the heading attached to the next element.
    // Both the modern and legacy properties are set for maximum compatibility
    // across print engines (Chrome, Safari, Firefox, Chromium-based PDF tools).
    breakAfter: 'avoid' as const,
    // pageBreakAfter is typed as a CSS PageBreakAfter literal, not a plain string.
    pageBreakAfter: 'avoid' as const,
    // No margin override — uses marginTop/marginBottom from the token.
  };

  // Render the semantically correct HTML heading element.
  // Do not use a div here — screen readers and PDF accessibility tools
  // use heading tags to build document structure.
  if (level === 1) return <h1 style={style}>{children}</h1>;
  if (level === 2) return <h2 style={style}>{children}</h2>;
  if (level === 3) return <h3 style={style}>{children}</h3>;
  return <h4 style={style}>{children}</h4>;
}