// app/layout.tsx
import type { Metadata } from 'next';
import './globals.css';
import { MeasurementOverlay } from '@/src/components/MeasurementOverlay';

// Fonts are NOT loaded here. Each theme defines its own Google Fonts URL
// and DocumentRoot injects it at runtime. This keeps the layout theme-agnostic.

export const metadata: Metadata = {
  title: 'PDF Builder',
  description: 'Styled PDF document builder',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <MeasurementOverlay />
      </body>
    </html>
  );
}