/* Page template: create form. A recipe to copy, not a component (DDR-DS-040).
   Built only from what @pance/react exports. Replace the text and the fields with your own. */
import { useState, type FormEvent } from 'react'
import { Button, Card, Field, Heading, Input, NumberField, PageHeader, PageLayout, Select, Stack } from '@pance/react'

export const createText = {
  streams: 'Streams',
  title: 'New stream',
  description: 'A stream collects events from one source.',
  cancel: 'Cancel',
  create: 'Create stream',
  form: 'Stream details',
  name: 'Name',
  nameHint: 'Lowercase letters, numbers and dashes.',
  nameError: 'Give the stream a name.',
  region: 'Region',
  retention: 'Retention in days',
  retentionHint: 'From 1 to 90 days.',
}

export function CreateTemplate({ text = createText }: { text?: typeof createText }) {
  const [name, setName] = useState('')
  const [region, setRegion] = useState('us-east')
  const [days, setDays] = useState<number | null>(30)
  const [tried, setTried] = useState(false)
  const submit = (e: FormEvent) => { e.preventDefault(); setTried(true) }
  const nameError = tried && !name.trim() ? text.nameError : undefined
  return (
    <PageLayout
      header={
        <PageHeader
          breadcrumbs={[{ label: text.streams, href: '#' }, { label: text.title }]}
          title={text.title}
          description={text.description}
          actions={
            <>
              <Button variant="outlined" severity="secondary">{text.cancel}</Button>
              <Button type="submit" form="new-stream">{text.create}</Button>
            </>
          }
        />
      }
    >
      <form id="new-stream" onSubmit={submit} noValidate aria-labelledby="new-stream-title" className="max-w-xl">
        <Card className="p-5">
          <Stack gap={5}>
            <Heading level={2} size="h4" id="new-stream-title">{text.form}</Heading>
            <Field label={text.name} hint={text.nameHint} error={nameError} required>
              <Input value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
            </Field>
            <Field label={text.region}>
              <Select options={['us-east', 'eu-west', 'ap-south']} value={region} onChange={setRegion} />
            </Field>
            <Field label={text.retention} hint={text.retentionHint}>
              <NumberField value={days} onValueChange={setDays} min={1} max={90} />
            </Field>
          </Stack>
        </Card>
      </form>
    </PageLayout>
  )
}
