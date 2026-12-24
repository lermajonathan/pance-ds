/* The page templates shown on the docs site (DDR-DS-040). Each one is a recipe file that imports only
   from '@pance/react'; its source is what the docs page shows to copy, read with Vite's ?raw. */
import type { ReactNode } from 'react'
import { DashboardTemplate } from './dashboard'
import { ListTemplate, type ListState } from './list'
import { DetailTemplate } from './detail'
import { SettingsTemplate } from './settings'
import { CreateTemplate } from './create'
import { SignInTemplate } from './sign-in'
import { createEs, dashboardEs, detailEs, listEs, settingsEs, signInEs } from './es'
import dashboardCode from './dashboard.tsx?raw'
import listCode from './list.tsx?raw'
import detailCode from './detail.tsx?raw'
import settingsCode from './settings.tsx?raw'
import createCode from './create.tsx?raw'
import signInCode from './sign-in.tsx?raw'

export type TemplateId = 'dashboard' | 'list' | 'detail' | 'settings' | 'create' | 'sign-in'
type Ctx = { es: boolean; locale: string; state: ListState }
export type TemplateEntry = { id: TemplateId; file: string; code: string; pieces: string[]; states?: ListState[]; render: (c: Ctx) => ReactNode }

export const TEMPLATES: TemplateEntry[] = [
  { id: 'dashboard', file: 'dashboard.tsx', code: dashboardCode, pieces: ['PageLayout', 'PageHeader', 'Stack', 'Heading', 'MetricCard', 'LineChart', 'DataTable'], render: (c) => <DashboardTemplate text={c.es ? dashboardEs : undefined} locale={c.locale} /> },
  { id: 'list', file: 'list.tsx', code: listCode, pieces: ['PageLayout', 'PageHeader', 'Stack', 'Field', 'Select', 'DataTable', 'EmptyState', 'Alert'], states: ['ready', 'empty', 'loading', 'error'], render: (c) => <ListTemplate text={c.es ? listEs : undefined} state={c.state} /> },
  { id: 'detail', file: 'detail.tsx', code: detailCode, pieces: ['PageLayout', 'PageHeader', 'Card', 'Heading', 'List', 'Avatar', 'Badge'], render: (c) => <DetailTemplate text={c.es ? detailEs : undefined} /> },
  { id: 'settings', file: 'settings.tsx', code: settingsCode, pieces: ['PageLayout', 'PageHeader', 'Card', 'Heading', 'SwitchRow'], render: (c) => <SettingsTemplate text={c.es ? settingsEs : undefined} /> },
  { id: 'create', file: 'create.tsx', code: createCode, pieces: ['PageLayout', 'PageHeader', 'Card', 'Field', 'Input', 'Select', 'NumberField'], render: (c) => <CreateTemplate text={c.es ? createEs : undefined} /> },
  { id: 'sign-in', file: 'sign-in.tsx', code: signInCode, pieces: ['PageLayout', 'Card', 'Heading', 'Field', 'Input', 'Button', 'Link'], render: (c) => <SignInTemplate text={c.es ? signInEs : undefined} /> },
]

export const templateById = (id: string) => TEMPLATES.find((t) => t.id === id)
