/* Page template: settings. A recipe to copy, not a component (DDR-DS-040).
   Built only from what @pance/react exports. Replace the text and the settings with your own. */
import { useState } from 'react'
import { Button, Card, Heading, PageHeader, PageLayout, Stack, SwitchRow } from '@pance/react'

export const settingsText = {
  title: 'Settings',
  description: 'Choose how this workspace tells you about changes.',
  cancel: 'Cancel',
  save: 'Save changes',
  notifications: 'Notifications',
  email: 'Email',
  emailHint: 'A message when a stream stops.',
  inApp: 'In the app',
  inAppHint: 'A badge on the bell for every alert.',
  digest: 'Weekly summary',
  digestHint: 'Every Monday, the week in numbers.',
  privacy: 'Privacy',
  share: 'Share usage data',
  shareHint: 'Helps us improve the product. No event content is sent.',
}

export function SettingsTemplate({ text = settingsText }: { text?: typeof settingsText }) {
  const [on, setOn] = useState({ email: true, inApp: false, digest: true, share: false })
  const set = (key: keyof typeof on) => (v: boolean) => setOn((p) => ({ ...p, [key]: v }))
  return (
    <PageLayout
      header={
        <PageHeader
          title={text.title}
          description={text.description}
          actions={
            <>
              <Button variant="outlined" severity="secondary">{text.cancel}</Button>
              <Button>{text.save}</Button>
            </>
          }
        />
      }
    >
      <Stack gap={6} className="max-w-2xl">
        <Card className="p-5">
          <Stack gap={4}>
            <Heading level={2} size="h4">{text.notifications}</Heading>
            <SwitchRow label={text.email} description={text.emailHint} on={on.email} onChange={set('email')} />
            <SwitchRow label={text.inApp} description={text.inAppHint} on={on.inApp} onChange={set('inApp')} />
            <SwitchRow label={text.digest} description={text.digestHint} on={on.digest} onChange={set('digest')} />
          </Stack>
        </Card>
        <Card className="p-5">
          <Stack gap={4}>
            <Heading level={2} size="h4">{text.privacy}</Heading>
            <SwitchRow label={text.share} description={text.shareHint} on={on.share} onChange={set('share')} />
          </Stack>
        </Card>
      </Stack>
    </PageLayout>
  )
}
