// src/lib/use-measure-component.ts
'use client';

import { useEffect, useRef } from 'react';

/**
 * useMeasureComponent — measures the actual rendered height of a component
 * and logs it for comparison against space-metrics.ts estimates.
 *
 * Usage:
 *   const ref = useMeasureComponent('Paragraph (body, 100 chars)', 37);
 *   return <div ref={ref}><p>Your text here</p></div>;
 *
 * The hook:
 *   1. Waits for the element to render
 *   2. Measures its actual offsetHeight (including margin)
 *   3. Stores result for visual display via MeasurementOverlay component
 */

export interface MeasurementResult {
  name: string;
  estimatedPx: number;
  actualPx: number;
  deltaPx: number;
  percentError: number;
  match: boolean; // within ±2px tolerance
}

let measurements: MeasurementResult[] = [];

export function useMeasureComponent(
  componentName: string,
  estimatedHeightPx: number,
): React.RefObject<HTMLDivElement | null> {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    // Use requestAnimationFrame to ensure layout has completed
    const frameId = requestAnimationFrame(() => {
      const element = ref.current;
      if (!element) return;

      const actualPx = element.offsetHeight;
      const deltaPx = actualPx - estimatedHeightPx;
      const percentError = ((deltaPx / estimatedHeightPx) * 100).toFixed(1);
      const match = Math.abs(deltaPx) <= 2; // within tolerance

      const result: MeasurementResult = {
        name: componentName,
        estimatedPx: estimatedHeightPx,
        actualPx,
        deltaPx,
        percentError: parseFloat(percentError),
        match,
      };

      measurements.push(result);

      // Log to console
      const status = match ? '✓' : '✗';
      const color = match ? 'color: green' : 'color: red';

      console.log(
        `%c${status} MEASURED: ${componentName}`,
        color,
        `→ actual: ${actualPx}px, estimated: ${estimatedHeightPx}px, delta: ${deltaPx > 0 ? '+' : ''}${deltaPx}px (${percentError}%)`,
      );
    });

    return () => cancelAnimationFrame(frameId);
  }, [componentName, estimatedHeightPx]);

  return ref;
}

/**
 * Get all measurements taken so far.
 */
export function getAllMeasurements(): readonly MeasurementResult[] {
  return Object.freeze([...measurements]);
}

/**
 * Call this in the browser console to get a summary of all measurements
 * taken on the current page.
 */
export function getMeasurementSummary(): void {
  if (measurements.length === 0) {
    console.log('No measurements yet. Render components with useMeasureComponent.');
    return;
  }

  console.log('\n=== MEASUREMENT SUMMARY ===\n');

  // Group by component type
  const grouped: Record<string, MeasurementResult[]> = {};
  measurements.forEach((m) => {
    const parts = m.name.split('(');
    const type = parts[0] !== undefined ? parts[0].trim() : 'Unknown';
    if (!grouped[type]) grouped[type] = [];
    grouped[type].push(m);
  });

  Object.entries(grouped).forEach(([type, results]) => {
    const avgDelta = results.reduce((sum, m) => sum + m.deltaPx, 0) / results.length;

    console.log(`${type}:`);
    results.forEach((m) => {
      const status = m.match ? '✓' : '✗';
      console.log(
        `  ${status} ${m.name}: actual ${m.actualPx}px (est ${m.estimatedPx}px, ${m.deltaPx > 0 ? '+' : ''}${m.deltaPx}px)`,
      );
    });
    console.log(`  Average delta: ${avgDelta > 0 ? '+' : ''}${avgDelta.toFixed(1)}px\n`);
  });

  // Largest errors
  const errors = measurements.filter((m) => !m.match).sort((a, b) => Math.abs(b.deltaPx) - Math.abs(a.deltaPx));
  if (errors.length > 0) {
    console.log('⚠️  LARGEST ERRORS:');
    errors.slice(0, 5).forEach((m) => {
      console.log(`  ${m.name}: ${m.deltaPx > 0 ? '+' : ''}${m.deltaPx}px (${m.percentError}% off)`);
    });
  }

  console.log(`\nTotal components measured: ${measurements.length}`);
  console.log(`Matches (±2px): ${measurements.filter((m) => m.match).length}`);
  console.log(`Errors: ${errors.length}`);
}

/**
 * Reset all measurements.
 */
export function resetMeasurements(): void {
  measurements = [];
  console.log('Measurements reset.');
}

// Expose on window for console access
declare global {
  interface Window {
    __getMeasurementSummary: () => void;
    __resetMeasurements: () => void;
    __getAllMeasurements: () => readonly MeasurementResult[];
  }
}

if (typeof globalThis !== 'undefined' && 'window' in globalThis) {
  const w = globalThis.window as Window;
  w.__getMeasurementSummary = getMeasurementSummary;
  w.__resetMeasurements = resetMeasurements;
  w.__getAllMeasurements = getAllMeasurements;
}