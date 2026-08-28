// components/pdf/BulletList.tsx
'use client';

import type { ReactNode } from 'react';
import { useTheme, resolveFontFamily, resolveColor } from '@/src/lib/theme-context';

interface BulletListProps {
  /**
   * List items. Each item can be a plain string or a ReactNode (for inline
   * emphasis, links, code spans, etc.).
   *
   * Example:
   *   items={[
   *     'Simple string item',
   *     <><strong>Bold term:</strong> explanation that follows it</>,
   *   ]}
   */
  items: ReactNode[];
}

/**
 * BulletList — unordered list with custom accent-colored bullet markers.
 *
 * Page break behaviour:
 *   break-inside: avoid on the entire list — the list is kept whole.
 *   For long lists (>8 items), consider splitting into two BulletLists
 *   separated by a PageBreak or across two Sections.
 *
 * Why custom bullets instead of list-style-type:
 *   CSS list-style-type bullets cannot be colored independently from the
 *   list item text in all print engines. The custom span approach gives
 *   reliable accent-color bullets across Chrome, Safari, and Firefox print.
 *
 * Height estimation (technical theme):
 *   Per item (short, 1 line): ~29px (25px line + 4px gap)
 *   Per item (medium, 2 lines): ~54px (50px lines + 4px gap)
 *   List marginBottom: 12px (matches body paragraph margin)
 *
 *   Total = (items.length × 29px) + 12px   [for short items]
 *   See SPACE_SYSTEM.md for the general formula.
 */
export function BulletList({ items }: BulletListProps) {
  const theme = useTheme();
  const bodyToken = theme.typography.body;

  const itemFontFamily = resolveFontFamily(theme.fonts, bodyToken.fontFamily);
  const itemColor = resolveColor(theme.colors, bodyToken.color);
  const bulletColor = theme.colors.accent;

  return (
    <ul
      style={{
        listStyle: 'none',
        padding: 0,
        margin: 0,
        marginBottom: bodyToken.marginBottom, // match body paragraph spacing
        breakInside: 'avoid',
        pageBreakInside: 'avoid',
      }}
    >
      {items.map((item, index) => (
        <li
          key={index}
          style={{
            display: 'flex',
            gap: '10px',
            alignItems: 'flex-start',
            marginBottom: index < items.length - 1 ? '4px' : '0',
          }}
        >
          {/* Custom bullet — accent color, vertically centred to the first line */}
          <span
            aria-hidden="true"
            style={{
              flexShrink: 0,
              color: bulletColor,
              fontFamily: itemFontFamily,
              fontSize: bodyToken.fontSize,
              lineHeight: bodyToken.lineHeight,
              // The bullet character — a slightly heavier mid-dot
              // Using • (U+2022) for compatibility across all print engines
              userSelect: 'none',
            }}
          >
            •
          </span>

          {/* Item content */}
          <span
            style={{
              fontFamily: itemFontFamily,
              fontSize: bodyToken.fontSize,
              fontWeight: bodyToken.fontWeight,
              lineHeight: bodyToken.lineHeight,
              color: itemColor,
              // Allow the item text to wrap naturally
              flex: 1,
            }}
          >
            {item}
          </span>
        </li>
      ))}
    </ul>
  );
}