/* Page template: dashboard. A recipe to copy, not a component (DDR-DS-040).
   Built only from what @pance/react exports. Replace the text and the data with your own. */
import { Button, DataTable, Heading, IconCalendar, IconDownload, LineChart, MetricCard, PageHeader, PageLayout, Stack } from '@pance/react'

export const dashboardText = {
  title: 'Overview',
  description: 'How your streams did this week.',
  period: 'Last 7 days',
  export: 'Export',
  numbers: 'This week',
  vsBefore: 'vs. the week before',
  events: 'Events',
  errors: 'Error rate',
  streams: 'Active streams',
  chart: 'Events per day',
  days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  series: 'Events',
  table: 'Busiest streams',
  stream: 'Stream',
  region: 'Region',
  count: 'Events',
  footer: 'Numbers refresh every minute.',
}

const rows = [
  { name: 'checkout', region: 'us-east', events: 4120 },
  { name: 'auth', region: 'eu-west', events: 2980 },
  { name: 'billing', region: 'us-east', events: 1204 },
  { name: 'ledger', region: 'ap-south', events: 880 },
]

export function DashboardTemplate({ text = dashboardText, locale = 'en-US' }: { text?: typeof dashboardText; locale?: string }) {
  const n = (v: number) => v.toLocaleString(locale)
  return (
    <PageLayout
      header={
        <PageHeader
          title={text.title}
          description={text.description}
          actions={
            <>
              <Button variant="outlined" severity="secondary" Icon={IconCalendar}>{text.period}</Button>
              <Button Icon={IconDownload}>{text.export}</Button>
            </>
          }
        />
      }
      footer={text.footer}
    >
      <Stack gap={6}>
        <Stack as="section" gap={3} aria-labelledby="dashboard-numbers">
          <Heading level={2} size="h4" id="dashboard-numbers">{text.numbers}</Heading>
          <div className="grid gap-4 sm:grid-cols-3">
            <MetricCard label={text.events} value={n(18204)} delta={6.2} caption={text.vsBefore} trend={[12, 14, 13, 16, 15, 17, 18]} />
            <MetricCard label={text.errors} value={(0.42).toLocaleString(locale)} unit="%" delta={-8.1} upIsGood={false} caption={text.vsBefore} />
            <MetricCard label={text.streams} value={n(36)} />
          </div>
        </Stack>
        <LineChart title={text.chart} labels={text.days} series={[{ name: text.series, data: [2100, 2400, 2250, 2900, 2700, 3100, 3300] }]} />
        <DataTable
          caption={text.table}
          headingLevel={2}
          columns={[
            { key: 'name', header: text.stream },
            { key: 'region', header: text.region },
            { key: 'events', header: text.count, align: 'end', render: (r) => n(r.events) },
          ]}
          rows={rows}
          rowKey={(r) => r.name}
          rowLabel={(r) => r.name}
        />
      </Stack>
    </PageLayout>
  )
}
