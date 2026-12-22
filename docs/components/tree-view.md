# TreeView

> A tree for folders, files and other deep hierarchies, with one chosen node.

```tsx
import { TreeView } from '@pance/react'
```

Source: [`src/components/tree-view.tsx`](../../src/components/tree-view.tsx) · Figma: `Tree item`, `Tree view`

## When to use

- Folder and file structures, categories and org charts with several levels.
- Large hierarchies whose children load from a server when a branch opens (`hasChildren` and `loadChildren`).

## When not to use

- One level of nesting: use `Accordion` or a `DataTable`.
- The main navigation of an app: use `NavMenu`.
- Showing and hiding page content: use `Accordion`.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `items` | `TreeItem[]` | **required** | Nodes in order, each with `id`, `label` and optional `meta`, `Icon`, `disabled`, `children` and `hasChildren`. |
| `label` | `string` | **required** | Accessible name of the tree. |
| `selected` | `string \| null` |  | The chosen node's id (controlled). |
| `defaultSelected` | `string \| null` | `null` | The chosen node when the tree is uncontrolled. |
| `onSelect` | `((id: string, item: TreeItem) => void)` |  |  |
| `expanded` | `string[]` |  | Ids of the open branches (controlled). |
| `defaultExpanded` | `string[]` | `[]` | Open branches when the tree is uncontrolled. |
| `onExpandedChange` | `((ids: string[]) => void)` |  |  |
| `loadChildren` | `((item: TreeItem) => Promise<TreeItem[]>)` |  | Brings the children of a branch marked `hasChildren` when it first opens. A rejected promise shows Retry. |

## Accessibility

- The WAI-ARIA tree pattern: `role="tree"` with a name, `treeitem` nodes and a `group` for the children of each open branch. `aria-expanded` is on branches only and `aria-selected` marks the chosen node.
- One Tab stop. → opens a branch or enters it, ← closes it or goes up, ↑ ↓ Home End move, Enter or Space choose, typing jumps to the next node that starts with those letters, and * opens the sibling branches. In right-to-left → and ← swap.
- Every node has `aria-level`, `aria-setsize` and `aria-posinset`, so the tree reads right when children load later. A loading branch is `aria-busy`, and loading and failures are announced; a failed branch offers a Retry button.
- A disabled node can be reached but not chosen. Focus and the chosen node look different in light, dark, high contrast and forced colours.

## Content

- Labels are the names people know (file and folder names). Put sizes or counts in `meta`, not in the label.

## Related

[`NavMenu`](nav-menu.md) · [`Accordion`](accordion.md) · [`DataTable`](data-table.md)

## Example

```tsx
<TreeView label="Project files" items={[{ id: 'src', label: 'src', Icon: IconFolder, children: [{ id: 'app', label: 'App.tsx', meta: '4 KB' }] }, { id: 'docs', label: 'docs', Icon: IconFolder, hasChildren: true }]} onSelect={(id) => go(id)} loadChildren={(item) => fetch('/api/tree/' + item.id).then((r) => r.json())} />
```
