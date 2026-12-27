# Changelog

All notable changes to Pance are documented here. The format follows [Keep a Changelog](https://keepachangelog.com) and the project uses [Semantic Versioning](https://semver.org).

## [Unreleased]

### Added
- **`iconOnly` on `SegmentedControl` and `ThemeToggle`**: shows only the icons, for a header or a tight toolbar. Each option keeps its label as its accessible name and as the browser tooltip.
- **Docs: Accessibility page**: a new page under Foundations (EN/ES) with the visible focus ring and its contrast in the four modes, `SkipLink`, `VisuallyHidden`, `useAnnounce`, `CloseButton` and forced colours, each with a live sample.
- **Docs: one View menu**: density, brand, more contrast and text direction are laid out in one menu in the header, at every width. On narrow screens the menu also holds theme and language, and the bar gains search.
- **`pnpm test:docssite`**: fails when a page section is missing from the search, when the Color page or the chart palette repeat a colour by hand, or when the template preview ignores a choice of the View menu.
- **`pnpm test:fit`**: opens every page of the docs in English and Spanish at 360 and 390 px and fails when something runs off the screen, when a Spanish page writes a number the English way, keeps a built-in text of the library in English, when a name reads "[object Object]", or when the line next to "Open source" is cut at any width from 1280 to 1920 px.
- **More names for screen readers can be translated** in the `PanceProvider` labels: `stepCompleted` and `stepError` (`Steps`), `pinCode` and `pinDigit` (`PinInput`), and `statusOnline`, `statusAway`, `statusBusy` and `statusOffline` (`Avatar`). They were fixed in English unless each use passed its own, which still wins. `ToastStack` now takes its name from `notifications`.
- **Chart summaries can be translated**: seven new strings in `PanceProvider` labels (`chartCategories`, `chartHighest`, `chartPolarity`, `chartPoints`, `chartAxes`, `chartFlows`, `chartRows`) hold what a chart tells screen readers before its values. They were fixed in English.
- **`pnpm lint:tokens`** fails when a colour class does not exist in the theme, which Tailwind skips without a warning.

### Changed
- **Numbers that components write follow `labels.locale`**, like dates already did, and no longer the language of the browser: chart axes, legends, tables and summaries, `Meter`, `MetricCard`, `Delta`, `Sparkline` and the file sizes of `FileDropzone`. With the default labels they read in English; set `locale` in the `PanceProvider` labels for any other language. Your own `format` still wins.
- **Docs: Color and Data visualization read the tokens**: roles, surfaces, contrast ratios, chart series and status colours show the values of the current theme, contrast and brand. The Color page gains the indigo ramp and the Secondary role, and the chart form guide the funnel, radar, Sankey and stage bars.
- **Docs: Contrast page** shows the ratios of the brand you have chosen.
- **Docs: home** names the three npm packages, high contrast, the newest charts and the templates, and links the MCP server and the decision records.
- **Docs: search** finds every section of every page.
- `docs/figma.md` and `docs/figma-community.md` describe the 1.7.0 library, and `pnpm test:figures` checks their counts.

### Fixed
- **`ScatterChart`** takes the width of its column. It held 600 px open while it was measured, so on a phone it pushed the page past the edge of the screen.
- **`StageBarChart`**: a long stage no longer widens its row past the card.
- **`Calendar` and the date pickers**: when there is less room than seven full days, the days share it instead of running out of their box. With room, nothing changes.
- **`Pagination`** wraps onto a second line when its buttons do not fit.
- **Docs: names for screen readers** on Spanish pages are in Spanish (steps, PIN boxes, avatar status, notifications), and the collapsing breadcrumb no longer reads "[object Object]".
- **Docs: phones**: the live cards, and the examples of selection, tables, layout, spacing, content, forms and charts that did not fit at 360 px, now do.
- **`Link` and the Today and Clear buttons of the date pickers** use the link colour. They named a class that does not exist, so they kept the colour of the text around them.
- **`MetricCard`**: on a narrow card the trend line shrinks instead of running past the padding.
- **`LineChart` and `BarChart`**: on a narrow chart the last label no longer touches the one before it.
- **`DropdownMenu`, `ContextMenu`, `Select`, `Combobox`, `TagInput` and `CommandPalette`**: a pointer resting where the list opens no longer takes the active option from the keyboard. Moving it still does.
- **Docs: release notes** stay readable under the pointer in dark, and the version label follows the theme. Other hovers and focus rings of the docs that used a fixed step of the palette follow it too.
- **Docs: header search** has the same border as the other controls of the header.
- **Docs: contrast** of the main figure's label in Data visualization, the inline message icons and the anti-pattern marks.
- **Docs: Spanish** pages write every number the Spanish way, release notes, charts and metric cards included, and the line next to "Open source" shows whole or not at all.
- **`Tooltip`** stays hidden while the menu or popover opened by its button is showing, instead of sitting on top of it.
- **Docs: header** no longer runs off the screen at 1280 and 1024 px, and each page has one `h1`.
- **Docs: template preview** follows density, brand and text direction without a reload.

## [1.7.0] - 2026-12-26

The mature release that follows the State of Design Systems 2026 audit: visible accessibility, base components, charts, page templates and token modes for density and brand, all from one source in code, docs and Figma. Nothing is removed and no API changes in a way that breaks; `RangeSlider` is deprecated and keeps working.

### Added

#### Accessibility (block 1)
- **`SkipLink`**: a link that stays hidden until the first Tab and jumps past the header to the main content (WCAG 2.4.1). It defaults to `#main`, shows on focus, and Enter moves focus to the target so the next Tab continues inside the main content. New string `skipToContent` in `PanceProvider` labels. The docs site uses it, and `tests/keyboard.mjs` checks the first Tab and the jump.
- **`VisuallyHidden`**: text that screen readers announce and the screen does not show, for context the layout already gives visually.
- **Docs: skip link on every page**: the first Tab on the docs site shows "Skip to content" ("Saltar al contenido" in Spanish), and the main content is the `main` landmark with `id="main"`.
- **High-contrast mode** (DDR-DS-032): two new token modes, `high-contrast` and `high-contrast-dark`, with text at 7:1 and controls, focus and data marks at 4.5:1. `data-contrast="more"` on the root turns it on and `data-contrast="normal"` turns it off; with neither, the system's `prefers-contrast: more` decides. Fills use step 800 in light and step 300 in dark, backgrounds are white or `slate-950`, gradients are flattened, and two new primitive sets, `color.viz.categorical-hc` and `color.viz.categorical-hc-dark`, keep each chart series' hue at 4.5:1. Surfaces (`Card`, `Panel`, `Modal`, `Drawer`, `Popover`, `DropdownMenu`) and filled or outlined buttons carry `data-pance-edge` and get a 2 px edge in `border.strong` (10:1 or more) drawn as an inset outline, so nothing changes size. `tests/contrast.mjs` blocks on both modes; `pnpm test:highcontrast` checks the generated rules and the edge; `tests/high-contrast-edges.mjs` checks in the browser that the edge shows and the size stays.
- **More contrast in `ThemeToggle`** (DDR-DS-032): `ThemeProvider` holds a contrast choice next to the theme (`system`, `more` or `normal`), sets `data-contrast` on the root and remembers it under `pance-contrast`; with `system` no attribute is set and `prefers-contrast: more` decides. `useTheme()` returns `contrast`, `moreContrast` and `setContrast`. `ThemeToggle showContrast` adds a More contrast switch named by its visible text, and `themeInitScript()` restores the choice before the first paint. New string `contrastMore` in `PanceProvider` labels. The docs site header shows the switch.
- **Focus rings drawn as designed** (DDR-DS-033): `focus.ring`, `focus.ring-danger` and `focus.ring-success` listed the wide halo first, and a box-shadow paints its first layer on top, so the halo covered the line and only a pale glow showed (about 1.1:1 on white). The thin line now comes first: `focus.inner` at 3.68:1 in light, and the danger and success rings use the intent solid colours. `color.focus.inner` gets high-contrast values (`aqua.800`, `aqua.300`). `tests/contrast.mjs` now checks each ring as drawn: the thin line on top and at 3:1 (4.5:1 in high contrast) on the page and on surfaces.
- **Forced colours** (DDR-DS-033): focus, switches and checked controls stay visible with Windows contrast themes. `.pance-focus` adds a transparent 2 px outline that turns into a system colour, every `:focus-visible` gets a `Highlight` outline, the switch gets an edge and a thumb colour of its own, and checked checkboxes and radios keep a `Highlight` fill (`data-pance-mark`). Charts keep their series colours inside the plot (`data-pance-plot`) while titles, legends and labels follow the system; meters and progress bars keep their track and fill. The chosen segment of a `SegmentedControl` and the selected tab take `Highlight`, because their own fill or underline is dropped. A scrollable `DataTable` region draws its focus ring inside (new class `pance-focus-inset`), and `Tabs` leave room for the ring inside their scroll area, so the ring is not clipped. `tests/forced-colors.mjs` and `tests/focus-appearance.mjs` (focus that changes by 3:1 in light, dark, high contrast and forced colours) run in CI.
- **Docs: Contrast page** (DDR-DS-032): a new page under Foundations (EN/ES) with every colour pair Pance promises and its ratio in light, dark, high contrast and high contrast dark, grouped by intents, text, controls, charts, components, buttons and badges, with a live sample in the current mode. The page and `tests/contrast.mjs` read the pairs from one module, `src/site/contrast-pairs.ts`, so the page cannot drift from the test; `pnpm test:contrastpage` checks that and that the page is registered and translated.

#### Base components (block 2)
- **`NumberField`**: a numeric field with − and + buttons for quantities and amounts. The value is a number (`null` when empty) and the text follows the language through `Intl.NumberFormat` (`formatOptions` for decimals, percent, currency or units). It is a `spinbutton`: ArrowUp/ArrowDown change the value by `step`, PageUp/PageDown and Shift + arrow by `largeStep`, Home/End go to `min`/`max`; typing accepts only what can become a number and is clamped when you leave the field. Controlled (`value`, `onValueChange`) or uncontrolled (`defaultValue`), three sizes, `error` and `success` states, works inside `Field`, mirrors in right-to-left. New strings `increase` and `decrease` in `PanceProvider` labels, new icon alias `IconMinus`. `pnpm test:numberfield` checks parsing, formatting, stepping and clamping; `tests/keyboard.mjs` checks the keyboard and ARIA behaviour.
- **`TimeField`**: a time-of-day field. The value is a 24-hour `"HH:mm"` text (`null` when empty, no `Date` objects) and the text follows the language, on a 12 or 24 hour clock. It is a `spinbutton`: ArrowUp/ArrowDown change the part under the caret (hour, minutes by `step`, or AM/PM) and keep the caret there, PageUp/PageDown change the hour, Home/End go to `min`/`max`; typing accepts `945`, `1:45 pm` or `13:45` and is read, clamped to `min` and `max` and re-formatted when you leave the field or press Enter. Controlled (`value`, `onValueChange`) or uncontrolled (`defaultValue`), three sizes, `error` and `success` states, works inside `Field`. `pnpm test:timefield` checks parsing, formatting, stepping and clamping; `tests/keyboard.mjs` checks the keyboard and ARIA behaviour.
- **`SearchField`** (DDR-DS-038): a search input with a magnifier and a × that clears it. Escape clears and keeps focus (an empty field leaves Escape to the dialog around it), Enter runs `onSubmit`, and clearing is announced. The × is named and kept out of the Tab order, because Escape does the same. `value`, `defaultValue` and `onValueChange` work like the other fields; three sizes; works inside `Field`. `landmark` wraps it in a named `role="search"` region for the search of a site or app. `DataTable` now searches with it, with no change to its API.
- **`CloseButton`** (DDR-DS-038): the × that closes or dismisses, always a named `type="button"`, 24 px (`sm`) or 32 px (`md`), with `tone="inherit"` for solid surfaces. `Modal`, `Drawer`, `Alert`, `Toast` and `NotificationCenter` use it, which fixes the close buttons of `Alert` and `Toast` submitting the form around them.
- **`announce` and `useAnnounce`** (DDR-DS-038): say a message to screen readers through one pair of live regions created on first use, politely by default or `assertive` for errors. The same message said twice is read twice. New string `searchCleared` in `PanceProvider` labels.
- **`Label`** (DDR-DS-038): the label that `Field` draws, with its required and optional marks, for a control laid out on its own (`htmlFor`, or an `id` for `aria-labelledby`).
- **`Fieldset`** (DDR-DS-038): a native `<fieldset>` and `<legend>` that group several fields, with a `hint` for the group and `disabled` that turns off every field inside it. In high contrast it gets the 2 px edge.
- **Docs: search, fieldset and label demos** (DDR-DS-038): the Forms page shows search fields (one as the site search, in its region), a shipping address in a `Fieldset`, a disabled `Fieldset`, and a switch named by a `Label` (EN/ES).
- **`Slider`** (DDR-DS-037): one value in an interval, such as a threshold, a volume or a number of replicas. It is the native range input, so the browser gives it its keys in both reading directions and its forced-colours drawing. `value`, `defaultValue` and `onValueChange` work like `NumberField` and `TimeField`. `showValue` shows the value at the end of the track, `showLimits` shows `min` and `max`, and `marks` (numbers or `{ value, label }`) draws marks under it; all three are hidden from screen readers, because `aria-valuetext` says the value, and `format` writes the same text for both. Works inside `Field`, with `severity`, `disabled` and `name`. In high contrast the track gets its 2 px edge; in forced colours the fill takes `Highlight` and the handle keeps a colour of its own. `pnpm test:slider` checks the steps, the position and the marks; `tests/keyboard.mjs` checks the keyboard and ARIA behaviour.
- **Docs: Slider demos** (DDR-DS-037): the Forms page shows sliders with their value and limits, a warning severity, marks for replicas and a disabled one, each in a `Field` (EN/ES). The Right to left page uses `Slider`.
- **`ContextMenu`** (DDR-DS-036): actions on the thing under the pointer, such as a file, a row or a card. It wraps an area: a right-click opens the menu at the pointer, Shift+F10 or the Menu key opens it below the area that holds focus, and text fields keep the browser's own menu. It takes the same `items` as `DropdownMenu` and draws the same menu, now one internal piece shared by both: arrows and Home/End move and skip disabled actions, Enter runs an action and closes, Escape closes and returns focus. The menu is named by `label`, renders at the end of the page so no parent clips it, and flips to stay on screen in both reading directions. There is no long press on touch screens: the docs ask for every action to also sit behind a visible button, such as a `DropdownMenu` on the item. `DropdownMenu` keeps its API and behaviour. `pnpm test:contextmenu` checks the opening keys, the text fields and the placement; `tests/keyboard.mjs` checks the keyboard and ARIA behaviour.
- **Docs: context menu demo** (DDR-DS-036): the Overlays page shows a list of files (EN/ES) where a right-click or Shift+F10 opens each file's actions, and each row's More button opens the same actions.
- **`TreeView`** (DDR-DS-035): a tree for folders, files and other deep hierarchies, with one chosen node. It takes `items` with `children` (each with `id`, `label` and optional `meta`, `Icon`, `disabled`), and selection and open branches can be controlled (`selected`, `expanded`) or not (`defaultSelected`, `defaultExpanded`). `hasChildren` marks a branch whose children `loadChildren` brings when it first opens; the branch is busy while it loads, and a failed load says so and offers Retry. It follows the WAI-ARIA tree pattern: one Tab stop, → opens a branch or enters it, ← closes it or goes up, ↑ ↓ Home End move, Enter or Space choose, typing jumps by label and * opens the sibling branches, with → and ← swapped in right-to-left. Every node has `aria-level`, `aria-setsize` and `aria-posinset`. In forced colours the chosen node takes `Highlight`. New string `treeLoadFailed` in `PanceProvider` labels. `pnpm test:treeview` checks the logic; `tests/keyboard.mjs` checks the keyboard and ARIA behaviour.
- **Docs: tree view demo** (DDR-DS-035): the Navigation page shows a project file tree (EN/ES) with a branch that loads on demand and one that fails once so Retry can be tried.
- **`CommandPalette`** (DDR-DS-034): a dialog to search and act from the keyboard. It takes `groups` of `items` (label, optional description, `Icon`, `shortcut` and hidden `keywords`, `disabled`, `onSelect`), filters as you type without minding case or accents, and puts labels that start with the query first. It is a modal dialog with a WAI-ARIA combobox that controls a grouped listbox: focus stays in the field, ↑ ↓ Home End move the active option and skip disabled ones, Enter runs it, Escape closes and returns focus, and the result count is announced. Drawn keys are spoken by name ("Command Shift D"). ⌘K on Apple platforms and Ctrl+K elsewhere open and close it (`shortcut`, or `false` to turn it off); `useCommandShortcut()` gives the opening button its keys and `aria-keyshortcuts`. `loading`, `emptyText`, `filter={false}` and `onQueryChange` cover results from a server. In high contrast the panel gets its edge, and in forced colours the active option takes `Highlight`. New strings `commandPalette`, `commandResults`, `commandHintMove`, `commandHintSelect`, `commandHintClose` and `keyNames` in `PanceProvider` labels. `pnpm test:commandpalette` checks filtering and shortcuts; `tests/keyboard.mjs` checks the keyboard and ARIA behaviour.
- **Docs: search with ⌘K** (DDR-DS-034): the header search is now a button that opens the command palette over the same pages and sections, from any page with ⌘K / Ctrl+K or `/`. The Overlays page has a command palette demo (EN/ES).

#### Charts (block 3)
- **`FunnelChart`** (DDR-DS-039): how a starting group drops out across ordered stages. Centred bars joined by bands, never a tapered triangle; each stage writes its value, its share of the first stage and its share of the stage before. Up and down arrows move between stages and read all three; the table has both shares.
- **`RadarChart`** (DDR-DS-039): a few series over the same 3 to 8 measures, on one scale (`max`). With more than 3 series or outside 3 to 8 axes it warns in development builds. The second and third series are dashed with other marker shapes; left and right move between axes, up and down between series.
- **`SankeyChart`** (DDR-DS-039): how a total splits and moves between stages, left to right, with flows as thick as their value and no chart library. Arrow keys move between nodes by column and read what comes in and goes out; the table lists every flow. A cycle cannot be drawn: it warns in development builds and the table still lists the flows.
- **`StageBarChart`** (DDR-DS-039): one 100% bar per item, split into the same stages, with whole percentages that add up to 100 and a pattern per stage. Arrows move between stages and rows. New strings `ofFirst`, `ofPrevious`, `flowIn`, `flowOut`, `flowFrom` and `flowTo` in `PanceProvider` labels. `pnpm test:chartlogic` checks the shares, the radar points and limits, and the Sankey layout.
- **Docs: funnel, radar, Sankey and stage bar demos** (DDR-DS-039): four new sections on the Data viz page (EN/ES).

#### Page templates (block 4)
- **`PageLayout`** (DDR-DS-040): the regions of a whole page, each its own landmark: `header` (banner), `main`, an optional `pane` in a named `aside` (`paneLabel`) and `footer` (contentinfo). The pane sits beside the main content on wide screens and below it on narrow ones, and always follows it in the source. It starts with a `SkipLink` to `main` (`skipLink={false}` when the app has one) and warns in development builds when a pane has no name.
- **`PageHeader`** (DDR-DS-040): the top of a page, with breadcrumbs, the page's one h1, a line on what the page is for and the page actions, which move under the title when there is no room.
- **`Stack`** (DDR-DS-040): children in a column or a row with a gap from the spacing scale, with `align`, `justify`, `wrap` and `as` for a list, section, nav or form.
- **`Heading`** (DDR-DS-040): a heading whose `level` (h1 to h6, for the outline) is set apart from its `size` (display, h1 to h4, for the eye).
- **`List` and `ListItem`** (DDR-DS-040): a native `ul` or `ol` (`ordered`), with markers (`plain`) or with a rule between items (`divided`, which keeps its list role).
- **`Icon`** (DDR-DS-040): an icon alias at sm, md or lg, hidden from screen readers unless it has a `label`, which makes it a named image.
- **`DataTable` `headingLevel`** (DDR-DS-040): the level of the caption heading, 3 by default as before, so a table right under the page title can be an h2.
- **Docs: page templates** (DDR-DS-040): a new Templates group with six templates (dashboard, list with filters and its empty, loading and error states, detail or profile, settings, create form, sign in), each running at its own address, with its code to copy and the pieces it uses (EN/ES). The recipes are also in `llms.txt` and `llms-full.txt`. `pnpm test:structure` checks every template's landmarks and headings.

#### Density and brand themes (block 5)
- **Density** (DDR-DS-041): a token mode, `data-density="compact"`, `"default"` or `"comfortable"`, on `<html>` or on any section. Button and input heights, their md padding, segmented control heights, modal, panel and metric card padding, the label gap in `Field` and `DataTable` rows change; text sizes do not, and compact never takes a control under 24px. `DataTable` without a `density` prop now follows the mode.
- **Brand themes** (DDR-DS-041): `data-brand="indigo"` on `<html>` swaps the brand ramp, so primary buttons, links, focus rings, the active menu item and soft fills turn indigo in every colour mode. A new semantic ramp, `color.brand.*`, carries every brand colour; add a brand with an 11-step ramp matched in luminance to aqua and a `pance.brands` entry. `pnpm test:contrast` now checks every brand in all four colour modes.
- **`ThemeProvider` density and brand** (DDR-DS-041): `defaultDensity` and `defaultBrand`, and `density`, `setDensity`, `brand` and `setBrand` from `useTheme()`, remembered under `pance-density` and `pance-brand`. `themeInitScript` sets both before the first paint.
- **Docs: Density and brand** (DDR-DS-041): a new page under Foundations (EN/ES) with live controls, a section that stays compact, the table of values and a guide to add a brand. The header has a View button with the same controls. `pnpm test:modes` checks the modes in the tokens and in the browser.

### Changed
- **Figures in sync**: the README, the package READMEs and descriptions, the Figma notes and the docs site now give the same counts (94 components, 995 tokens), and `pnpm test:figures` fails in CI when one of them falls behind.
- **Release checks**: the release workflow now also runs the high-contrast, contrast page, docs, llms, token modes and figures checks before it publishes.

### Security
- **Dependencies**: vite 8.4.6 (development server), react-router 8.5.5 (docs site), and cross-spawn 7.1.2 and hono 4.13.28 through the MCP SDK (`@pance/mcp`) moved to versions without known advisories. `pnpm audit` reports none.

### Deprecated
- **`RangeSlider`** (DDR-DS-037): use `Slider`. It is the same control, with `onValueChange` in place of `onChange`; `<RangeSlider value={v} onChange={setV}` becomes `<Slider value={v} onValueChange={setV}`. It keeps working, warns once in development builds, and is removed in the next major version, at least two minor releases and 90 days from now (DDR-DS-013).

## [1.6.0] - 2026-11-03

### Added
- **Right-to-left support** (DDR-DS-031): components use logical properties (`start`/`end`, `ps`/`pe`, `ms`/`me`, `text-start`, `rounded-s`), so a page or container with `dir="rtl"` mirrors without a provider or prop. `Tooltip` and `Drawer` accept `'start'` and `'end'` placements that follow the direction (`'left'` and `'right'` are unchanged). Arrow keys follow what you see in RTL (tabs, radio groups, calendar grid, one-time code). Calendar and pagination chevrons, the `Toggle` thumb and the `RangeSlider` fill mirror. Charts keep their plot (axes, bars, lines, heatmap, diverging baseline) left to right; titles, legends, labels and values follow the page. New CSS variable `--pance-dir` (1 or -1, set by the nearest `dir` attribute) for anything a utility cannot mirror. `pnpm test:rtl` runs in CI and release.
- **Docs: Right to left page and direction switch** (DDR-DS-031): a new page under Foundations (EN/ES) with the same components rendered in both directions, how to turn it on, what mirrors and what does not, and a physical-to-logical table. A LTR/RTL switch in the header (also `?dir=rtl`). The visual and axe tests have a `--dir=rtl` mode that CI runs.
- **Motion system and reduced motion** (DDR-DS-030): a global guard under `prefers-reduced-motion: reduce` sets `transition-duration`, `animation-duration` and `animation-iteration-count` to a near-zero value for every element, so state changes still happen but do not travel. Looping animations (`animate-spin`, `animate-pulse` and similar) are `motion-safe:` or paired with `motion-reduce:animate-none`. A new motion token, `motion.transition.count` (`slower`, `out-expo`), covers a number counting up; chart entrance reuses `motion.transition.enter`. `pnpm test:motion` runs in CI and release.
- **`useCountUp`** (DDR-DS-030): a hook in `@pance/react`, with the framework-free `startCountUp` and `countUpValue` behind it, that animates a number to its target and returns the final value at once under reduced motion, on the server and on the first render. `MetricCard` takes `countTo` and `format` to count its figure up on mount and when it changes; `value` stays the text screen readers get.
- **Animated charts** (DDR-DS-030): charts animate on entrance (reveal, grow and fade) and on highlight only, never to carry data. Static and animated states show the same information, and the animation is off under reduced motion.
- **Docs: Live cards gallery** (DDR-DS-030): a new page under Patterns (EN/ES) with twelve live cards built only from `@pance/react` components and tokens: metric with count-up, line, bar, donut, diverging and scatter charts, progress and steps, table with filters, calendar, notification center, confirmation dialog and a button with a loading state. Motion comes from the components, so it switches off under `prefers-reduced-motion`. `pnpm test:gallery` checks that the page has twelve cards, uses no raw colours, sizes or ungated animation, is registered in the site and is translated; the axe and visual tests now cover the page.
- **Agent skill** (DDR-DS-029): `skills/pance/SKILL.md`, a short file of rules for coding agents (look facts up through the MCP server or `llms-full.txt`, import from `@pance/react`, tokens instead of raw values, `Field` around every control, status with an icon and a label, chart colour rules). It also ships in `@pance/mcp` as `dist/skills/pance/SKILL.md`. `pnpm test:skill` checks that every component, hook, token, utility class, MCP tool and package it names exists. New guide: `docs/agents.md`.
- **`@pance/mcp`** (DDR-DS-029): a read-only MCP server for coding agents, run with `npx @pance/mcp`. Six tools: `list_components`, `get_component` (props from the TypeScript source, guidance, example), `search_tokens`, `get_token`, `list_decisions` and `get_decision`. It reads a snapshot bundled in the package, so it needs no network, no key and writes no files, and it has the same version as `@pance/react` and `@pance/tokens`. `pnpm build:mcp` builds the snapshot and `pnpm test:mcp` starts the real server and checks every tool against the sources, that it leaves its working directory untouched and that the packed package works once installed. The first publish needs trusted publishing configured for the new package on npm.
- **`llms.txt` and `llms-full.txt`** (DDR-DS-029): text for coding agents, generated by `pnpm docs` from the TypeScript props, the component guidance, the token files and the DDR register, and served from the site root. `llms.txt` is the short index with links; `llms-full.txt` has every component, every token group, the usage rules and the decision register. `pnpm docs:check` fails when either is stale, and the new `pnpm test:llms` checks that every component and token group is covered and that every link resolves.
- **Chart status colours** (DDR-DS-028): `color.dataviz.status.good`, `.warning` and `.critical`, the intent colours (`success`, `warning`, `danger`) for marks on the chart surface. They pass 3:1 on `dataviz.surface` in light and dark.

### Changed
- **Docs: colour rules for charts** (DDR-DS-027, DDR-DS-028): the component reference now states the status-colour rule, the cap of two series for forms where any two marks can touch (scatter, bubble, maps, small multiples) and the baseline label for diverging charts. The `ScatterChart` page lists the cap under "When not to use", and the data-viz page of the docs site says two series instead of three.
- **Diverging data ramp is now aqua ↔ orange** (DDR-DS-027): the warm arm `color.viz.diverging.7` to `.11` moves from red to orange, ending in the pole `#c2410c`. The red pole sat at ΔE 4.6 from the danger colour (`rose-600`), so a bar that only meant "below the baseline" read as "bad"; the orange pole is 9.2 away. Both arms keep matching lightness. `DivergingBarChart` draws its negative bars with a new token, `color.dataviz.diverging-negative` (the orange pole, 3:1 on the chart surface in both modes). `color.dataviz.negative` and `Sparkline` do not change. The contrast test now checks that lightness falls monotonically away from the centre, that the two arms match, and that the warm pole stays at least 8 ΔE from the danger colour. Existing diverging charts change colour; pair them with a sign or a label at the baseline.
- **Dark-mode data colours** (DDR-DS-027): categorical series 2, 4 and 5 are slightly deeper in dark mode (`#e5632e`, `#c87f00`, `#d36891`, new tokens `color.viz.categorical-dark.2`, `.4` and `.5`) so all eight series sit in the dark lightness band (OKLCH L 0.48 to 0.67). Light mode does not change. The contrast test now checks that band for every categorical slot (3 new checks in dark mode).

### Deprecated
- **`color.viz.status.*`** (DDR-DS-028): the data-viz status palette duplicated the intent colours. The names and CSS custom properties keep working for at least two minor releases and 90 days and are removed in 2.0.0. `good`, `warning` and `critical` are now aliases of the intent colours, so their values change to those colours (a darker green, amber and rose). Use `color.dataviz.status.*` for chart marks and `color.intent.{success,warning,danger}.soft` for soft fills. `serious` has no replacement and keeps its value until removal; use `warning` or `danger`.

## [1.5.0] - 2026-10-20

### Added
- **Gradient tokens** (DDR-DS-019): `gradient.brand`, `gradient.hero`, `gradient.surface-soft` and `gradient.fade`, with CSS variables `--pance-gradient-*` and Tailwind utilities `bg-gradient-brand`, `bg-gradient-hero`, `bg-gradient-surface-soft`, `bg-gradient-fade`. They follow the theme (`hero` has its own dark value), are decorative only, and the contrast test checks every stop of `hero` and `surface-soft` against the text colours in light and dark. A new `gradient` token type holds a list of linear or radial layers with an optional `opacity` per stop.
- **Docs site:** a Gradients page under Foundations (EN/ES) with the four gradients live in the current theme, rules for using them and the CSS and Tailwind snippets. The docs site now uses the tokens instead of one-off gradient classes; the logo mark starts at aqua 500 instead of 400.
- **Figma:** the four gradients as six fill styles (`gradient/brand`, `gradient/hero-light`, `gradient/hero-dark`, `gradient/surface-soft`, `gradient/fade-light`, `gradient/fade-dark`) with a Gradients section on the Foundations page. Variables cannot hold gradients; `brand` and `surface-soft` are bound to variables.

## [1.4.1] - 2026-10-20

### Security
- Development dependencies updated: Vite 8.3, PostCSS 8.5.31 and their transitive `nanoid` and `source-map-js`, clearing 13 advisories (9 high, 4 moderate) reported by `pnpm audit`. They affect only the dev server and the docs build; the published packages never included them. React 19.3 and React Router 8.5 for the docs site.

### Figma
- Published on [Figma Community](https://www.figma.com/community/file/1694091498392766646), free. The README, `docs/figma.md` and the package README link to the listing.
- New Cover with an animated shader background, a visually rebuilt Getting started (hero, quick start, key numbers, token tiers, file map, Light and Dark, patterns, change flow), and a `Community previews` page with eight gallery frames and a short Motion intro.
- Descriptions on every component and on every Semantic and Components variable (Primitives are self-describing).
- `Progress` gains a `value` variant (0–100 % in steps of 10) whose fill scales with the bar, so instances show their real value; the text property is now `value label`. The library has 1,027 variants (was 987).
- Patterns: Traffic report's line chart no longer overflows its card and the By region bars match their percentages; Settings no longer repeats the Autoscaling row.

### Fixed
- **`Checkbox`, `Radio` and `Switch`:** a click on the check mark, the radio dot or the switch thumb was counted twice (once by the control, once by its wrapping `<label>`), so a checked box could only be cleared from its edge. The marks now ignore the pointer. Regression test in `tests/keyboard.mjs`.
- **`Avatar`:** a photo that fails to load shows the initials instead of a broken image with the name cut off.
- **`Popover`, `DropdownMenu`, `NotificationCenter`, `DatePicker` and `DateRangePicker`:** the panel stays on screen. It shifts sideways when it would overflow the viewport or a container that clips (the notification panel was cut off on the docs page), and opens upwards when there is no room below but there is above. Focus moving into the panel no longer scrolls the page before the panel is placed.
- **Pointer targets of at least 24 × 24 px (WCAG 2.5.8)** for `Checkbox` (sm and md), `Radio`, `Switch` (sm), the `Badge` and `TagInput` remove buttons, the `Breadcrumb` ellipsis, `MetricCard` Retry, the chart "View as table" toggle, `NotificationCenter` "Mark all as read" and `DataTable`'s mobile "Show details". An internal `hitArea` class grows the target with an invisible layer, so nothing looks different.
- **`Badge`:** the remove button shows the focus ring (it had none) and is named after the badge text, as the docs already said.
- **`Calendar` inside `DatePicker`, `DateRangePicker` or any rounded container:** its background now follows the container's radius instead of showing square corners.
- **`DataTable`:** a `max-height` set on a wrapper now scrolls the rows under a sticky header (it was ignored), keeping the toolbar and pagination in view. While it scrolls, the row area is a named, focusable region so keyboard users can reach every row. Its pagination is named after the table, so two tables on one page no longer share a landmark name.

### Documentation
- **Docs site brought up to date:** the version comes from `@pance/react` at build time (header badge, hero), real counts (88 components, 943 tokens), a Get started section (install, styles, first component) with links to GitHub, npm, Figma Community and the changelog, a GitHub link in the header, and release notes for 1.1 to 1.4 in English and Spanish.
- **GitHub Pages:** `.github/workflows/pages.yml` builds the site on every push to `main` and publishes it to pance-ds.jonathanlerma.com. `scripts/pages-routes.mjs` writes one page per route (deep links return 200), a 404 fallback and the CNAME. `VITE_HASH_ROUTER=1` builds a preview that works from any static path.
- Docs site: demo photos are self-hosted (`public/img`), the notification center demo no longer clips, Iconography links to the full Phosphor library, hero chips use `Badge`, destructive buttons on Overlays open the matching confirmation (toast with Undo, simple confirm, type-to-confirm), and Data table adds three common layouts: members (avatars, roles, status filter, bulk actions), invoices (currency, dates, summary strip) and a scrolling log (sticky header, level filter).
- **Docs site home hero:** the hero followed no theme and always looked dark. It now reads `--hero-*` properties resolved per theme: the dark look is unchanged and light mode gets an aqua and sky aurora over the page background, with `ink` text. Site only; the library is not affected.
- **Docs site home, closing bands:** the call-to-action strip and the copyright footer were also fixed dark. They now follow the theme too: dark unchanged, light uses a soft aqua glow (strip) and the sunken page background (footer). Site only.
- **Docs site home, install snippets:** the three copyable code boxes in "Install it in a minute" stayed black in light mode. They now follow the theme: light uses the sunken page background with `ink` text and a darker focus outline, dark is unchanged. Site only.
- Open-source governance: `GOVERNANCE.md` (the maintainer approves everything built or merged), `CODE_OF_CONDUCT.md`, `SECURITY.md`, issue and pull request templates, `CODEOWNERS`, and `docs/github-setup.md` with the repository settings to apply.

## [1.4.0] - 2026-10-19

A small, additive release: a second icon on `Button`, a border option for the calendars, and the complete Figma library (one page per component, 14 patterns, full dark mode, token-bound masters). No breaking changes.

### Added
- **`TrailingIcon` on `Button`** (DDR-DS-018): one button can show an icon before and after the label, for example Download with a chevron. `Icon` and `iconPos` work as before.
- **`bordered` on `Calendar` and `RangeCalendar`:** draws the outer border and radius (off by default, so it still sits inside popovers and cards).

### Fixed
- CI and release workflows are pinned to `ubuntu-24.04`: `ubuntu-latest` moved to Ubuntu 26 on Oct 19, 2026 and Playwright's Chromium install failed there.

### Documentation
- **Design decision records (DDR-DS):** `docs/decisions/` holds 18 records (tokens, source of truth, brand, release and deprecation policy, Figma structure, and the `Button` trailing icon). Append-only; Figma shows one card per record.

### Figma
- `Button` gains `show trailing icon` and `trailing icon` on all 480 variants; the existing `show icon` and `icon` are now `show leading icon` and `leading icon`. Existing instances keep their overrides. The Button page has a new example group, an API row and a matrix of every severity and variant with both icons on.
- Dark mode confirmed usable: every Semantic variable has a Dark value, and all 519 text and background pairs on the component masters resolve above 4.5:1 in Dark (the only exception is a disabled arrow). Fixed hard-coded white fills in the Date range panel's second month. Docs no longer call dark a draft.
- Patterns grew from 5 to 14: Checkout, Profile, Search results, Sign in, Onboarding, Notifications and toasts, Team members, Traffic report, and Loading, empty and error. All are built only from component instances.
- The Cover, Getting started and Icons pages now state that the 70 icons are a selection from Phosphor's 1,000+. New `Icon/ChevronLeft` (the library had 69 of the 70 icons in code). The Cover now shows the current version and counts.
- The two Legacy variable collections were deleted (nothing referenced them). Spacing, radii and font sizes on the component masters are now bound to variables; only chart geometry and 3 px optical values stay fixed, by design.
- Calendar and Calendar / Range now show the outer border (the `bordered` prop). Split button and Skeleton pages gained examples for every severity, variant, size and state, and Skeleton shows real contexts (text, profile, card, list, table, form). Tooltip arrows are attached to the bubble and point the right way.
- New **Accordion** component: the rounded, bordered group around Accordion items (the items alone had lost the container's border radius). The Icons page now has a gallery by category and links to Phosphor Icons.
- The single Components canvas is now one page per component (66), each with a header (status, first version, docs link), Overview, Examples for every variant axis and option, Usage, API, Accessibility, every variant and a Tokens table, and Related, all generated from the repo docs and tokens. New pages: Getting started and DDR-DS. Page groups are separated and sorted A–Z. The templates live on the Doc templates page.

## [1.3.0] - 2026-10-15

The first release meant to be adopted: everything that was a library component hiding in the docs site is now in `@pance/react`, every component has a page of documentation and a Figma counterpart with interaction states, and the checks that protect it (contrast in light and dark, keyboard, axe, packages, docs examples, visual regression) run in CI.

### Figma

- Interaction states (hover, focus, disabled) for Link, Toggle button, File dropzone, Inline edit, Combobox, Radio card, Notification bell, Input group, Tag input, Range slider, Pin input, Date picker, Nav menu item and Calendar day. Where `state` meant something else it was renamed (`kind`, `pressed`, `drag`, `mode`, `list`). The library now has 87 components (952 variants), 878 variables and 69 icons; see [docs/figma.md](docs/figma.md).

### Documentation and tooling

- One page per component in `docs/components/` (71 pages plus an index): when to use it and when not to, props, accessibility, content guidance, related components, example. Props are generated from the TypeScript source with `pnpm docs`; CI fails if a page is stale, a component has no guidance, or an example no longer type-checks (`pnpm docs:check`, `pnpm test:docs`).

- `CONTRIBUTING.md` (how to add a component, required checks, release steps) and a [deprecation policy](docs/deprecation.md) (what is public API, what is breaking, two minor releases and 90 days before removal).
- Visual regression in CI without committed screenshots: it builds the previous commit, screenshots 50 views (every docs page in light and dark, key pages on mobile), builds the new commit and compares. Intended changes are marked with `[visual-change]` in the commit message or PR title.

### Added: table features, charts and flows (promoted from the docs site)
- **`DataTable`:** `renderExpanded` (expandable rows with `aria-expanded` / `aria-controls`, also on the mobile cards) and `columnToggle` (a Columns popover with one checkbox per column).
- **`ScatterChart`** (arrow-key navigation, readout, table view) and **`Meter`** (`role="meter"`, status written as text). Tokens `meter.*` with dark values; 6 new contrast pairs (178 per mode).
- **`ConfirmDialog`** (type-to-confirm), **`NotificationCenter`** (bell with unread count, per-item Mark as read and Dismiss) and **`Toast` `action`** (Undo).
- **Labels:** `columns`, `expandColumn`, `expandRow`, `collapseRow`, `meterStatusWarning`, `meterStatusDanger`, `cancel`, `typeToConfirm`, `notifications`, `notificationsUnread`, `markAllRead`, `markRead`, `dismissNotification`, `noNotifications`, `unread`, `undo`.
- **Tests:** 7 new keyboard checks (32 in total), 6 new package checks (33).
- Nothing left in the docs site is a library component in disguise. `VizStatTile` is `MetricCard variant="compact"`.

### Added: theme, feedback and links
- **Dark mode you can switch on:** `ThemeProvider`, `useTheme`, `ThemeToggle` (Light / Dark / System) and `themeInitScript` for a flash-free first paint. The choice is remembered and follows the system setting. The docs site now has the toggle in its header.
- **`Spinner`** (status role, stops under reduced motion), **`EmptyState`** (real heading, one action) and **`Link`** (always underlined, safe external links that announce the new tab, `render` for router links).
- **Tokens:** `spinner.*` and `empty-state.*`; 5 new contrast pairs (172 per mode).
- **Labels:** `opensInNewTab`, `theme`, `themeLight`, `themeDark`, `themeSystem`; icons `IconSun`, `IconDesktop`.
- **Tests:** 3 new keyboard checks (25 in total) and 5 package checks (27).
- No `Tag` component: `Badge` already has `onRemove`.

### Added: dates
- **`Calendar`, `RangeCalendar`, `DatePicker`, `DateRangePicker`.** ISO-string values, `min`/`max`/`isDateDisabled`, quick-range presets, two-month view on wide screens. Built on the WAI-ARIA date picker grid: one tab stop, arrows by day and week, Home/End by week, Page Up/Down by month (Shift for year), a full spoken date on every day, `aria-current="date"` for today, selected and range cells marked with `aria-selected`, and start and end of a range announced. Selected days are told apart by fill and today by a ring, not by colour alone.
- **Tokens:** `calendar.*` and `date-picker.*`; 7 new contrast pairs (167 per mode). The today ring uses `color.intent.primary.fg` because `border-strong` measured 1.81:1 on white.
- **Labels:** `locale`, `firstDayOfWeek` and 11 strings in `PanceLabels` (month names and weekdays come from `Intl`).
- **Tests:** 4 new keyboard checks (22 in total), axe runs with both pickers open, 3 new package checks.

## [1.2.0] - 2026-10-15

### Added: data components (promoted from the docs site into `@pance/react`)
- **Metric cards:** `MetricCard` (variants `default`, `compact`, `hero`, `goal`, `breakdown`, `comparison`; states `loading`, `empty`, `error`), `Delta` and `Sparkline` (line and bar). The delta is announced with direction and whether it is better or worse; the sparkline is an image with a text alternative; goal progress is a `progressbar`.
- **`DataTable`** and **`Pagination`:** a real `<table>` with `aria-sort` headers, named row checkboxes (`aria-selected`, mixed select-all), density, search slot, loading and empty states; below `md` each row becomes a labelled card. `Pagination` is a labelled `nav` with `aria-current="page"`.
- **Charts:** `LineChart`, `BarChart` (grouped or stacked), `RankedBarChart`, `DivergingBarChart`, `Heatmap`, `DonutChart`. Arrow-key navigation with a live readout, "View as table" for every chart, and series told apart by marker shape and fill pattern as well as colour (WCAG 1.4.1).
- **Tokens:** `color.dataviz.series.1…8` and `color.dataviz.no-data` with dark values; categorical slots 3, 4 and 5 darkened in light mode (to 3:1 on white) and slot 7 lightened in dark mode; component tokens for `sparkline`, `metric-card`, `data-table` and `chart`.
- **Tests:** 13 new contrast pairs (160 per mode), 7 new keyboard and screen-reader checks, 4 new package checks.
- `Checkbox` accepts `ariaLabel` for checkboxes without a visible label.
- `PanceLabels` gains 29 strings for these components.
- **Figma:** new variables (series 1–8, no-data, sparkline, metric-card, data-table, chart tokens) and components (Metric card variants and states, Pagination, Data table row, empty and loading states, 7 charts).

### Changed
- Metric cards no longer lift on hover (they are not interactive). Chart colours come from tokens, so the old per-series `color` props are ignored.
- Not yet in the library: expandable table rows, scatter plot and column visibility menu (still docs-site specimens).

## [1.1.0] - 2026-10-15

First release on npm as `@pance/tokens` and `@pance/react`.

### Packages
- Two npm packages built from the repo: `@pance/tokens` (CSS variables, Tailwind v4 theme, typed JS, JSON, DTCG sources) and `@pance/react` (components, icons, `styles.css` for apps without Tailwind, `tailwind.css` for Tailwind v4 apps, TypeScript types). `pnpm build:packages`, `pnpm test:packages`, and a release workflow that publishes on a GitHub release with npm trusted publishing.
- **Breaking for direct source users:** components no longer read `useI18n`. Built-in strings come from the new `PanceProvider` / `useLabels` (English by default). The docs site passes its EN/ES dictionary to it.
- Component-only CSS (focus ring, range thumb) moved to `src/styles/components.css`.

### Figma
- New components bound to tokens: Avatar (20 variants) and Avatar group, Progress, Segmented control, Steps (Step, connector), Metric card (with Delta), and the Data table family (header cell, cell, row, composed table).
- Dogfooding gaps closed: Field has separate hint / error / success messages and an exposed, swappable control (Select now sits inside Field); Input separates placeholder and value.
- New "Streams dashboard" pattern built only from instances.

### Tokens
- Components are token-driven: every colour comes from a semantic utility (`bg-primary-solid`, `text-danger-fg`, `border-line-strong`, `text-ink-muted`…) or a component token (`bg-(--pance-button-color-primary-filled-bg)`). Button, Badge, Toggle, Checkbox, Radio, Steps, Tabs, Avatar and Tooltip read their component tokens directly.
- `theme.css` adds 88 intent utilities (`{intent}-{solid|solid-hover|solid-active|on-solid|soft|soft-hover|border|outline|border-strong|fg|dot}`), neutrals (`ink-disabled`, `ink-inverse`, `ink-brand`, `ink-link`, `line-strong`, `line-focus`, `surface-inverse`, `scrim`) and `shadow-card-rest` / `shadow-hover-lift`.
- 32 component tokens now alias semantic tokens instead of primitives (toggle, checkbox, radio, steps, nav-menu, avatar, tag-input, file-dropzone…); same values except `steps.color.connector-complete` (aqua-600 → primary solid, aqua-700). Mirrored in Figma.
- Hard-coded shadows, `text-white` and `bg-white` in components replaced by shadow tokens and `on-solid` / inverse tokens, so dark mode reaches them.
- `pnpm lint:tokens` (`scripts/check-token-usage.mjs`) fails CI if a component uses a palette step, hex or rgb colour.

### Tokens (dimensions and contrast)
- Tailwind scales map to Pance tokens: `--spacing` = `space.0-5` (4px), radius sm–2xl, `text-xs`…`text-6xl` plus `text-9/10/11/13/15`, font weights, leading, tracking, `max-w-sm…6xl` and `backdrop-blur-sm`.
- Button, Input, Badge, Toggle, Checkbox, Radio, Tabs, Modal, Drawer, Popover, Toast and Progress read their component size tokens. New tokens: `steps.label-max-width`, `tag-input.input-min-width`.
- `lint:tokens` also blocks magic pixel sizes (`w-[52px]`, `text-[13px]`) in components.
- New `tests/contrast.mjs` (`pnpm test:contrast`, in CI): 147 token pairs checked against WCAG 2.2 in light and dark.
- New semantic `color.border.control` (slate-500 light, slate-400 dark) for unchecked checkbox/radio boundaries and the off switch track: they were 2.56:1, below the 3:1 non-text minimum. Now 4.76:1.
- Dark mode: solid hover/active states now darken (white text kept ≥ 4.5:1), `fg` for info/help/danger uses step 300, `fg.subtle` uses slate-400, slider fills use the intent dot colour. All 147 pairs pass in dark.

### Fixed
- Link buttons and the SplitButton arrow ignored their padding override (`px-1`, `px-2`): the size padding won in the cascade. Now the override applies, so link buttons are tighter, as designed.

### Changed
- Secondary severity aligned to its tokens: soft badge/alert text slate-700 (was 600), soft background slate-100 (was slate-50). Contrast soft badge background slate-100 (was 200).

### Accessibility
- WAI-ARIA patterns with full keyboard support: `Modal` / `Drawer` (focus trap, Escape, focus return), `Popover`, `DropdownMenu` and `SplitButton` (menu button), `Select` (select-only combobox), `Combobox` and `TagInput` (autocomplete), `Tabs` (+ new `TabPanel`), `SegmentedControl` and new `RadioGroup` (roving tabindex), `Accordion`, `Panel` and `NavMenu` (disclosure), `Tooltip` (focus + Escape).
- `Field` now wires `id`, `aria-describedby`, `aria-invalid` and `aria-required` into its control; new `group` prop and `useFieldControl()` hook.
- Accessible names: `label` props on `Toggle`, `Select`, `Combobox`, `TagInput`, `RangeSlider` (+ `valueText`), `Progress` (+ `valueText`), `PinInput`, `Tabs`, `SegmentedControl`, `DropdownMenu`, `Breadcrumb`, `Steps`, `NavMenu`; `Avatar` gets `decorative` and `statusLabel`.
- Live regions: `Alert` and `Toast` use `role="alert"` only for danger/warning, `role="status"` otherwise; `ToastStack` is a labelled landmark. `Skeleton` is hidden from assistive tech.
- `aria-current` on `Breadcrumb`, `Steps` and `NavMenu`; password toggle back in the Tab order with a 24px target; `FileDropzone` is a native label + file input.
- Docs site: unlabelled demos, landmarks, heading order, empty table headers, scrollable regions and contrast fixed.
- `tests/keyboard.mjs` and `tests/axe.mjs`, run in CI. axe-core violations: 975 → 36.

### Fixed
- Alert outlined/solid borders and Badge remove-hover (Tailwind never generated those classes).
- `SplitButton` primary action had no `onClick`.

### Added
- Design tokens extracted into W3C DTCG JSON: `tokens/primitives.json`, `semantic.json`, `components.json` (852 tokens).
- Zero-dependency token build (`pnpm tokens`) that outputs CSS custom properties, a Tailwind v4 theme, a typed TS object, flat JSON and `docs/tokens.md`.
- `brand-950` (aqua-950 `#083344`) in the Tailwind theme.
- Docs: component reference, extraction audit and roadmap.
- GitHub Actions CI (typecheck, build, generated-files check).
- Unified semantic schema `bg / fg / border / intent.*` with draft dark mode (`data-theme="dark"`, opt-in).
- `intent.*.border-strong` for outlined surfaces.
- Figma library rebuilt from the tokens: 789 variables with scopes and code syntax, 14 text styles, 13 effect styles, 67 icons, 20 core components, Foundations and Cover pages. See `docs/figma.md`.
- MIT license.

### Changed
- **Contrast (WCAG 2.2 AA):** solid fills with white text move to step 700 (primary, success, info, warning); `ink-muted` → slate-600; brand text → aqua-700; chart axis labels → slate-500. axe-core contrast violations: 771 → 135.
- Focus ring: 2px aqua-600 + 4px aqua-100 halo (3.68:1). Single disabled opacity (0.45).
- Breakpoint `sm` documented as 640px (matches implementation); H3 is 20px.
- Component library split from a single `ui.tsx` into `src/components/*`. The public API is unchanged.
- Tailwind palette utilities now resolve to the documented Pance hex values instead of Tailwind's built-in OKLCH palette.
- Documentation site moved to `src/site/`. Figma Make build tooling removed.

## [1.0.0]

### Added
- First stable release: foundations, components and patterns, documented with live demos and usage guidance.
- English and Spanish documentation. Tokens, props and code samples keep their original names.
- Tendero console example: a full dashboard built only with Pance components.
- Pance is open source and free to use in your own projects.
