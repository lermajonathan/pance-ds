/* Docs pages for the page templates (DDR-DS-040): a live preview in its own document, the recipe code
   to copy, and the pieces it uses. The preview runs in a frame so the template's own landmarks and h1
   are those of a real page, not nested inside the docs page. */
import { useState } from 'react'
import { Badge, SegmentedControl, Stack, useTheme } from '../components'
import { useI18n, type Key } from '../i18n'
import { useDirection } from './direction'
import { Page, Section } from './showcase'
import { Snippet } from './get-started'
import { templateById, type TemplateEntry, type TemplateId } from './templates'
import type { ListState } from './templates/list'

/** Address of a template's preview page, which the app routes at /:lang/preview/:id. */
export function previewUrl(lang: string, id: string, state?: string) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  const route = `/${lang}/preview/${id}${state && state !== 'ready' ? `?state=${state}` : ''}`
  return import.meta.env.VITE_HASH_ROUTER ? `${base}/#${route}` : `${base}${route}`
}

export function TemplatePage({ id }: { id: TemplateId }) {
  const { t, lang } = useI18n()
  const { resolved, moreContrast, density, brand } = useTheme()
  const dir = useDirection()
  const entry = templateById(id) as TemplateEntry
  const [state, setState] = useState<ListState>('ready')
  const name = t(`nav.template.${id}` as Key)
  const src = previewUrl(lang, id, state)
  return (
    <Page eyebrow={t('nav.group.templates')} title={name} lead={t(`templates.lead.${id}` as Key)}>
      <Section title={t('templates.preview.title')} hint={t('templates.preview.hint')}>
        <Stack gap={3}>
          <Stack direction="horizontal" gap={3} wrap align="center" justify="between">
            {entry.states ? (
              <SegmentedControl
                size="sm"
                label={t('templates.state.label')}
                value={state}
                onChange={setState}
                options={entry.states.map((s) => ({ value: s, label: t(`templates.state.${s}` as Key) }))}
              />
            ) : <span />}
            <a href={src} target="_blank" rel="noopener noreferrer" className="pance-focus rounded-md text-sm font-medium text-ink-link underline-offset-4 hover:underline">
              {t('templates.preview.open')}
            </a>
          </Stack>
          <iframe
            key={`${resolved}-${moreContrast}-${density}-${brand}-${dir}-${state}`}
            src={src}
            title={t('templates.preview.frame', { name })}
            className="h-[45rem] w-full rounded-2xl border border-line bg-ground"
          />
        </Stack>
      </Section>
      <Section title={t('templates.code.title')} hint={t('templates.code.hint')}>
        <div data-pance-recipe="">
          <Snippet code={entry.code} label={entry.file} scroll />
        </div>
      </Section>
      <Section title={t('templates.pieces.title')} hint={t('templates.pieces.hint')}>
        <Stack as="ul" direction="horizontal" gap={2} wrap>
          {entry.pieces.map((p) => <li key={p}><Badge severity="primary" variant="soft">{p}</Badge></li>)}
        </Stack>
      </Section>
    </Page>
  )
}

/** The template on a page of its own, for the preview frame and "Open full size". */
export function TemplatePreview({ id, state }: { id: string; state: string | null }) {
  const { lang } = useI18n()
  const entry = templateById(id)
  if (!entry) return null
  const s = (entry.states?.includes(state as ListState) ? state : 'ready') as ListState
  return (
    <div className="min-h-[100dvh] bg-ground text-ink">
      {entry.render({ es: lang === 'es', locale: lang === 'es' ? 'es-CO' : 'en-US', state: s })}
    </div>
  )
}
