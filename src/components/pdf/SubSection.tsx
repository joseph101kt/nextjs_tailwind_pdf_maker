// components/pdf/SubSection.tsx
'use client';

import type { ReactNode } from 'react';

interface SubSectionProps {
  children: ReactNode;
}

/**
 * SubSection — a nested break-inside: avoid block within a Section.
 *
 * Use when a Section contains multiple distinct sub-topics, each of which
 * should be kept together but where splitting between sub-topics is acceptable.
 *
 * Example structure:
 *   <Section>
 *     <SectionHeading level={2}>Functional Requirements</SectionHeading>
 *     <SubSection>
 *       <SectionHeading level={3}>User Authentication</SectionHeading>
 *       <Paragraph>...</Paragraph>
 *       <BulletList items={[...]} />
 *     </SubSection>
 *     <SubSection>
 *       <SectionHeading level={3}>Dashboard</SectionHeading>
 *       <Paragraph>...</Paragraph>
 *     </SubSection>
 *   </Section>
 *
 * In this example, the parent Section tries to stay whole. If the entire
 * Section is too tall, the browser may split between SubSections (acceptable)
 * but never within a SubSection (the avoid rule on SubSection prevents it).
 *
 * Space cost:
 *   marginTop: 16px — creates visual separation from the preceding element.
 *   No marginBottom — parent Section's gap or the next SubSection's marginTop
 *   handles the spacing below.
 *
 * Note on the parent Section:
 *   If a Section contains only SubSections, the Section-level break-inside: avoid
 *   will try to keep all SubSections together. This is usually desirable for
 *   short sections. For long sections with many SubSections, consider removing
 *   the parent Section wrapper and letting the SubSections stand alone.
 */
export function SubSection({ children }: SubSectionProps) {
  return (
    <div
      style={{
        breakInside: 'avoid',
        pageBreakInside: 'avoid',
        marginTop: '16px',
      }}
    >
      {children}
    </div>
  );
}