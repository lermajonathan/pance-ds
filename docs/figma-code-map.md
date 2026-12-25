# Figma to code map

Code Connect needs an Organization or Enterprise Figma plan, and this file lives on a Professional plan, so Dev Mode can't show code snippets yet. This table is the manual equivalent: each Figma component, the React export that implements it, and how its Figma properties map to props. Every component description in Figma also ends with its code name (`Code: <Button severity variant size>`).

When the file moves to an Organization plan, this table is the input for the `*.figma.tsx` Code Connect files.

Import everything from `@pance/react`. Each component lives on its own Figma page (named after it, with its docs file in the header); small helper parts such as `Step connector` or `Calendar day` are on the page of the component they belong to.

| Figma component | React export | Figma property → prop |
|---|---|---|
| Button | `Button` | severity → `severity`, variant → `variant`, size → `size`, state → (interaction only; `disabled` for disabled), label → children, show leading icon / leading icon → `Icon`, show trailing icon / trailing icon → `TrailingIcon` |
| IconButton | `IconButton` | same as Button; requires `aria-label` |
| Badge | `Badge` | severity, variant, size, label → children, dot → `dot`, removable → `onRemove` |
| Count badge | `CountBadge` | severity → `severity`; number → `count`; cap → `max` |
| Input | `Input` | size, state (error → `invalid` via `Field`, disabled → `disabled`), placeholder, value |
| Number field | `NumberField` | size → `inputSize`, state (error, success, disabled); value → `value` / `defaultValue`; hover and focus are interaction only |
| Time field | `TimeField` | size → `inputSize`, state (error, success, disabled); value → `value` / `defaultValue` ("HH:mm"); hover and focus are interaction only |
| Textarea | `Textarea` | as Input |
| Field | `Field` | label, hint, required → `required`, error message → `error`, status |
| Input group | `InputGroup` | prefix / trailing icon → `prefix`, `suffix` |
| Select | `Select` | value, state (disabled → `disabled`, error via `Field`) |
| Combobox | `Combobox` | list (closed, open) and state are interaction only |
| Tag input | `TagInput` | chips → `value` |
| Checkbox | `Checkbox` | checked, indeterminate, size |
| Checkbox group | `CheckboxGroup` | legend → `legend` |
| Radio | `Radio` | checked, size |
| Radio group | `RadioGroup` | options → `options` |
| Radio card | `RadioCard` | checked is selection state |
| Toggle | `Toggle` | on → `checked`, size |
| SwitchRow | `SwitchRow` | label, description, on, disabled |
| Close button | `CloseButton` | size (sm, md) → `size`; on solid → `tone="inherit"`; state (default, hover, focus) → interaction |
| Search field | `SearchField` | size → `inputSize`; with text shows the × → `value`; state (default, focus, disabled) → interaction / `disabled` |
| Fieldset | `Fieldset` | legend → `legend`; hint → `hint`; disabled → `disabled` |
| Label | `Label` | required and optional marks → `required`, `optional` |
| Slider | `Slider` (and the deprecated `RangeSlider`) | value → `value` / `defaultValue`; show value, limits and marks → `showValue`, `showLimits`, `marks`; severity → `severity`; state (default, focus, disabled) → interaction / `disabled` |
| File dropzone | `FileDropzone` | drag (idle, active) is drag state; state is interaction only |
| Pin input | `PinInput` | length → `length` |
| Inline edit | `InlineEdit` | mode (display, editing) is internal state; state is interaction only |
| Date picker | `DatePicker` | state (disabled, error via `Field`) |
| Date picker panel, Calendar | `Calendar` | one month (Calendar is drawn with `bordered`) |
| Calendar / Range | `RangeCalendar` | range (drawn with `bordered`) |
| Date range panel | `DateRangePicker` | presets → `presets` |
| Segmented control, Segment | `SegmentedControl` | size |
| Theme toggle | `ThemeToggle` | inside `ThemeProvider` |
| Button group | `ButtonGroup` | children |
| Split button | `SplitButton` | label, items → `items` |
| Toggle button | `ToggleButton` | pressed → `on`; state is interaction only (`disabled` for disabled) |
| Link | `Link` | kind (default, subtle, external) → `variant`, `external`; state is interaction only |
| Alert | `Alert` | severity, variant, title, body → children, dismissible → `onClose` |
| Toast | `Toast` | severity |
| Tooltip | `Tooltip` | content |
| Modal | `Modal` | size, title, description |
| Drawer | `Drawer` | side, title |
| Popover | `Popover` | title |
| Menu, Menu item | `DropdownMenu`, `ContextMenu` | items → `items`; item icon, shortcut, danger and disabled → `Icon`, `shortcut`, `danger`, `disabled`; the Context menu page shows the menu at the pointer and below a focused row |
| Command palette, Command item | `CommandPalette` | groups and items → `groups`; item icon, description and shortcut → `Icon`, `description`, `shortcut`; state (active, disabled) → interaction / `disabled`; loading → `loading` |
| Tree view, Tree item | `TreeView` | items → `items`; tree item state (default, selected, focus, disabled) → `selected` / `disabled`, focus is interaction only; expanded → `expanded` / `defaultExpanded`; loading and error rows → `loadChildren` |
| Tabs, Tab | `Tabs` | active tab → `value` |
| Accordion item | `Accordion` | open state is interaction only |
| Accordion | `Accordion` | the bordered, rounded container around the items |
| Breadcrumb | `Breadcrumb` | items → `items`, collapsed → `maxItems` |
| Nav menu item | `NavMenu` | active → `aria-current` via `active` |
| Steps, Step, Step connector | `Steps` | current step → `current` |
| Pagination, Pagination item | `Pagination` | page, pages |
| Card | `Card` | elevation |
| Panel | `Panel` | title, description, icon, collapsible |
| Divider | `Divider` | kind → `soft`, `label` |
| Avatar, Avatar group | `Avatar`, `AvatarGroup` | size, status, initials |
| Progress | `Progress` | value (0–100 % in steps of 10) → `value`, value label → shown when `showValue` |
| Spinner | `Spinner` | size |
| Meter | `Meter` | severity → `severity` |
| Chart / Scatter | `ScatterChart` | points → `points` |
| Chart / Funnel | `FunnelChart` | stages → `stages` |
| Chart / Radar | `RadarChart` | axes → `axes`, series → `series`, scale → `max` |
| Chart / Sankey | `SankeyChart` | nodes → `nodes`, flows → `links` |
| Chart / Stage bars | `StageBarChart` | stages → `stages`, rows → `rows` |
| Heading | `Heading` | level → `level`, size → `size`, text → children |
| Icon | `Icon` | icon → `icon`, size → `size`, labelled → `label` |
| Page header | `PageHeader` | title → `title`, description → `description`, breadcrumbs → `breadcrumbs`, actions → `actions` |
| Page layout | `PageLayout` | header → `header`, pane → `pane` (with `paneLabel`), footer → `footer`, content → children |
| Notification bell, Notification panel | `NotificationCenter` | unread is derived from `items` |
| Confirm dialog | `ConfirmDialog` | phrase → `requireText` |
| Toast / With action | `Toast` | action → `item.action` |
| Data table row / Expanded | `DataTable` | `renderExpanded` |
| Columns popover | `DataTable` | `columnToggle` |
| Skeleton | `Skeleton` | size by className |
| Empty state | `EmptyState` | title, description, action |
| Metric card (+ variants, states) | `MetricCard` and siblings | variant → component name |
| Delta | `Delta` | direction, value |
| Data table, Table row/cell/header cell | `DataTable` | columns, rows |
| Data table / Empty, / Loading | `DataTable` | empty, loading |
| Chart / Line, Bar grouped, Bar stacked, Ranked bar, Bar diverging, Heatmap, Donut | `LineChart`, `BarChart`, `Heatmap`, `DonutChart` | series, data; chart type → `variant` for bars |

Rows marked "interaction only" have a Figma variant for review purposes; the code derives that state from the user's input, so there is no prop to set.

Confirm exact prop names in `docs/components.md` and the exported types before wiring Code Connect; this table follows the public API as of 1.4.

## Fill styles (gradients)

Figma variables cannot hold gradients, so the four gradient tokens are paint styles on the Foundations page. A style with a transparent stop holds resolved colours, so `hero` and `fade` have a light and a dark style.

| Figma fill style | Token | CSS variable | Tailwind |
|---|---|---|---|
| `gradient/brand` | `gradient.brand` | `--pance-gradient-brand` | `bg-gradient-brand` |
| `gradient/hero-light`, `gradient/hero-dark` | `gradient.hero` (light, dark) | `--pance-gradient-hero` | `bg-gradient-hero` |
| `gradient/surface-soft` | `gradient.surface-soft` | `--pance-gradient-surface-soft` | `bg-gradient-surface-soft` |
| `gradient/fade-light`, `gradient/fade-dark` | `gradient.fade` (light, dark) | `--pance-gradient-fade` | `bg-gradient-fade` |

## Variable collections and modes

Each collection's modes match an attribute in code, so a frame set to a mode in Figma looks like the page with that attribute.

| Figma collection | Modes | Code |
|---|---|---|
| `Semantic` | Light, Dark, High contrast, High contrast dark | `data-theme`, `data-contrast` (DDR-DS-032) |
| `Brand` | Aqua, Indigo | `data-brand` on `<html>` (DDR-DS-041). `color/brand/*` is `--pance-color-brand-*`; the Semantic brand colours alias it |
| `Density` | Default, Compact, Comfortable | `data-density` on `<html>` or a section (DDR-DS-041). The component size variables (`button/size/*/height`, `input/size/*/height`, `card/padding`, `data-table/cell-padding-y`…) alias `density/*` |

The `gradient/brand` fill style holds resolved aqua colours, so it does not follow the Brand mode; in code `bg-gradient-brand` does. The `Density and brand` page shows the same components in each Brand and Density mode.
