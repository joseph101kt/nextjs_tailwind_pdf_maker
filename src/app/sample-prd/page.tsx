// app/sample-prd/page.tsx

/**
 * Sample PRD — Analytics Dashboard Feature
 *
 * This document demonstrates all PDF components with realistic content.
 * Space annotations track cumulative height per page using the format:
 *
 *   {/* ComponentName: ~Npx → used: N | left: N *\/}
 *
 * These annotations are for Claude's benefit when editing or extending this
 * document. See SPACE_SYSTEM.md for the complete estimation reference.
 *
 * Page budget (technical theme, A4, 20mm margin): 971px per page.
 * Buffer rule: stop adding content when "left" drops below 80px.
 */

import PrintButton from '@/src/components/PrintButton';
import { DocumentRoot } from '@/src/components/pdf/DocumentRoot';
import { Page } from '@/src/components/pdf/Page';
import { Section } from '@/src/components/pdf/Section';
import { SubSection } from '@/src/components/pdf/SubSection';
import { SectionHeading } from '@/src/components/pdf/SectionHeading';
import { Paragraph } from '@/src/components/pdf/Paragraph';
import { BulletList } from '@/src/components/pdf/BulletList';
import { NumberedList } from '@/src/components/pdf/NumberedList';
import { CodeBlock } from '@/src/components/pdf/CodeBlock';
import { Divider } from '@/src/components/pdf/Divider';
import { technicalTheme } from '@/src/styles/themes/technical';
import { MeasurementOverlay } from '@/src/components/MeasurementOverlay';

export default function SamplePrdPage() {
  return (
    <>
      <main className="min-h-screen py-10 print:py-0 print:min-h-0">
        <DocumentRoot theme={technicalTheme}>

          {/* ═══════════════════════════════════════════════════════════════════
              PAGE 1 — capacity: 971px
              ═══════════════════════════════════════════════════════════════════ */}
          <Page>

            <Section>
              {/* h4 label: ~21px → used: 21 | left: 950 */}
              <SectionHeading level={4}>Product Requirements Document</SectionHeading>

              {/* h1: ~49px → used: 70 | left: 901 */}
              <SectionHeading level={1}>Analytics Dashboard</SectionHeading>

              {/* paragraph ~3 lines (230 chars) = ~87px → used: 157 | left: 814 */}
              <Paragraph>
                This document specifies requirements for a real-time analytics dashboard
                to be added to the platform in Q3. It covers functional requirements,
                technical constraints, data model changes, and the phased delivery plan.
                Audience: engineering, product, and QA.
              </Paragraph>
            </Section>
            {/* section gap: +28px → used: 185 | left: 786 */}

            <Divider />
            {/* divider: ~33px → used: 218 | left: 753 */}

            <Section>
              {/* h2: ~35px → used: 253 | left: 718 */}
              <SectionHeading level={2}>1. Overview</SectionHeading>

              {/* paragraph ~4 lines (340 chars) = ~112px → used: 365 | left: 606 */}
              <Paragraph>
                The current platform surfaces raw event counts in a legacy table view
                that requires manual export to spreadsheets for any trend analysis.
                Users — primarily team leads and account managers — have requested in-app
                visibility into key metrics without leaving the product. The analytics
                dashboard addresses this directly.
              </Paragraph>

              <SubSection>
                {/* subsection marginTop: +16px → used: 381 | left: 590 */}
                {/* h3: ~28px → used: 409 | left: 562 */}
                <SectionHeading level={3}>Goals</SectionHeading>

                {/* bullet list 3 items × ~29px + 12px = ~99px → used: 508 | left: 463 */}
                <BulletList
                  items={[
                    'Surface the five most-requested metrics (DAU, retention, conversion, error rate, latency P95) in a single screen.',
                    'Reduce the median time to insight from current ~25 minutes (export + spreadsheet) to under 2 minutes in-app.',
                    'Establish a data pipeline foundation that future metrics can slot into without re-architecting.',
                  ]}
                />
              </SubSection>

              <SubSection>
                {/* subsection marginTop: +16px → used: 524 | left: 447 */}
                {/* h3: ~28px → used: 552 | left: 419 */}
                <SectionHeading level={3}>Non-Goals</SectionHeading>

                {/* bullet list 3 items × ~29px + 12px = ~99px → used: 651 | left: 320 */}
                <BulletList
                  items={[
                    'Custom report builder or ad-hoc query interface — deferred to a future release.',
                    'Data export (CSV, PDF) — the existing export flow remains unchanged for now.',
                    'White-labelling or per-tenant metric configuration.',
                  ]}
                />
              </SubSection>
            </Section>
            {/* section gap: +28px → used: 679 | left: 292 */}

            <Section>
              {/* h2: ~35px → used: 714 | left: 257 */}
              <SectionHeading level={2}>2. Background and Context</SectionHeading>

              {/* paragraph ~4 lines (320 chars) = ~112px → used: 826 | left: 145 */}
              <Paragraph>
                User research conducted in May identified analytics as the top requested
                capability gap. Fourteen interviewed users described the current export
                workflow as a &quot;blocking friction point&quot; for weekly reviews. Competitive
                analysis shows that three of the four closest competitors ship embedded
                dashboards.
              </Paragraph>

              {/* paragraph ~2 lines (165 chars) = ~62px → used: 888 | left: 83 */}
              <Paragraph>
                This feature is scoped to the standard tier and above. The free tier
                continues to receive the existing table view only.
              </Paragraph>
            </Section>
            {/* section gap: +28px → used: 916 | left: 55 — close page, 55px < 80px buffer */}

          </Page>

          {/* ═══════════════════════════════════════════════════════════════════
              PAGE 2 — capacity: 971px
              ═══════════════════════════════════════════════════════════════════ */}
          <Page>

            <Section>
              {/* h2: ~35px → used: 35 | left: 936 */}
              <SectionHeading level={2}>3. Functional Requirements</SectionHeading>

              <SubSection>
                {/* subsection marginTop: +16px → used: 51 | left: 920 */}
                {/* h3: ~28px → used: 79 | left: 892 */}
                <SectionHeading level={3}>3.1 Metric Cards</SectionHeading>

                {/* paragraph ~2 lines = ~62px → used: 141 | left: 830 */}
                <Paragraph>
                  The dashboard header row displays five metric cards. Each card shows
                  the current period value, the delta from the previous period, and a
                  sparkline of the last 30 data points.
                </Paragraph>

                {/* bullet list 4 items × ~29px + 12px = ~128px → used: 269 | left: 702 */}
                <BulletList
                  items={[
                    <><strong>DAU</strong> — daily active users, deduplicated by user ID within the UTC day.</>,
                    <><strong>7-day retention</strong> — users active in the current week who were also active in the prior week.</>,
                    <><strong>Conversion rate</strong> — completions of the primary goal event divided by unique sessions.</>,
                    <><strong>P95 latency</strong> — 95th-percentile server response time in milliseconds, sampled from the API gateway logs.</>,
                  ]}
                />
              </SubSection>

              <SubSection>
                {/* subsection marginTop: +16px → used: 285 | left: 686 */}
                {/* h3: ~28px → used: 313 | left: 658 */}
                <SectionHeading level={3}>3.2 Time Range Controls</SectionHeading>

                {/* paragraph ~2 lines = ~62px → used: 375 | left: 596 */}
                <Paragraph>
                  Users can select a time range from a preset picker (Last 7 days,
                  Last 30 days, Last 90 days) or enter a custom date range. Selecting
                  a range updates all metric cards and the chart simultaneously.
                </Paragraph>

                {/* bullet list 2 items × ~29px + 12px = ~70px → used: 445 | left: 526 */}
                <BulletList
                  items={[
                    'Custom range limited to a maximum of 365 days. Requests for longer ranges show an explanatory error.',
                    'Date picker is keyboard accessible and WCAG AA compliant.',
                  ]}
                />
              </SubSection>

              <SubSection>
                {/* subsection marginTop: +16px → used: 461 | left: 510 */}
                {/* h3: ~28px → used: 489 | left: 482 */}
                <SectionHeading level={3}>3.3 Chart View</SectionHeading>

                {/* paragraph ~2 lines = ~62px → used: 551 | left: 420 */}
                <Paragraph>
                  Below the metric cards, a single line chart renders the selected
                  metric over time. Users switch between metrics by clicking the
                  corresponding card. The chart is not interactive for MVP — no hover
                  tooltips, no zoom.
                </Paragraph>
              </SubSection>
            </Section>
            {/* section gap: +28px → used: 579 | left: 392 */}

            <Section>
              {/* h2: ~35px → used: 614 | left: 357 */}
              <SectionHeading level={2}>4. Technical Constraints</SectionHeading>

              {/* paragraph ~2 lines = ~62px → used: 676 | left: 295 */}
              <Paragraph>
                The following constraints are non-negotiable for this release. Any
                proposal that violates these must be escalated to the engineering lead
                before implementation begins.
              </Paragraph>

              {/* numbered list 4 items × ~29px + 12px = ~128px → used: 804 | left: 167 */}
              <NumberedList
                items={[
                  'Dashboard queries must resolve in under 500ms at P95 for datasets up to 10 million events.',
                  'All analytics data must be stored in the existing PostgreSQL cluster — no new infrastructure for MVP.',
                  'The feature flag analytics_dashboard must gate the entire feature. No dashboard code runs without it.',
                  'No personally identifiable information may appear in dashboard displays. Metrics are aggregate only.',
                ]}
              />
            </Section>
            {/* section gap: +28px → used: 832 | left: 139 */}

          </Page>

          {/* ═══════════════════════════════════════════════════════════════════
              PAGE 3 — capacity: 971px
              ═══════════════════════════════════════════════════════════════════ */}
          <Page>

            <Section>
              {/* h2: ~35px → used: 35 | left: 936 */}
              <SectionHeading level={2}>5. Data Model Changes</SectionHeading>

              {/* paragraph ~2 lines = ~62px → used: 97 | left: 874 */}
              <Paragraph>
                Two new tables are required. Both are append-only. No existing tables
                are modified. Migration is reversible by dropping both tables.
              </Paragraph>

              <SubSection>
                {/* subsection marginTop: +16px → used: 113 | left: 858 */}
                {/* h3: ~28px → used: 141 | left: 830 */}
                <SectionHeading level={3}>analytics_events</SectionHeading>

                {/* code block 10 lines × 21 + 48 = ~258px → used: 399 | left: 572 */}
                <CodeBlock language="sql">{`
CREATE TABLE analytics_events (
  id          BIGSERIAL PRIMARY KEY,
  tenant_id   UUID        NOT NULL REFERENCES tenants(id),
  event_type  TEXT        NOT NULL,
  user_id     UUID,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  metadata    JSONB       NOT NULL DEFAULT '{}'
);

CREATE INDEX ON analytics_events (tenant_id, occurred_at DESC);
CREATE INDEX ON analytics_events (tenant_id, event_type, occurred_at DESC);
                `}</CodeBlock>
              </SubSection>

              <SubSection>
                {/* subsection marginTop: +16px → used: 415 | left: 556 */}
                {/* h3: ~28px → used: 443 | left: 528 */}
                <SectionHeading level={3}>analytics_daily_rollups</SectionHeading>

                {/* paragraph ~2 lines = ~62px → used: 505 | left: 466 */}
                <Paragraph>
                  Pre-aggregated daily summaries computed by a background job at 01:00 UTC.
                  Dashboard queries read from this table, not raw events, to meet the
                  500ms P95 latency target.
                </Paragraph>

                {/* code block 7 lines × 21 + 48 = ~195px → used: 700 | left: 271 */}
                <CodeBlock language="sql">{`
CREATE TABLE analytics_daily_rollups (
  tenant_id   UUID  NOT NULL REFERENCES tenants(id),
  metric_key  TEXT  NOT NULL,
  date        DATE  NOT NULL,
  value       NUMERIC(14, 4) NOT NULL,
  PRIMARY KEY (tenant_id, metric_key, date)
);
                `}</CodeBlock>
              </SubSection>
            </Section>
            {/* section gap: +28px → used: 728 | left: 243 */}

            <Section>
              {/* h2: ~35px → used: 763 | left: 208 */}
              <SectionHeading level={2}>6. Delivery Plan</SectionHeading>

              {/* paragraph ~1 line = ~37px → used: 800 | left: 171 */}
              <Paragraph>
                Three milestones, each independently deployable behind the feature flag.
              </Paragraph>

              {/* numbered list 3 items × ~29px + 12px = ~99px → used: 899 | left: 72 */}
              <NumberedList
                items={[
                  <><strong>M1 — Data pipeline (2 weeks):</strong> Schema migration, event ingestion endpoint, daily rollup job, feature flag plumbing.</>,
                  <><strong>M2 — Dashboard UI (2 weeks):</strong> Metric cards, time range picker, chart view connected to fixture data.</>,
                  <><strong>M3 — Wire-up and QA (1 week):</strong> Live data connection, P95 performance test, accessibility audit.</>,
                ]}
              />
            </Section>
            {/* section gap: +28px → used: 927 | left: 44 — end of document */}
                
          </Page>

        </DocumentRoot>
      </main>
      <PrintButton />
    </>
  );
}