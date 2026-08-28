// components/pdf/Divider.tsx
'use client';

import { useTheme } from '@/src/lib/theme-context';

/**
 * Divider — a horizontal separator rule.
 *
 * Use to visually separate distinct content areas within a section, or to
 * mark a thematic break without starting a new section heading.
 *
 * Avoid overuse: if you find yourself using Dividers between every paragraph,
 * the document likely needs restructuring with proper Section/SectionHeading
 * hierarchy instead.
 *
 * Styling:
 *   A 1px line in the theme's border color. The accent color bleeds in via
 *   a subtle left-side tint on short dividers — currently rendered as a
 *   solid border-color line for simplicity and print reliability.
 *
 * Height cost: ~33px (1px line + 16px margin-top + 16px margin-bottom).
 */
export function Divider() {
  const theme = useTheme();

  return (
    <hr
      style={{
        border: 'none',
        borderTop: `1px solid ${theme.colors.border}`,
        margin: '16px 0',
        // hr elements are inline-block by default in some browsers.
        // display: block ensures it spans the full content width.
        display: 'block',
      }}
    />
  );
}