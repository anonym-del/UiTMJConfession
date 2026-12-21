# Design system

The nighttime campus, waving ghost and illustrated aliases give the student community its own identity. The illustrations are fictional. No university seal, crest or official account is used.

## Tokens

`src/styles/tokens.css` contains the Tailwind theme and semantic CSS properties. Choose roles from the table when adding views. Components share the same surface, focus, selection and error states in both modes.

| Role      | Dark    | Light   |
| --------- | ------- | ------- |
| Page      | #0c0c13 | #f5f5fb |
| Card      | #16161f | #ffffff |
| Heading   | #f6f5ff | #201c37 |
| Body      | #dbdae8 | #3c3851 |
| Secondary | #a5a4bb | #635f76 |
| Accent    | #b397ff | #6731ce |
| Focus     | #ccafff | #6030ba |
| Danger    | #ff8ca3 | #b31848 |

- Plus Jakarta Sans is served locally as a Latin variable WOFF2. Body text is typically 14–16 px, with smaller secondary labels. System fonts handle emoji and missing glyphs.
- The spacing unit is 4 px. Controls use 14 px corners, cards use 20 px corners and filter badges use pill shapes. The primary action has a violet gradient and a restrained shadow.
- Short feedback uses 150 ms and panels use 240 ms. Motion handles card entry, content size, reaction counts and navigation. Both operating system and in-app reduced motion preferences suppress movement. Shimmer appears only during loading.
- Category icons and colours live in `src/constants/visuals.ts`. Each icon has a text label in the filters or an adjacent category name in the discovery panel.
- The background and avatar sprite are original generated illustrations converted to WebP. The ghost logo and paper plane are SVGs. The avatar background uses a 3 × 3 grid. Decorative images have no screen reader announcement.

## Layout

| Width            | Behavior                                                                                 |
| ---------------- | ---------------------------------------------------------------------------------------- |
| Below 640 px     | Compact cards, bottom sheets, safe-area padding and swipeable categories on narrow feeds |
| 640–767 px       | Wider card padding and anchored menus, with the mobile navigation retained               |
| 768–1023 px      | Icon rail and wider central feed                                                         |
| 1024–1199 px     | Icon rail, centre feed and discovery panel                                               |
| At least 1200 px | Labelled sidebar, primary writing action and three columns                               |

At narrow widths, the floating pen sits above the centre of the bottom bar. The category strip scrolls independently of the page. The header search collapses to an Explore shortcut. The composer uses 16 px inputs, a viewport resize hint and focus scroll margins for the on-screen keyboard.

## Accessibility checks for new components

Use native controls and labelled dialogs. Preserve keyboard order, visible focus, Escape dismissal, feedback independent of colour, readable long strings and system zoom. Translate new interface labels through `src/i18n/index.ts`. Recheck the narrowest viewport in both themes with translated labels and reduced motion enabled.
