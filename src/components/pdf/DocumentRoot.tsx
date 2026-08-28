// components/pdf/DocumentRoot.tsx
'use client';

import { useEffect, type ReactNode } from 'react';
import type { PdfTheme } from '@/src/lib/theme-types';
import { ThemeProvider } from '@/src/lib/theme-context';

interface DocumentRootProps {
  theme: PdfTheme;
  children: ReactNode;
}

/**
 * DocumentRoot — the required root wrapper for every PDF document.
 *
 * Responsibilities:
 *   1. Provides the theme to all child components via React context (ThemeProvider).
 *   2. Injects Google Fonts URL into <head> via useEffect.
 *   3. Wraps content in a .pdf-document div that globals.css can target.
 *
 * Why inject fonts separately, and where is @page?
 *   The @page CSS rule is hardcoded in globals.css, not injected dynamically.
 *   Chrome's print pipeline has unreliable support for dynamically injected
 *   @page rules — even when injected into <head>, they're often missed or
 *   overridden by the browser's defaults.
 *
 *   WYSIWYG approach: The <Page> component has padding (20mm) that simulates
 *   the document margin on screen. During print, that padding is preserved
 *   and becomes the actual margin. globals.css hardcodes @page { margin: 0 }
 *   so the browser doesn't add extra margin on top.
 *
 *   Fonts still need to be injected dynamically because the theme object
 *   specifies which fonts to load. The googleFontsUrl is constructed from
 *   the theme at render time, not known at build time.
 *
 * Usage:
 *   import { technicalTheme } from '@/styles/themes/technical';
 *   <DocumentRoot theme={technicalTheme}>
 *     <Page> ... </Page>
 *   </DocumentRoot>
 *
 * Switching themes: change the theme prop. All components re-read from context,
 * and the font URL automatically updates.
 */
export function DocumentRoot({ theme, children }: DocumentRootProps) {
  const { fonts } = theme;

  useEffect(() => {
    const styleId = 'pdf-document-fonts';

    // Remove any previous font injection from a prior render (e.g. theme switch)
    document.getElementById(styleId)?.remove();

    const styleEl = document.createElement('style');
    styleEl.id = styleId;
    styleEl.textContent = `@import url('${fonts.googleFontsUrl}');`;

    document.head.appendChild(styleEl);

    // Clean up when the DocumentRoot unmounts (e.g. navigating away).
    return () => {
      document.getElementById(styleId)?.remove();
    };
  }, [fonts.googleFontsUrl]);

  return (
    <ThemeProvider theme={theme}>
      <div className="pdf-document">
        {children}
      </div>
    </ThemeProvider>
  );
}