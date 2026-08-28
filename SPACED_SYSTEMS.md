# SPACE_SYSTEM.md — PDF Layout Space Reference

This file is the single source of truth for how Claude reasons about vertical
space when authoring document `.tsx` files. Read this before writing or editing
any document. Every component you place has a known pixel cost — track it as
you go.

---

## Paper Dimensions (at 96 DPI, the CSS standard)

| Paper  | Total px (W × H)  | Margin (20mm = 75.6px/side) | **Usable content area**     |
|--------|-------------------|-----------------------------|-----------------------------|
| A4     | 794 × 1123        | 75.6px each side            | **642 × 971 px**            |
| Letter | 816 × 1056        | 75.6px each side            | **665 × 905 px**            |

**Default: A4. Available height per page = 971 px.**

**The margin is baked into the Page component's padding.** The `Page` component
renders with `padding: ${theme.page.marginMm}mm`, which becomes the actual
document margin both on screen and in print. The `@page` CSS is hardcoded to
`margin: 0` so there's no double-margin. WYSIWYG: what you see on screen = what prints.

---

## Component Height Reference

Heights are calculated as: `fontSize × lineHeight + marginBottom`.
These values are for the **technical theme** (the default). See the per-theme
section below for editorial theme values.

### Technical Theme — Component Heights

| Component                     | Height (px) | Notes                                             |
|-------------------------------|-------------|---------------------------------------------------|
| `<SectionHeading level={1} />` | **~49 px**  | 32px × 1.15 lh = 36.8px + 12px mb                |
| `<SectionHeading level={2} />` | **~35 px**  | 22px × 1.2 lh = 26.4px + 8px mb                  |
| `<SectionHeading level={3} />` | **~28 px**  | 17px × 1.25 lh = 21.3px + 6px mb                 |
| `<SectionHeading level={4} />` | **~21 px**  | 11px × 1.3 lh = 14.3px + 4px mb (uppercase mono) |
| `<Paragraph>` — per line      | **~25 px**  | 15px × 1.65 = 24.75px                            |
| `<Paragraph>` — margin below  | **+12 px**  | Added once, after last line                       |
| `<BulletList>` — per item     | **~29 px**  | 25px/line + 4px gap (short items, 1 line)        |
| `<NumberedList>` — per item   | **~29 px**  | Same as BulletList                                |
| `<CodeBlock>` — per line      | **~21 px**  | 13px × 1.6 = 20.8px                               |
| `<CodeBlock>` — fixed overhead| **+48 px**  | 16px padding top/bottom + 16px margin-bottom      |
| `<Divider />`                 | **~33 px**  | 1px line + 16px mt + 16px mb                      |
| `<Section>` — margin below    | **+28 px**  | `sectionGapPx` from theme spacing                 |
| `<SubSection>` — margin above | **+16 px**  | Fixed top margin within a section                 |

### Editorial Theme — Differences Only

| Component                     | Height (px) | Delta vs Technical |
|-------------------------------|-------------|---------------------|
| `<SectionHeading level={1} />` | **~52 px**  | +3px (34px font)    |
| `<SectionHeading level={2} />` | **~37 px**  | +2px                |
| `<Paragraph>` — per line      | **~26 px**  | +1px (1.7 lh)       |
| `<Section>` — margin below    | **+32 px**  | +4px (sectionGapPx) |

---

## Text Estimation Formula

For any text-based component, estimate height as:

```
charsPerLine  = floor(contentWidthPx / (fontSizePx × charWidthRatio))
linesRequired = ceil(text.length / charsPerLine)
height        = linesRequired × lineHeightPx + marginBottomPx
```

### Char Width Ratios (average across alphanumeric characters)

| Font           | Ratio  | At 15px body / 642px content width |
|----------------|--------|-------------------------------------|
| IBM Plex Sans  | 0.52×  | ~82 chars/line                      |
| Inter          | 0.50×  | ~85 chars/line                      |
| Fraunces       | 0.56×  | ~76 chars/line (headings only)      |
| IBM Plex Mono  | 0.60×  | ~55 chars/line at 13px              |
| JetBrains Mono | 0.60×  | ~55 chars/line at 13px              |

### Quick Paragraph Estimate (technical theme, body text)

| Text length | Lines | Height (incl. mb) |
|-------------|-------|-------------------|
| 80 chars    | 1     | ~37 px            |
| 165 chars   | 2     | ~62 px            |
| 246 chars   | 3     | ~87 px            |
| 328 chars   | 4     | ~112 px           |
| 410 chars   | 5     | ~137 px           |

---

## Annotation Convention

Every document `.tsx` file uses `{/* */}` comments to track cumulative height.
Write them as you place components. Format:

```tsx
<Page>
  {/* PAGE 1 — capacity: 971px */}

  <Section>
    {/* h1: ~49px → used: 49 | left: 922 */}
    <SectionHeading level={1}>Document Title</SectionHeading>

    {/* paragraph ~2 lines = ~62px → used: 111 | left: 860 */}
    <Paragraph>
      Short intro paragraph with about 140 chars of text here, which
      wraps to roughly two lines at the standard body width.
    </Paragraph>
  </Section>
  {/* section gap: +28px → used: 139 | left: 832 */}

  <Section>
    {/* h2: ~35px → used: 174 | left: 797 */}
    <SectionHeading level={2}>Overview</SectionHeading>
    ...
  </Section>
</Page>
```

**Track `used` and `left` after every component. When `left` drops below ~80px,
close the current `<Page>` and open a new one.**

---

## Page Break Decision Rules

1. **Safe buffer:** Leave at least **80px** at the bottom of each page.
   A Section that won't fit should start on the next page.

2. **`break-inside: avoid` on `<Section>` and `<SubSection>`:**
   The browser will move the entire section to the next page if it doesn't fit.
   This leaves a gap at the bottom. _This is expected and correct_ — it prevents
   mid-section splits. Pre-empt it by estimating and breaking early.

3. **`break-after: avoid` on headings:**
   `SectionHeading` components never appear alone at the bottom of a page.
   The browser keeps them attached to the next content block. Account for at
   least one paragraph after every heading when estimating available space.

4. **`orphans: 3 / widows: 3` on `<Paragraph>`:**
   At least 3 lines must appear before and after any paragraph page break.
   For paragraphs shorter than 6 lines, the browser will keep them whole.
   For estimates, treat paragraphs ≤ 5 lines as `break-inside: avoid`.

5. **Explicit `<PageBreak />`:**
   Use inside a `<Page>` to force a page break mid-flow. Rare — prefer closing
   the `<Page>` and opening a new one. `<PageBreak />` is useful when you need
   a break inside a Section that is otherwise `break-inside: avoid`.

---

## Component Nesting Rules

```
<DocumentRoot theme={...}>        ← required root, sets context + injects CSS
  <Page>                          ← one A4 card on screen, one page in print
    <Section>                     ← break-inside: avoid; marginBottom: sectionGapPx
      <SectionHeading level={1|2|3|4} />
      <Paragraph />
      <BulletList items={[...]} />
      <NumberedList items={[...]} />
      <CodeBlock language="ts">{`...`}</CodeBlock>
      <Divider />
      <SubSection>                ← nested break-inside: avoid; marginTop: 16px
        <SectionHeading level={3|4} />
        <Paragraph />
      </SubSection>
    </Section>
    <PageBreak />                 ← explicit break (use sparingly)
  </Page>
  <Page>
    ...
  </Page>
</DocumentRoot>
```

### What is NOT in core (implement later if needed)
- Tables
- Headers and footers
- Multi-column sections
- Aside / callout boxes

---

## Switching Paper Size

Change `paperSize` in the theme to `'Letter'` and update all height budgets:
- Letter usable height: **905px** (instead of 971px)
- Letter usable width: **665px** (instead of 642px)
- Chars/line at 15px Inter on Letter: **~88** (instead of ~85)

---

## Switching Themes

Import a different theme and pass it to `<DocumentRoot theme={...}>`.
Recheck height annotations — font sizes and `sectionGapPx` differ per theme.
The component API is identical across all themes.

```tsx
// documents/my-doc.tsx
import { editorialTheme } from '@/styles/themes/editorial';

export default function MyDoc() {
  return (
    <DocumentRoot theme={editorialTheme}>
      ...
    </DocumentRoot>
  );
}
```