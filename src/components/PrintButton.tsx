// components/PrintButton.tsx
'use client';

// This is the only interactive element in the system.
// It calls window.print() which triggers the browser print dialog.
// Chrome → "Save as PDF" produces the best output: respects @page margins,
// break-inside: avoid, orphans/widows, and background colors (if "Background
// graphics" is enabled in More Settings).

export default function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print"
      aria-label="Print or save as PDF"
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        padding: '10px 20px',
        background: '#111827',
        color: '#F9FAFB',
        border: 'none',
        borderRadius: '8px',
        fontSize: '13px',
        fontWeight: '500',
        cursor: 'pointer',
        boxShadow: '0 4px 16px rgba(0,0,0,0.35)',
        letterSpacing: '0.01em',
        zIndex: 1000,
      }}
    >
      Print / Save PDF
    </button>
  );
}