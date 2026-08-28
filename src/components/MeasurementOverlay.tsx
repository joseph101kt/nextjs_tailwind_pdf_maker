// /src/components/MeasurementOverlay.tsx
'use client';

import { useEffect, useState } from 'react';
import { measuredValues } from '@/src/lib/measured-values';

/**
 * MeasurementOverlay — auto-scans DOM, measures all PDF components.
 * Shows actual vs. estimated heights with color coding.
 * Green = match (±2px), Yellow = minor diff (±4px), Red = significant error
 *
 * Only measures STRUCTURAL components (h1-h4, p, ul, ol, pre, hr).
 * Skips nested elements to avoid double-counting.
 */

interface MeasuredComponent {
  name: string;
  type: string;
  actualPx: number;
  estimatedPx: number;
  deltaPx: number;
  percentError: number;
  match: boolean;
  element: HTMLElement;
  pageNumber: number;
}

interface GroupedMeasurements {
  [key: string]: MeasuredComponent[];
}

interface PageCapacity {
  pageNumber: number;
  usedPx: number;
  leftPx: number;
  components: MeasuredComponent[];
}

function identifyComponent(element: HTMLElement): { type: string; name: string } | null {
  const tag = element.tagName.toLowerCase();

  if (tag === 'h1') return { type: 'h1', name: 'h1 (title)' };
  if (tag === 'h2') return { type: 'h2', name: 'h2 (section)' };
  if (tag === 'h3') return { type: 'h3', name: 'h3 (subsection)' };
  if (tag === 'h4') return { type: 'h4', name: 'h4 (label)' };

  if (tag === 'p') {
    const text = element.textContent || '';
    const charCount = text.length;
    const lines = Math.ceil(charCount / 82);
    return {
      type: 'paragraph',
      name: `Paragraph (${charCount} chars, ~${lines} line${lines > 1 ? 's' : ''})`,
    };
  }

  if (tag === 'ul') {
    const items = element.querySelectorAll('li').length;
    return { type: 'bullet-list', name: `BulletList (${items} items)` };
  }

  if (tag === 'ol') {
    const items = element.querySelectorAll('li').length;
    return { type: 'numbered-list', name: `NumberedList (${items} items)` };
  }

  if (tag === 'pre') {
    const lines = (element.textContent || '').split('\n').filter((l) => l.trim()).length;
    return { type: 'code-block', name: `CodeBlock (${lines} lines)` };
  }

  if (tag === 'hr') {
    return { type: 'divider', name: 'Divider' };
  }

  return null;
}

function estimateComponentHeight(element: HTMLElement, type: string, theme: 'technical' = 'technical'): number {
  const m = measuredValues[theme];

  if (type === 'h1') return m.headings.h1;
  if (type === 'h2') return m.headings.h2;
  if (type === 'h3') return m.headings.h3;
  if (type === 'h4') return m.headings.h4;

  if (type === 'paragraph') {
    const text = element.textContent || '';
    const lines = Math.ceil(text.length / m.typography.charsPerLine);
    if (lines === 1) return m.paragraph.singleLineHeightPx;
    if (lines === 2) return m.paragraph.doubleLineHeightPx;
    if (lines === 3) return m.paragraph.tripleLineHeightPx;
    return m.paragraph.quadLineHeightPx;
  }

  if (type === 'bullet-list') {
    const items = element.querySelectorAll('li').length;
    return items * m.lists.bulletPerItemPx + m.lists.bulletBaseMarginPx;
  }

  if (type === 'numbered-list') {
    const items = element.querySelectorAll('li').length;
    return items * m.lists.numberedPerItemPx + m.lists.numberedBaseMarginPx;
  }

  if (type === 'code-block') {
    const lines = (element.textContent || '').split('\n').filter((l) => l.trim()).length;
    return lines * m.code.lineHeightPx + m.code.overheadPx;
  }

  if (type === 'divider') return m.divider.heightPx;

  return 25;
}

export function MeasurementOverlay(): React.JSX.Element {
  const [measurements, setMeasurements] = useState<MeasuredComponent[]>([]);
  const [pageCapacities, setPageCapacities] = useState<PageCapacity[]>([]);
  const [isOpen, setIsOpen] = useState<boolean>(true);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  useEffect(() => {
    const scan = (): void => {
      const measured: MeasuredComponent[] = [];
      const capacities: Map<number, PageCapacity> = new Map();

      const pages = document.querySelectorAll('.pdf-page');
      const pageHeightPx = measuredValues.technical.page.usableHeightPx;

      pages.forEach((pageEl, pageIdx) => {
        const pageNumber = pageIdx + 1;
        const capacity: PageCapacity = {
          pageNumber,
          usedPx: 0,
          leftPx: pageHeightPx,
          components: [],
        };

        // Only measure direct structural children of .pdf-page
        // This avoids double-counting nested elements
        const structuralTags = new Set(['H1', 'H2', 'H3', 'H4', 'P', 'UL', 'OL', 'PRE', 'HR', 'DIV']);
        const elements = pageEl.querySelectorAll('h1, h2, h3, h4, p, ul, ol, pre, hr');

        elements.forEach((el) => {
          const htmlEl = el as HTMLElement;
          const identification = identifyComponent(htmlEl);

          if (!identification) return;

          const actualPx = htmlEl.offsetHeight;
          const estimatedPx = estimateComponentHeight(htmlEl, identification.type, 'technical');
          const deltaPx = actualPx - estimatedPx;
          const percentError = ((deltaPx / estimatedPx) * 100).toFixed(1);
          const match = Math.abs(deltaPx) <= 2;

          const m: MeasuredComponent = {
            name: identification.name,
            type: identification.type,
            actualPx,
            estimatedPx,
            deltaPx,
            percentError: parseFloat(percentError),
            match,
            element: htmlEl,
            pageNumber,
          };

          measured.push(m);
          capacity.components.push(m);
          capacity.usedPx += actualPx;
        });

        capacity.leftPx = Math.max(0, pageHeightPx - capacity.usedPx);
        capacities.set(pageNumber, capacity);
      });

      setMeasurements(measured);
      setPageCapacities(Array.from(capacities.values()));
    };

    scan();
    const interval = setInterval(scan, 500);
    return () => clearInterval(interval);
  }, []);

  const exportData = (): void => {
    const data = {
      timestamp: new Date().toISOString(),
      pageCapacities,
      measurements,
      summary: {
        totalMeasured: measurements.length,
        totalMatches: measurements.filter((m) => m.match).length,
        totalErrors: measurements.filter((m) => !m.match).length,
      },
    };

    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `measurements-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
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
        📐 Measurements ({measurements.length})
      </button>
    );
  }

  const matchCount = measurements.filter((m) => m.match).length;
  const errorCount = measurements.filter((m) => !m.match).length;

  const getRowColor = (m: MeasuredComponent): string => {
    if (m.match) return '#ECFDF5';
    if (Math.abs(m.deltaPx) <= 4) return '#FEF3C7';
    return '#FEE2E2';
  };

  const getTextColor = (m: MeasuredComponent): string => {
    if (m.match) return '#065F46';
    if (Math.abs(m.deltaPx) <= 4) return '#92400E';
    return '#991B1B';
  };

  const typeLabels: Record<string, string> = {
    'h1': 'Heading 1',
    'h2': 'Heading 2',
    'h3': 'Heading 3',
    'h4': 'Heading 4',
    'paragraph': 'Paragraph',
    'bullet-list': 'Bullet List',
    'numbered-list': 'Numbered List',
    'code-block': 'Code Block',
    'divider': 'Divider',
  };

  return (
    <div
      className="no-print"
      style={{
        position: 'fixed',
        bottom: '16px',
        right: '16px',
        width: '460px',
        maxHeight: '85vh',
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
      {/* Header */}
      <div
        style={{
          padding: '12px 16px',
          background: '#111827',
          color: '#F9FAFB',
          borderRadius: '8px 8px 0 0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid #374151',
        }}
      >
        <div style={{ fontSize: '13px', fontWeight: '600' }}>
          📐 Measurements ({matchCount} ✓ / {errorCount} ✗)
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          style={{
            background: 'none',
            border: 'none',
            color: '#F9FAFB',
            cursor: 'pointer',
            fontSize: '16px',
            padding: '0',
          }}
        >
          ✕
        </button>
      </div>

      {/* Page Capacity Info */}
      {pageCapacities.length > 0 && (
        <div
          style={{
            padding: '10px 16px',
            background: '#F9FAFB',
            borderBottom: '1px solid #E5E7EB',
            fontSize: '11px',
          }}
        >
          {pageCapacities.map((cap) => {
            const percentUsed = Math.round((cap.usedPx / (cap.usedPx + cap.leftPx)) * 100);
            const isOverflow = cap.leftPx < 0;

            return (
              <div
                key={cap.pageNumber}
                style={{
                  marginBottom: cap === pageCapacities[pageCapacities.length - 1] ? 0 : '6px',
                  padding: '6px 0',
                  color: isOverflow ? '#991B1B' : '#374151',
                  fontWeight: isOverflow ? '600' : '400',
                }}
              >
                Page {cap.pageNumber}: {cap.usedPx}/971px used ({percentUsed}%)
                {isOverflow && (
                  <span style={{ color: '#991B1B' }}>
                    {' '}
                    ⚠️ Overflow by {Math.abs(cap.leftPx)}px
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Measurements Content */}
      <div
        style={{
          flex: 1,
          overflow: 'auto',
          padding: '12px',
        }}
      >
        {measurements.length === 0 ? (
          <p style={{ fontSize: '12px', color: '#6B7280', margin: '0', padding: '16px 0', textAlign: 'center' }}>
            Scanning components...
          </p>
        ) : (
          Object.entries(
            measurements.reduce(
              (acc, m, idx) => {
                if (!acc[m.type]) acc[m.type] = [];
                acc[m.type]!.push({ ...m, idx });
                return acc;
              },
              {} as Record<string, (MeasuredComponent & { idx: number })[]>,
            ),
          ).map(([type, items]) => {
            const avgDelta = items.reduce((sum, m) => sum + m.deltaPx, 0) / items.length;

            return (
              <div key={type} style={{ marginBottom: '14px' }}>
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: '600',
                    color: '#374151',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    marginBottom: '6px',
                    display: 'flex',
                    justifyContent: 'space-between',
                  }}
                >
                  <span>{typeLabels[type] || type}</span>
                  <span style={{ fontWeight: '400', color: '#6B7280' }}>
                    avg: {avgDelta > 0 ? '+' : ''}{avgDelta.toFixed(0)}px
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {items.map((m) => (
                    <div
                      key={m.idx}
                      onMouseEnter={() => {
                        setHoveredIndex(m.idx);
                        m.element.style.outline = '2px solid #F59E0B';
                      }}
                      onMouseLeave={() => {
                        setHoveredIndex(null);
                        m.element.style.outline = 'none';
                      }}
                      style={{
                        padding: '8px 10px',
                        background: getRowColor(m),
                        border: `1px solid ${getTextColor(m)}`,
                        borderRadius: '4px',
                        fontSize: '10px',
                        lineHeight: '1.5',
                        color: getTextColor(m),
                        cursor: 'pointer',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: '3px',
                        }}
                      >
                        <span style={{ fontWeight: '500', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {m.match ? '✓' : '✗'} {m.name}
                        </span>
                        <span style={{ fontFamily: 'monospace', fontSize: '9px', flexShrink: 0 }}>
                          P{m.pageNumber}
                        </span>
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '9px',
                          gap: '8px',
                        }}
                      >
                        <span>
                          Est: <strong>{m.estimatedPx}px</strong>
                        </span>
                        <span>
                          Act: <strong>{m.actualPx}px</strong>
                        </span>
                      </div>
                      {!m.match && (
                        <div style={{ marginTop: '2px', fontSize: '9px' }}>
                          Δ: <strong>{m.deltaPx > 0 ? '+' : ''}{m.deltaPx}px ({m.percentError}%)</strong>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer */}
      {measurements.length > 0 && (
        <div
          style={{
            padding: '10px 12px',
            background: '#F3F4F6',
            borderTop: '1px solid #E5E7EB',
            borderRadius: '0 0 8px 8px',
            fontSize: '11px',
            color: '#6B7280',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span>
            {Math.round((matchCount / measurements.length) * 100)}% match •{' '}
            {measurements.length} measured
          </span>
          <button
            type="button"
            onClick={exportData}
            style={{
              background: '#111827',
              color: '#F9FAFB',
              border: 'none',
              padding: '4px 8px',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '10px',
              fontWeight: '500',
            }}
          >
            Export JSON
          </button>
        </div>
      )}
    </div>
  );
}