// components/pdf/CodeBlock.tsx
'use client';

import { useTheme, resolveFontFamily, resolveColor } from '@/src/lib/theme-context';

interface CodeBlockProps {
  /**
   * The code content as a plain string.
   * Use a template literal with backticks to preserve indentation:
   *
   *   <CodeBlock language="typescript">{`
   *     const hello = (name: string): string => {
   *       return \`Hello, \${name}\`;
   *     };
   *   `}</CodeBlock>
   *
   * Leading/trailing newlines are trimmed automatically.
   */
  children: string;
  /**
   * Optional language label displayed in the top-right corner.
   * This is a display-only label — there is no syntax highlighting.
   * Technical docs benefit from the label even without highlighting
   * because it communicates intent to the reader.
   */
  language?: string;
}

/**
 * CodeBlock — a monospaced code display with background tint.
 *
 * No syntax highlighting — plain monospace text in the theme's code color.
 * The language label provides visual context without the complexity of a
 * server-side or client-side highlighter (which would add a dependency and
 * introduce print rendering uncertainty).
 *
 * Page break behaviour:
 *   break-inside: avoid — code blocks are never split across pages.
 *   A split code block loses its visual context and is harder to read.
 *   For very long code blocks (>25 lines at 971px page height), split into
 *   two CodeBlocks with a comment indicating continuation.
 *
 * Height estimation (technical theme):
 *   Per line:       ~21px (13px × 1.6 lh)
 *   Fixed overhead: 48px  (16px padding top + 16px padding bottom + 16px mb)
 *
 *   Total = lineCount × 21 + 48
 *
 *   At 971px available, max lines before overflow: (971 - 48) / 21 ≈ 44 lines.
 *   In practice, leave a 80px buffer: max ~40 lines per page.
 *
 *   See SPACE_SYSTEM.md for the complete estimation reference.
 */
export function CodeBlock({ children, language }: CodeBlockProps) {
  const theme = useTheme();
  const codeToken = theme.typography.code;
  const labelToken = theme.typography.label;

  const codeFontFamily = resolveFontFamily(theme.fonts, codeToken.fontFamily);
  const labelFontFamily = resolveFontFamily(theme.fonts, labelToken.fontFamily);
  const codeColor = resolveColor(theme.colors, codeToken.color);
  const labelColor = resolveColor(theme.colors, labelToken.color);

  // Trim leading/trailing newlines that appear when using template literals.
  // Preserves internal indentation exactly as written.
  const trimmedCode = children.replace(/^\n/, '').replace(/\n\s*$/, '');

  return (
    <div
      style={{
        marginBottom: '16px',
        breakInside: 'avoid',
        pageBreakInside: 'avoid',
        position: 'relative',
      }}
    >
      {/* Language label — top-right corner, inside the block */}
      {language !== undefined && (
        <span
          style={{
            position: 'absolute',
            top: '10px',
            right: '12px',
            fontFamily: labelFontFamily,
            fontSize: labelToken.fontSize,
            fontWeight: labelToken.fontWeight,
            letterSpacing: labelToken.letterSpacing,
            textTransform: 'uppercase' as const,
            color: labelColor,
            // Ensure label sits above the code text if they overlap
            zIndex: 1,
          }}
        >
          {language}
        </span>
      )}

      <pre
        style={{
          margin: 0,
          padding: '16px',
          backgroundColor: theme.colors.codeBg,
          border: `1px solid ${theme.colors.border}`,
          borderRadius: '4px',
          // pre preserves whitespace and line breaks exactly as written.
          // overflowX: auto is screen-only — during print, content may overflow
          // horizontally for very long lines. Keep lines under ~75 chars to avoid this.
          overflowX: 'auto',
        }}
      >
        <code
          style={{
            fontFamily: codeFontFamily,
            fontSize: codeToken.fontSize,
            fontWeight: codeToken.fontWeight,
            lineHeight: codeToken.lineHeight,
            color: codeColor,
            // Reset any inherited letter-spacing — code needs default spacing
            letterSpacing: '0',
            whiteSpace: 'pre',
          }}
        >
          {trimmedCode}
        </code>
      </pre>
    </div>
  );
}