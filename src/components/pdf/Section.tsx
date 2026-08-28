// components/pdf/Section.tsx
'use client';

import type { ReactNode } from 'react';
import { useTheme } from '@/src/lib/theme-context';

interface SectionProps {
  children: ReactNode;
}

/**
 * Section — the primary layout primitive for document content.
 *
 * What it does:
 *   break-inside: avoid  — The browser will not split this section across pages.
 *                          If the section doesn't fit on the current page, the
 *                          entire section moves to the next page. This leaves a
 *                          gap at the bottom of the previous page, which is
 *                          correct behaviour: a split section is worse than a gap.
 *
 *   marginBottom         — Creates the visual separation between sections.
 *                          Set by theme.spacing.sectionGapPx.
 *
 * When a Section is too tall to fit on one page:
 *   The section overflows. This is unavoidable with break-inside: avoid on
 *   very long sections. The solution is to split the section into smaller
 *   sections, or to use SubSection for nested content so only the subsection
 *   gets the avoid treatment.
 *
 *   Claude should pre-empt this by estimating heights (SPACE_SYSTEM.md) and
 *   splitting content into multiple Sections before they would overflow.
 *
 * Space cost:
 *   The Section wrapper itself contributes only its marginBottom (sectionGapPx).
 *   Content inside the section (headings, paragraphs, etc.) contributes their
 *   own heights. See SPACE_SYSTEM.md for per-component height reference.
 *
 * Nesting:
 *   Section > SubSection is the correct nesting pattern for content with
 *   sub-topics. Do not nest Section > Section — use SubSection instead.
 */
export function Section({ children }: SectionProps) {
  return (
    <div className="break-inside-avoid pt-10">
      {children}
    </div>
  );
}