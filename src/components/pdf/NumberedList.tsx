// components/pdf/NumberedList.tsx
'use client';

import type { ReactNode } from 'react';
import { useTheme, resolveFontFamily, resolveColor } from '@/src/lib/theme-context';

interface NumberedListProps {
  /**
   * List items. Each item can be a plain string or a ReactNode.
   * The list numbers (1., 2., 3. ...) are generated automatically.
   *
   * Use NumberedList when order matters: steps, ranked priorities, procedures.
   * Use BulletList when order doesn't matter: features, requirements, observations.
   */
  items: ReactNode[];
  /**
   * Starting number — defaults to 1.
   * Set to a different value when continuing a numbered list across sections.
   */
  startAt?: number;
}

/**
 * NumberedList — ordered list with accent-colored counters.
 *
 * Why manual counters instead of CSS counter-reset/counter-increment:
 *   CSS counters and list-style-type: decimal are unreliable for color styling
 *   in print engines. Manual number spans give consistent accent-color rendering
 *   in Chrome, Firefox, and Safari print modes.
 *
 * Page break behaviour:
 *   Same as BulletList — break-inside: avoid keeps the list whole.
 *   For long numbered lists (procedures, step-by-step instructions), split into
 *   multiple NumberedLists with the startAt prop to continue numbering.
 *
 * Height estimation (technical theme):
 *   Identical to BulletList — see BulletList.tsx and SPACE_SYSTEM.md.
 */
export function NumberedList({ items, startAt = 1 }: NumberedListProps) {
  const theme = useTheme();
  const bodyToken = theme.typography.body;

  const itemFontFamily = resolveFontFamily(theme.fonts, bodyToken.fontFamily);
  const itemColor = resolveColor(theme.colors, bodyToken.color);
  const numberColor = theme.colors.accent;
  // The mono font for numbers — looks cleaner for numeric sequences
  const monoFontFamily = resolveFontFamily(theme.fonts, 'mono');

  return (
    <ol
      style={{
        listStyle: 'none',
        padding: 0,
        margin: 0,
        marginBottom: bodyToken.marginBottom,
        breakInside: 'avoid',
        pageBreakInside: 'avoid',
      }}
    >
      {items.map((item, index) => {
        const number = startAt + index;
        return (
          <li
            key={index}
            style={{
              display: 'flex',
              gap: '10px',
              alignItems: 'flex-start',
              marginBottom: index < items.length - 1 ? '4px' : '0',
            }}
          >
            {/* Number — accent colored, mono font for visual alignment */}
            <span
              aria-hidden="true"
              style={{
                flexShrink: 0,
                minWidth: '20px', // ensures alignment for 1–9 and 10–99
                fontFamily: monoFontFamily,
                fontSize: bodyToken.fontSize,
                lineHeight: bodyToken.lineHeight,
                fontWeight: '500',
                color: numberColor,
                textAlign: 'right',
              }}
            >
              {number}.
            </span>

            {/* Item content */}
            <span
              style={{
                fontFamily: itemFontFamily,
                fontSize: bodyToken.fontSize,
                fontWeight: bodyToken.fontWeight,
                lineHeight: bodyToken.lineHeight,
                color: itemColor,
                flex: 1,
              }}
            >
              {item}
            </span>
          </li>
        );
      })}
    </ol>
  );
}