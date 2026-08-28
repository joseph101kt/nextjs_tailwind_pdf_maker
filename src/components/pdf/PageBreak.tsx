// components/pdf/PageBreak.tsx
'use client';

/**
 * PageBreak — forces a page break at this point in the document flow.
 *
 * When to use:
 *   Prefer closing a <Page> and opening a new one when possible — explicit
 *   Page containers make the space budget immediately clear to Claude.
 *
 *   Use <PageBreak /> when you need a forced break WITHIN content that should
 *   logically stay in the same Page/Section:
 *     - Inside a Section that is too long to fit on one page but shouldn't
 *       be split into two separate Sections semantically.
 *     - Between a long BulletList and the next element when you want to
 *       control the break point precisely.
 *
 * How it works:
 *   break-before: page — CSS standard property
 *   page-break-before: always — legacy property for older print engines
 *
 *   Both are set for maximum compatibility across print engines.
 *
 * On screen:
 *   The PageBreak is invisible — it has no height and no visual indicator.
 *   The page break only manifests in the browser's print preview and output.
 *   This is intentional: on-screen layout is handled by the Page component's
 *   card boundaries.
 *
 * Height cost: 0px (no visible height on screen).
 */
export function PageBreak() {
  return (
    <div
      aria-hidden="true"
      style={{
        breakBefore: 'page',
        pageBreakBefore: 'always',
        height: 0,
        margin: 0,
        padding: 0,
      }}
    />
  );
}