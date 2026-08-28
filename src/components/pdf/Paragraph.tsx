// components/pdf/Paragraph.tsx
'use client';

import type { ReactNode, CSSProperties } from 'react';
import { useTheme, resolveTypographyStyle } from '@/src/lib/theme-context';

interface ParagraphProps {
  children: ReactNode;
  /**
   * Optional variant for secondary/metadata text.
   * 'body' (default) — uses theme.typography.body
   * 'caption'        — uses theme.typography.caption (smaller, subInk color)
   */
  variant?: 'body' | 'caption';
  /**
   * Optional style overrides. Use sparingly — prefer the theme system.
   * Valid use: overriding marginBottom to 0 for the last paragraph in a block.
   */
  style?: CSSProperties;
}

/**
 * Paragraph — the primary prose element.
 *
 * Page break behaviour:
 *   orphans: 3 — At least 3 lines must remain at the bottom of a page
 *               before a paragraph break. If fewer lines would remain,
 *               the paragraph starts on the next page instead.
 *
 *   widows: 3  — At least 3 lines must appear at the top of a page after
 *               a paragraph break. If fewer lines would appear, the break
 *               point moves up to bring more lines to the new page.
 *
 *   Together, orphans and widows prevent isolated 1–2 line fragments at
 *   page edges, which are the primary readability issue in paginated print.
 *
 *   For paragraphs shorter than 6 lines (~150px for technical theme), the
 *   browser effectively treats them as break-inside: avoid because it can't
 *   satisfy both orphans:3 and widows:3 by splitting — so it keeps them whole.
 *
 * Height estimation (technical theme):
 *   lineHeight: 25px (15px × 1.65)
 *   marginBottom: 12px
 *   charsPerLine: ~82
 *
 *   height = ceil(text.length / 82) × 25 + 12
 *
 *   Quick reference:
 *     ~80 chars  → 1 line  → 37px
 *     ~165 chars → 2 lines → 62px
 *     ~246 chars → 3 lines → 87px
 *     ~328 chars → 4 lines → 112px
 *
 *   See SPACE_SYSTEM.md for editorial theme values and the full formula.
 */
export function Paragraph({ children, variant = 'body', style: styleOverride }: ParagraphProps) {
  const theme = useTheme();

  const token = variant === 'caption'
    ? theme.typography.caption
    : theme.typography.body;

  const baseStyle = resolveTypographyStyle(token, theme.fonts, theme.colors);

  const style: CSSProperties = {
    ...baseStyle,
    orphans: 3,
    widows: 3,
    // No break-inside: avoid — paragraphs are allowed to break across pages.
    // The orphans/widows rules handle the quality of those breaks.
    ...styleOverride,
  };

  return <p style={style}>{children}</p>;
}