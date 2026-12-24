/* Page template: sign in. A recipe to copy, not a component (DDR-DS-040).
   Built only from what @pance/react exports. Replace the text and the brand with your own. */
import { type FormEvent } from 'react'
import { Button, Card, Field, Heading, IconWave, Icon, Input, Link, PageLayout, Stack } from '@pance/react'

export const signInText = {
  brand: 'Pance',
  title: 'Sign in',
  description: 'Use the email you signed up with.',
  email: 'Email',
  password: 'Password',
  submit: 'Sign in',
  forgot: 'Forgot your password?',
  footer: 'Need an account? Ask an admin of your workspace.',
}

export function SignInTemplate({ text = signInText }: { text?: typeof signInText }) {
  const submit = (e: FormEvent) => e.preventDefault()
  return (
    <PageLayout
      header={
        <Stack direction="horizontal" gap={2} align="center" className="font-display text-lg font-extrabold text-ink">
          <Icon icon={IconWave} size="lg" className="text-primary-fg" />
          {text.brand}
        </Stack>
      }
      footer={text.footer}
    >
      <div className="mx-auto w-full max-w-sm py-6">
        <Card className="p-6">
          <form onSubmit={submit} aria-labelledby="sign-in-title">
            <Stack gap={5}>
              <Stack gap={1}>
                <Heading level={1} size="h2" id="sign-in-title">{text.title}</Heading>
                <p className="m-0 text-sm text-ink-muted">{text.description}</p>
              </Stack>
              <Field label={text.email}>
                <Input type="email" autoComplete="email" />
              </Field>
              <Field label={text.password}>
                <Input type="password" autoComplete="current-password" />
              </Field>
              <Button type="submit" block>{text.submit}</Button>
              <p className="m-0 text-sm"><Link href="#">{text.forgot}</Link></p>
            </Stack>
          </form>
        </Card>
      </div>
    </PageLayout>
  )
}
