/* Page template: detail or profile. A recipe to copy, not a component (DDR-DS-040).
   Built only from what @pance/react exports. Replace the text and the data with your own. */
import { Avatar, Badge, Button, Card, Heading, IconEdit, List, ListItem, PageHeader, PageLayout, Stack } from '@pance/react'

export const detailText = {
  team: 'Team',
  name: 'Ana Gómez',
  description: 'Payments team, Bogotá.',
  edit: 'Edit',
  contact: 'Contact and role',
  details: [['Email', 'ana@example.com'], ['Role', 'Admin'], ['Team', 'Payments'], ['Member since', 'March 2025']],
  activity: 'Recent activity',
  events: ['Paused the billing stream', 'Invited Luis Pérez', 'Changed the retention of checkout to 30 days'],
  times: ['2 hours ago', 'Yesterday', 'Monday'],
  summary: 'Profile summary',
  role: 'Admin',
  status: 'Active',
}

export function DetailTemplate({ text = detailText }: { text?: typeof detailText }) {
  return (
    <PageLayout
      header={
        <PageHeader
          breadcrumbs={[{ label: text.team, href: '#' }, { label: text.name }]}
          title={text.name}
          description={text.description}
          actions={<Button variant="outlined" severity="secondary" Icon={IconEdit}>{text.edit}</Button>}
        />
      }
      pane={
        <Card className="p-5">
          <Stack gap={3} align="start">
            <Heading level={2} size="h4">{text.summary}</Heading>
            <Avatar name={text.name} size={56} />
            <Stack direction="horizontal" gap={2} wrap>
              <Badge severity="primary">{text.role}</Badge>
              <Badge severity="success" dot>{text.status}</Badge>
            </Stack>
          </Stack>
        </Card>
      }
      paneLabel={text.summary}
    >
      <Stack gap={6}>
        <Card className="p-5">
          <Stack gap={4}>
            <Heading level={2} size="h4">{text.contact}</Heading>
            <dl className="m-0 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-[10rem_1fr]">
              {text.details.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-ink-muted">{k}</dt>
                  <dd className="m-0 min-w-0 break-words text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </Stack>
        </Card>
        <Card className="p-5">
          <Stack gap={4}>
            <Heading level={2} size="h4">{text.activity}</Heading>
            <List variant="divided">
              {text.events.map((e, i) => (
                <ListItem key={e}>
                  <Stack direction="horizontal" justify="between" gap={4}>
                    <span>{e}</span>
                    <span className="shrink-0 text-ink-muted">{text.times[i]}</span>
                  </Stack>
                </ListItem>
              ))}
            </List>
          </Stack>
        </Card>
      </Stack>
    </PageLayout>
  )
}
