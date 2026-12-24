/* Page template: list with filters, and its empty, loading and error states. A recipe to copy, not a
   component (DDR-DS-040). Built only from what @pance/react exports. Replace the text and the data. */
import { useMemo, useState } from 'react'
import { Alert, Badge, Button, DataTable, EmptyState, Field, IconPlus, IconStream, PageHeader, PageLayout, Select, Stack } from '@pance/react'

export const listText = {
  title: 'Streams',
  description: 'Every stream in this workspace.',
  create: 'New stream',
  filters: 'Filters',
  region: 'Region',
  allRegions: 'All regions',
  status: 'Status',
  allStatuses: 'All statuses',
  flowing: 'Flowing',
  paused: 'Paused',
  table: 'All streams',
  search: 'Search streams',
  name: 'Name',
  emptyTitle: 'No streams yet',
  emptyText: 'Create a stream to start sending events.',
  errorTitle: 'The streams could not load',
  errorText: 'Check your connection and try again.',
  retry: 'Try again',
}

export type ListState = 'ready' | 'empty' | 'loading' | 'error'
type Stream = { name: string; region: string; status: 'flowing' | 'paused' }

const streams: Stream[] = [
  { name: 'checkout', region: 'us-east', status: 'flowing' },
  { name: 'auth', region: 'eu-west', status: 'flowing' },
  { name: 'billing', region: 'us-east', status: 'paused' },
  { name: 'ledger', region: 'ap-south', status: 'flowing' },
  { name: 'search', region: 'eu-west', status: 'paused' },
]

export function ListTemplate({ text = listText, state = 'ready' }: { text?: typeof listText; state?: ListState }) {
  const [search, setSearch] = useState('')
  const [region, setRegion] = useState(text.allRegions)
  const [status, setStatus] = useState(text.allStatuses)
  const statusName = { flowing: text.flowing, paused: text.paused }
  const rows = useMemo(() => streams.filter((s) =>
    s.name.includes(search.trim().toLowerCase()) &&
    (region === text.allRegions || s.region === region) &&
    (status === text.allStatuses || statusName[s.status] === status)), [search, region, status, text])
  const create = <Button Icon={IconPlus}>{text.create}</Button>

  let body
  if (state === 'error') {
    body = <Alert severity="danger" title={text.errorTitle} actions={<Button size="sm" variant="outlined" severity="danger">{text.retry}</Button>}>{text.errorText}</Alert>
  } else if (state === 'empty') {
    body = <EmptyState Icon={IconStream} title={text.emptyTitle} description={text.emptyText} action={create} headingLevel={2} />
  } else {
    body = (
      <Stack gap={4}>
        <Stack as="section" direction="horizontal" gap={3} wrap align="end" aria-label={text.filters}>
          <div className="w-48"><Field label={text.region}><Select options={[text.allRegions, 'us-east', 'eu-west', 'ap-south']} value={region} onChange={setRegion} /></Field></div>
          <div className="w-48"><Field label={text.status}><Select options={[text.allStatuses, text.flowing, text.paused]} value={status} onChange={setStatus} /></Field></div>
        </Stack>
        <DataTable
          caption={text.table}
          headingLevel={2}
          loading={state === 'loading'}
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder={text.search}
          columns={[
            { key: 'name', header: text.name, sortable: true },
            { key: 'region', header: text.region, sortable: true },
            { key: 'status', header: text.status, render: (s) => <Badge severity={s.status === 'flowing' ? 'success' : 'secondary'} dot>{statusName[s.status]}</Badge> },
          ]}
          rows={rows}
          rowKey={(s) => s.name}
          rowLabel={(s) => s.name}
        />
      </Stack>
    )
  }

  return (
    <PageLayout header={<PageHeader title={text.title} description={text.description} actions={state === 'empty' ? undefined : create} />}>
      {body}
    </PageLayout>
  )
}
