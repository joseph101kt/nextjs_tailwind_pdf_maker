// /src/components/MeasurementOverlay.tsx
'use client';

import { useEffect, useState } from 'react';
import { measuredValues } from '@/src/lib/measured-values';

interface LeafComponent {
  name: string;
  type: string;
  actualPx: number;
  estimatedPx: number;
  deltaPx: number;
  match: boolean;
  element: HTMLElement;
}

interface SectionComponent {
  id: string;
  name: string;
  totalActualPx: number;
  paddingTopPx: number;
  paddingBottomPx: number;
  marginBottomPx: number;
  leafElements: LeafComponent[];
}

interface PageCapacity {
  pageNumber: number;
  contentUsedPx: number;
  marginsUsedPx: number;
  totalUsedPx: number;
  leftPx: number;
  sections: SectionComponent[];
  unsectionedLeafs: LeafComponent[];
}

function getElementSpacing(element: HTMLElement) {
  const style = window.getComputedStyle(element);
  return {
    paddingTop: parseFloat(style.paddingTop) || 0,
    paddingBottom: parseFloat(style.paddingBottom) || 0,
    marginTop: parseFloat(style.marginTop) || 0,
    marginBottom: parseFloat(style.marginBottom) || 0,
    lineHeight: parseFloat(style.lineHeight) || 20,
  };
}

function getExactLineCount(element: HTMLElement): number {
  const range = document.createRange();
  range.selectNodeContents(element);
  const rects = range.getClientRects();
  if (rects.length === 0) return 1;

  let lines = 0;
  let lastTop = -1;
  
  for (let i = 0; i < rects.length; i++) {
    const rect = rects.item(i);
    if (rect && rect.width > 0 && rect.height > 0) {
      if (lastTop === -1 || Math.abs(rect.top - lastTop) > 4) {
        lines++;
        lastTop = rect.top;
      }
    }
  }
  return Math.max(1, lines);
}

function identifyComponent(element: HTMLElement): { type: string; name: string } | null {
  const tag = element.tagName.toLowerCase();

  if (tag === 'h1') return { type: 'h1', name: 'h1 (title)' };
  if (tag === 'h2') return { type: 'h2', name: 'h2 (section)' };
  if (tag === 'h3') return { type: 'h3', name: 'h3 (subsection)' };
  if (tag === 'h4') return { type: 'h4', name: 'h4 (label)' };

  if (tag === 'p') {
    const text = element.textContent || '';
    const lines = getExactLineCount(element);
    return {
      type: 'paragraph',
      name: `p (${text.length} chars, ${lines} line${lines > 1 ? 's' : ''})`,
    };
  }

  if (tag === 'ul') {
    const items = element.querySelectorAll('li').length;
    return { type: 'bullet-list', name: `ul (${items} items)` };
  }

  if (tag === 'ol') {
    const items = element.querySelectorAll('li').length;
    return { type: 'numbered-list', name: `ol (${items} items)` };
  }

  if (tag === 'pre') {
    const lines = (element.textContent || '').split('\n').filter((l) => l.trim()).length;
    return { type: 'code-block', name: `pre (${lines} lines)` };
  }

  if (tag === 'hr') {
    return { type: 'divider', name: 'hr (divider)' };
  }

  return null;
}

function estimateComponentHeight(element: HTMLElement, type: string): number {
  const m = measuredValues.technical;
  const spacing = getElementSpacing(element);

  if (type === 'h1') return m.headings.h1;
  if (type === 'h2') return m.headings.h2;
  if (type === 'h3') return m.headings.h3;
  if (type === 'h4') return m.headings.h4;

  if (type === 'paragraph') {
    const lines = getExactLineCount(element);
    return Math.round(lines * spacing.lineHeight + spacing.marginTop + spacing.marginBottom);
  }

  if (type === 'bullet-list' || type === 'numbered-list') {
    const items = Array.from(element.querySelectorAll('li'));
    let totalHeight = spacing.marginTop + spacing.marginBottom;
    items.forEach((item) => {
      const itemLines = getExactLineCount(item as HTMLElement);
      totalHeight += itemLines * spacing.lineHeight;
    });
    return Math.round(totalHeight);
  }

  if (type === 'code-block') {
    const lines = (element.textContent || '').split('\n').filter((l) => l.trim()).length;
    return Math.round(lines * spacing.lineHeight + spacing.paddingTop + spacing.paddingBottom);
  }

  if (type === 'divider') return m.divider.heightPx;

  return 25;
}

export function MeasurementOverlay(): React.JSX.Element {
  const [pageCapacities, setPageCapacities] = useState<PageCapacity[]>([]);
  const [isOpen, setIsOpen] = useState<boolean>(true);
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState<boolean>(false);

  const pageMargins = { top: 10, bottom: 20 };
  const totalPageMarginsPx = pageMargins.top + pageMargins.bottom;
  const pageHeightPx = measuredValues.technical.page.usableHeightPx;

  useEffect(() => {
    const scan = (): void => {
      const capacities: PageCapacity[] = [];
      const pages = document.querySelectorAll('.pdf-page');

      pages.forEach((pageEl, pageIdx) => {
        const pageNumber = pageIdx + 1;
        const capacity: PageCapacity = {
          pageNumber,
          contentUsedPx: 0,
          marginsUsedPx: totalPageMarginsPx,
          totalUsedPx: 0,
          leftPx: pageHeightPx,
          sections: [],
          unsectionedLeafs: [],
        };

        const sectionElements = pageEl.querySelectorAll('.pdf-section, .break-inside-avoid');

        sectionElements.forEach((secEl, secIdx) => {
          const htmlSecEl = secEl as HTMLElement;
          const spacing = getElementSpacing(htmlSecEl);
          const totalActualPx = htmlSecEl.getBoundingClientRect().height + spacing.marginBottom;

          const sectionObj: SectionComponent = {
            id: `p${pageNumber}-s${secIdx}`,
            name: htmlSecEl.querySelector('h2, h3, h4')?.textContent?.trim() || `Section #${secIdx + 1}`,
            totalActualPx,
            paddingTopPx: spacing.paddingTop,
            paddingBottomPx: spacing.paddingBottom,
            marginBottomPx: spacing.marginBottom,
            leafElements: [],
          };

          const leafElements = htmlSecEl.querySelectorAll('h1, h2, h3, h4, p, ul, ol, pre, hr');
          leafElements.forEach((leafEl) => {
            const htmlLeaf = leafEl as HTMLElement;
            const ident = identifyComponent(htmlLeaf);
            if (!ident) return;

            const leafSpacing = getElementSpacing(htmlLeaf);
            const actualPx = htmlLeaf.getBoundingClientRect().height + leafSpacing.marginBottom;
            const estimatedPx = estimateComponentHeight(htmlLeaf, ident.type);
            const deltaPx = Math.round(actualPx - estimatedPx);

            sectionObj.leafElements.push({
              name: ident.name,
              type: ident.type,
              actualPx: Math.round(actualPx),
              estimatedPx: Math.round(estimatedPx),
              deltaPx,
              match: Math.abs(deltaPx) <= 3,
              element: htmlLeaf,
            });
          });

          capacity.sections.push(sectionObj);
          capacity.contentUsedPx += totalActualPx;
        });

        const allLeafs = pageEl.querySelectorAll('h1, h2, h3, h4, p, ul, ol, pre, hr');
        allLeafs.forEach((leafEl) => {
          const htmlLeaf = leafEl as HTMLElement;
          if (htmlLeaf.closest('.pdf-section, .break-inside-avoid')) return;

          const ident = identifyComponent(htmlLeaf);
          if (!ident) return;

          const leafSpacing = getElementSpacing(htmlLeaf);
          const actualPx = htmlLeaf.getBoundingClientRect().height + leafSpacing.marginBottom;
          const estimatedPx = estimateComponentHeight(htmlLeaf, ident.type);
          const deltaPx = Math.round(actualPx - estimatedPx);

          capacity.unsectionedLeafs.push({
            name: ident.name,
            type: ident.type,
            actualPx: Math.round(actualPx),
            estimatedPx: Math.round(estimatedPx),
            deltaPx,
            match: Math.abs(deltaPx) <= 3,
            element: htmlLeaf,
          });

          capacity.contentUsedPx += actualPx;
        });

        capacity.contentUsedPx = Math.round(capacity.contentUsedPx);
        capacity.totalUsedPx = capacity.contentUsedPx + capacity.marginsUsedPx;
        capacity.leftPx = pageHeightPx - capacity.totalUsedPx;
        capacities.push(capacity);
      });

      setPageCapacities(capacities);
    };

    scan();
    const interval = setInterval(scan, 500);
    return () => clearInterval(interval);
  }, [pageHeightPx, totalPageMarginsPx]);

  const toggleSection = (id: string) => {
    setCollapsedSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const copyAsJSON = (): void => {
    const data = {
      timestamp: new Date().toISOString(),
      pageHeightPx,
      pages: pageCapacities.map((p) => ({
        pageNumber: p.pageNumber,
        summary: {
          contentUsedPx: p.contentUsedPx,
          marginsUsedPx: p.marginsUsedPx,
          totalUsedPx: p.totalUsedPx,
          remainingPx: p.leftPx,
        },
        sections: p.sections.map((s) => ({
          name: s.name,
          boxModel: {
            totalActualPx: s.totalActualPx,
            paddingTopPx: s.paddingTopPx,
            paddingBottomPx: s.paddingBottomPx,
            marginBottomPx: s.marginBottomPx,
          },
          leafElements: s.leafElements.map((l) => ({
            name: l.name,
            type: l.type,
            actualPx: l.actualPx,
            estimatedPx: l.estimatedPx,
            deltaPx: l.deltaPx,
            match: l.match,
          })),
        })),
        unsectionedLeafs: p.unsectionedLeafs.map((l) => ({
          name: l.name,
          type: l.type,
          actualPx: l.actualPx,
          estimatedPx: l.estimatedPx,
          deltaPx: l.deltaPx,
          match: l.match,
        })),
      })),
    };

    navigator.clipboard.writeText(JSON.stringify(data, null, 2)).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="no-print"
        style={{
          position: 'fixed',
          bottom: '16px',
          right: '16px',
          padding: '8px 12px',
          background: '#111827',
          color: '#F9FAFB',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontSize: '12px',
          fontWeight: '500',
          zIndex: 9999,
        }}
      >
        📐 Hierarchy Inspector ({pageCapacities.length} Pages)
      </button>
    );
  }

  return (
    <div
      className="no-print"
      style={{
        position: 'fixed',
        bottom: '16px',
        right: '16px',
        width: '520px',
        maxHeight: '88vh',
        background: '#FFFFFF',
        border: '1px solid #E5E7EB',
        borderRadius: '8px',
        boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 9999,
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <div
        style={{
          padding: '12px 16px',
          background: '#111827',
          color: '#F9FAFB',
          borderRadius: '8px 8px 0 0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div style={{ fontSize: '13px', fontWeight: '600' }}>
          📐 Page → Section → Element Tree
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          style={{ background: 'none', border: 'none', color: '#F9FAFB', cursor: 'pointer', fontSize: '16px' }}
        >
          ✕
        </button>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: '12px' }}>
        {pageCapacities.map((page) => {
          const isOverflow = page.leftPx < 0;

          return (
            <div
              key={page.pageNumber}
              style={{
                marginBottom: '16px',
                border: `2px solid ${isOverflow ? '#DC2626' : '#3B82F6'}`,
                borderRadius: '6px',
                background: '#FAFAFA',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  padding: '8px 12px',
                  background: isOverflow ? '#FEE2E2' : '#EFF6FF',
                  color: isOverflow ? '#991B1B' : '#1E40AF',
                  fontSize: '12px',
                  fontWeight: '700',
                  borderBottom: '1px solid #DBEAFE',
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <span>📄 PAGE {page.pageNumber}</span>
                <span>
                  {page.totalUsedPx}/{pageHeightPx}px ({page.leftPx < 0 ? `Overflow ${Math.abs(page.leftPx)}px` : `${page.leftPx}px remaining`})
                </span>
              </div>

              <div style={{ padding: '8px' }}>
                {page.sections.map((sec) => {
                  const isCollapsed = collapsedSections[sec.id];

                  return (
                    <div
                      key={sec.id}
                      style={{
                        marginBottom: '8px',
                        border: '1px solid #D1D5DB',
                        borderRadius: '4px',
                        background: '#FFFFFF',
                      }}
                    >
                      <div
                        onClick={() => toggleSection(sec.id)}
                        style={{
                          padding: '6px 10px',
                          background: '#F3F4F6',
                          fontSize: '11px',
                          fontWeight: '600',
                          color: '#374151',
                          cursor: 'pointer',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          userSelect: 'none',
                        }}
                      >
                        <span>
                          {isCollapsed ? '►' : '▼'} 📦 {sec.name}
                        </span>
                        <span style={{ fontFamily: 'monospace', color: '#059669' }}>
                          Total: {sec.totalActualPx}px <span style={{ color: '#6B7280', fontSize: '9px' }}>(pt:{sec.paddingTopPx} / pb:{sec.paddingBottomPx} / mb:{sec.marginBottomPx})</span>
                        </span>
                      </div>

                      {!isCollapsed && (
                        <div style={{ padding: '6px 8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          {sec.leafElements.map((leaf, idx) => (
                            <div
                              key={idx}
                              onMouseEnter={() => (leaf.element.style.outline = '2px solid #F59E0B')}
                              onMouseLeave={() => (leaf.element.style.outline = 'none')}
                              style={{
                                padding: '4px 8px',
                                background: leaf.match ? '#ECFDF5' : '#FEF2F2',
                                border: `1px solid ${leaf.match ? '#A7F3D0' : '#FCA5A5'}`,
                                borderRadius: '3px',
                                fontSize: '10px',
                                display: 'flex',
                                justifyContent: 'space-between',
                                color: leaf.match ? '#065F46' : '#991B1B',
                              }}
                            >
                              <span>
                                {leaf.match ? '✓' : '⚠️'} <strong>&lt;{leaf.type}&gt;</strong> {leaf.name}
                              </span>
                              <span style={{ fontFamily: 'monospace' }}>
                                {leaf.actualPx}px <span style={{ opacity: 0.65 }}>(est: {leaf.estimatedPx}px)</span>
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}

                {page.unsectionedLeafs.length > 0 && (
                  <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px dashed #D1D5DB' }}>
                    <div style={{ fontSize: '10px', fontWeight: '600', color: '#6B7280', marginBottom: '4px' }}>
                      🔹 Root Elements (Outside Sections)
                    </div>
                    {page.unsectionedLeafs.map((leaf, idx) => (
                      <div
                        key={idx}
                        onMouseEnter={() => (leaf.element.style.outline = '2px solid #F59E0B')}
                        onMouseLeave={() => (leaf.element.style.outline = 'none')}
                        style={{
                          padding: '4px 8px',
                          marginBottom: '4px',
                          background: leaf.match ? '#ECFDF5' : '#FEF2F2',
                          border: `1px solid ${leaf.match ? '#A7F3D0' : '#FCA5A5'}`,
                          borderRadius: '3px',
                          fontSize: '10px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          color: leaf.match ? '#065F46' : '#991B1B',
                        }}
                      >
                        <span>
                          {leaf.match ? '✓' : '⚠️'} <strong>&lt;{leaf.type}&gt;</strong> {leaf.name}
                        </span>
                        <span style={{ fontFamily: 'monospace' }}>
                          {leaf.actualPx}px <span style={{ opacity: 0.65 }}>(est: {leaf.estimatedPx}px)</span>
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          padding: '10px 12px',
          background: '#F3F4F6',
          borderTop: '1px solid #E5E7EB',
          borderRadius: '0 0 8px 8px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span style={{ fontSize: '11px', color: '#6B7280' }}>
          Tree structure auto-updates every 500ms
        </span>
        <button
          type="button"
          onClick={copyAsJSON}
          style={{
            background: copied ? '#059669' : '#111827',
            color: '#F9FAFB',
            border: 'none',
            padding: '5px 10px',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '11px',
            fontWeight: '500',
          }}
        >
          {copied ? '✓ Copied JSON' : 'Copy Tree JSON'}
        </button>
      </div>
    </div>
  );
}