// src/components/pdf/Page.tsx
"use client";
import { useTheme, getPaperDimensionsPx, getPageMarginsPx } from '@/src/lib/theme-context';
import { ReactNode } from 'react';


interface PageProps {
  children: ReactNode;
}

export function Page({ children }: PageProps) {
  const theme = useTheme();
  const { widthPx, heightPx } = getPaperDimensionsPx(theme.page.paperSize);
  const margins = getPageMarginsPx(theme.page.marginMm);

  return (
    <div
      className="pdf-page"
      style={{
        width: `${widthPx}px`,
        minHeight: `${heightPx}px`,
        margin: '0 auto 32px auto',
        backgroundColor: theme.page.background,
        boxShadow: '0 4px 24px rgba(0,0,0,0.18)',
        borderRadius: '4px',
        boxSizing: 'border-box',
      }}
    >
      <div
        className="pdf-page-slot"
        style={{
          paddingTop: `${margins.top}px`,
          paddingRight: `${margins.right}px`,
          paddingBottom: `${margins.bottom}px`,
          paddingLeft: `${margins.left}px`,
          boxSizing: 'border-box',
          width: '100%',
          minHeight: `${heightPx}px`,
        }}
      >
        {children}
      </div>
    </div>
  );
}