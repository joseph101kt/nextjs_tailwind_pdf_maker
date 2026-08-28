# PROJECT_BUILD_CONTEXT.md

## What this project is

A local Next.js tool for producing styled, printable A4 technical documents
(PRDs, proposals, architecture records, project reports). Documents are authored
as plain `.tsx` files. Printing is handled by the browser's built-in print
dialog (no Puppeteer, no react-pdf). Each document is a Next.js route.

**The core design principle:** Claude authors documents by composing a small
set of typed primitives. The theme system controls all visual decisions. The
space system (SPACE_SYSTEM.md) gives Claude the numbers it needs to reason
about what fits on a page without running the code.

---

## How it works end to end

1. A document file (`app/[name]/page.tsx`) imports primitives from
   `components/pdf/` and a theme from `styles/themes/`.
2. `<DocumentRoot theme={...}>` wraps the document. On mount it injects the
   theme's Google Fonts URL and `@page { size; margin }` CSS into `<head>`.
3. `<Page>` renders as an A4-sized card (794×1123px) on screen with padding
   equal to the margin. During print, globals.css strips that padding and the
   `@page` margin takes over.
4. Content components (`Section`, `Paragraph`, `BulletList`, etc.) read the
   active theme from React context via `useTheme()` and render with theme-
   defined fonts, sizes, colors, and spacing.
5. The Print button (`components/PrintButton.tsx`) calls `window.print()`.
   Chrome → Save as PDF → enable "Background graphics" in More Settings.

---

## File map

### Config

| File | What it does |
|---|---|
| `package.json` | Dependencies: Next 15, React 19, Tailwind v4 |
| `tsconfig.json` | Strict TypeScript. Path alias: `@/*` → project root |
| `next.config.ts` | Minimal — no custom config needed |
| `postcss.config.mjs` | Tailwind v4 via `@tailwindcss/postcss` |

### App shell

| File | What it does |
|---|---|
| `app/layout.tsx` | Root layout. No fonts loaded here — themes handle that. |
| `app/globals.css` | Tailwind v4 import + print base rules. Strips `.pdf-page` padding/margin/shadow during `@media print`. Sets `print-color-adjust: exact` on `*`. |
| `app/page.tsx` | Document index — lists all available documents with links. |

### Cross-document components

| File | What it does |
|---|---|
| `components/PrintButton.tsx` | Fixed bottom-right button, calls `window.print()`. Has `.no-print` class so it disappears in the output. |
| `components/pdf/DocumentRoot.tsx` | **Required root wrapper.** Injects Google Fonts + `@page` CSS into `<head>` via `useEffect`. Wraps with `ThemeProvider`. |
| `components/pdf/Page.tsx` | A4 card on screen (794×1123px + shadow). During print: padding 0, width 100%, break-after: page. Last Page gets break-after: avoid. |
| `components/pdf/Section.tsx` | `break-inside: avoid` block. `marginBottom: sectionGapPx`. The core pagination primitive — keeps its content together on one page. |
| `components/pdf/SubSection.tsx` | Nested `break-inside: avoid` block inside a Section. `marginTop: 16px`. Use for sub-topics that should stay together but can split from each other. |
| `components/pdf/SectionHeading.tsx` | h1–h4 with `break-after: avoid`. Heading is always attached to the following content — never orphaned at the bottom of a page. Reads typography tokens from theme. |
| `components/pdf/Paragraph.tsx` | `<p>` with `orphans: 3; widows: 3`. Supports `variant="body"` (default) or `variant="caption"`. |
| `components/pdf/BulletList.tsx` | Custom bullet list with accent-colored `•` markers. `items: ReactNode[]` — each item can be a string or JSX. `break-inside: avoid` on the whole list. |
| `components/pdf/NumberedList.tsx` | Same as BulletList but numbered. Supports `startAt` prop for continuing across sections. |
| `components/pdf/CodeBlock.tsx` | `<pre><code>` with theme code styles + light background. Optional `language` label top-right. `break-inside: avoid`. Children must be a plain string (template literal). |
| `components/pdf/Divider.tsx` | `<hr>` — 1px border-color line, 16px top/bottom margin. ~33px total height cost. |
| `components/pdf/PageBreak.tsx` | Zero-height div with `break-before: page`. Use sparingly — prefer closing a `<Page>` and opening a new one. |

### Theme system

| File | What it defines |
|---|---|
| `lib/theme-types.ts` | All TypeScript interfaces: `PdfTheme`, `FontConfig`, `PageConfig`, `TypographyToken`, `TypographyScale`, `ColorConfig`, `SpacingConfig`. The shape every theme must satisfy. |
| `lib/theme-context.tsx` | `ThemeProvider`, `useTheme()` hook, and resolver helpers: `resolveFontFamily()`, `resolveColor()`, `resolveTypographyStyle()`, `getPaperDimensionsPx()`, `mmToPx()`. Components import from here. |
| `styles/themes/technical.ts` | **Technical theme.** IBM Plex Sans + Mono. White background. Steel-blue accent. For PRDs, specs, architecture docs. Body: 15px/1.65lh ≈ 25px/line, ~82 chars/line. Section gap: 28px. |
| `styles/themes/editorial.ts` | **Editorial theme.** Fraunces (headings) + Inter (body) + JetBrains Mono. Off-white (#F6F3EC) background. Forest-green accent. For proposals, reports, client docs. Body: 15px/1.70lh ≈ 26px/line, ~85 chars/line. Section gap: 32px. |

```
export type PageMargin = number | {
  top: number; // keep this 10 mm smaller than the rest since the src/components/Section.tsx has a 10mm top padding (this is because when the page break happens due to overflow the section will come on the next page without any margin if we dont add it ) 
  right: number;
  bottom: number;
  left: number;
};
marginMm: PageMargin;
```

### Space and authoring reference

| File | What it defines |
|---|---|
| `SPACE_SYSTEM.md` | **Claude's authoring guide.** Paper dimensions in px at 96dpi, per-component height tables for both themes, text estimation formulas, annotation convention, page-break decision rules, nesting rules. Read this before writing any document. |

### Documents

Each document is a Next.js route at `app/[name]/page.tsx`. Document-specific
components live in `app/[name]/_components/`. Document data (content arrays,
metadata objects) lives in `app/[name]/_data/`.

| Path | What it is |
|---|---|
| `app/sample-prd/page.tsx` | Sample PRD for an analytics dashboard. Demonstrates all core components across 3 pages. Technical theme. |
| `app/hiring-proposal/page.tsx` | *(in progress)* Rich example document — Finding Roots recruitment platform proposal. |

---

## Theme system in depth

A theme is a plain TypeScript object satisfying `PdfTheme`. It defines:

- **`fonts`** — Google Fonts URL + CSS font-family strings for `display`, `body`, `mono` roles
- **`page`** — paper background color, margin in mm, paper size (A4 / Letter)
- **`colors`** — `ink`, `subInk`, `accent`, `border`, `codeBg`, `pageBg`
- **`typography`** — one `TypographyToken` per role: h1, h2, h3, h4, body, caption, code, label
- **`spacing`** — `sectionGapPx` (gap between top-level Sections)

Each `TypographyToken` has: `fontFamily` (role, not literal string), `fontSize`, `fontWeight`, `lineHeight`, `letterSpacing?`, `textTransform?`, `marginTop`, `marginBottom`, `color` (role).

Components convert tokens to CSS via helpers in `lib/theme-context.tsx`:
- `resolveFontFamily(fonts, role)` → CSS font-family string
- `resolveColor(colors, role)` → hex string
- `resolveTypographyStyle(token, fonts, colors)` → `CSSProperties` object ready to spread

**To create a new theme:** copy `styles/themes/technical.ts`, change the exported const name and every token value. Pass it to `<DocumentRoot theme={yourTheme}>`. All components update automatically.

---

## Print pipeline in depth

### On screen
`<Page>` is an A4 card (794×1123px) with `padding: ${marginMm}mm`. The grey
body background (`#d1d5db` in globals.css) creates the document-on-desk look.

### During print
1. `DocumentRoot.useEffect` has injected into `<head>`:
   ```css
   @page { size: A4 portrait; margin: 20mm; }
   ```
2. `globals.css @media print` strips `.pdf-page` of padding, margin, shadow,
   border-radius. Sets `width: 100%` and `break-after: page` on every Page.
   Sets `break-after: avoid` on the last Page.
3. The browser print engine reads `@page` from `<head>` (reliable), applies
   20mm margins, and the content fills the remaining 642×971px content area.
4. `break-inside: avoid` on Sections and SubSections prevents mid-section
   splits. `orphans: 3; widows: 3` on Paragraphs controls line-level splits.

### Why `@page` must be in `<head>`
Chrome's print pipeline reads `@page` rules from the CSSOM at a point where
only `<head>` stylesheets are guaranteed to be present. A `<style>` tag in
the document body may be parsed for normal rendering but missed by the print
pipeline, causing the browser's own default margins to override it. `DocumentRoot`
uses `useEffect` to inject into `document.head` after mount.

### Chrome print settings
- **Margins:** must be "None" or "Default" — if set to a specific value, it
  overrides the `@page` margin. "None" lets `@page` take full control.
- **Background graphics:** must be ON — without it, code block backgrounds
  and any colored regions are stripped.
- **Paper size:** must match the theme's `paperSize` (A4 or Letter).

---

## Authoring a new document

1. Create `app/[your-doc-name]/` folder.
2. If the document has reusable sub-components (e.g. a custom phase block, a
   metadata header), add them to `app/[your-doc-name]/_components/`.
3. If the document has data arrays (requirements, timeline items, etc.) that
   you want separated from the JSX, add them to `app/[your-doc-name]/_data/`.
4. Create `app/[your-doc-name]/page.tsx`:

```tsx
// app/my-doc/page.tsx
import PrintButton from '@/components/PrintButton';
import { DocumentRoot } from '@/components/pdf/DocumentRoot';
import { Page } from '@/components/pdf/Page';
import { Section } from '@/components/pdf/Section';
import { SectionHeading } from '@/components/pdf/SectionHeading';
import { Paragraph } from '@/components/pdf/Paragraph';
import { technicalTheme } from '@/styles/themes/technical';

export default function MyDocPage() {
  return (
    <>
      <main className="min-h-screen py-10 print:py-0 print:min-h-0">
        <DocumentRoot theme={technicalTheme}>

          {/* PAGE 1 — capacity: 971px */}
          <Page>
            <Section>
              {/* h1: ~49px → used: 49 | left: 922 */}
              <SectionHeading level={1}>Document Title</SectionHeading>
              {/* paragraph ~2 lines = ~62px → used: 111 | left: 860 */}
              <Paragraph>Introduction paragraph here.</Paragraph>
            </Section>
          </Page>

        </DocumentRoot>
      </main>
      <PrintButton />
    </>
  );
}
```

5. Add the document to `app/page.tsx`'s `DOCUMENTS` array so it appears in
   the index.
6. Read `SPACE_SYSTEM.md` and annotate every component with height estimates
   as you add content. The annotation convention is defined there.

---

## What is not yet built

| Feature | Status | Notes |
|---|---|---|
| Tables | Deferred | Most complex pagination case — planned as a later addition |
| Headers / footers | Deferred | Requires `@page { @top-center {} }` CSS, limited browser support |
| Multi-column sections | Deferred | CSS columns + print = reliable pain |
| Aside / callout boxes | Deferred | Not needed for technical docs |

---

## Key decisions and why

**Print CSS over Puppeteer or react-pdf**
Puppeteer adds infra; react-pdf is a separate rendering tree with no standard
CSS or Tailwind. Print CSS keeps the authoring surface as close to normal HTML
as possible — Claude can write and understand it, and the browser handles the
actual pagination.

**Explicit `<Page>` containers**
Rather than one long scrollable document where the browser decides page breaks,
each `<Page>` is explicitly scoped. Claude uses height annotations to decide
when to start a new `<Page>`. This makes pagination decisions visible in the
source code and means what you see on screen matches the print output page-for-page.

**Theme as a typed object, not CSS variables**
CSS variable themes are easy to set up but opaque to Claude — it can't reason
about what `--color-accent` is without reading the CSS. A typed TypeScript
object with named fields and inline comments is directly readable, and
`resolveTypographyStyle()` converts tokens to CSS at render time.

**`@page` injected into `<head>` via `useEffect`**
Chrome's print pipeline reads `@page` from `<head>` stylesheets reliably.
A `<style>` tag in the document body may be missed by the print pipeline,
causing default browser margins to override the declared ones.

**Space annotation convention**
Claude has no runtime to measure rendered heights. The annotation convention
(`{/* h2: ~35px → used: 253 | left: 718 */}`) makes the height budget visible
in the source code, letting Claude reason about page capacity without executing
the code. The numbers come from the lookup tables in SPACE_SYSTEM.md.