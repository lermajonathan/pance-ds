/* Pance · Theme — ThemeProvider, useTheme, ThemeToggle, themeInitScript.
   Dark mode is the `[data-theme="dark"]` block of the token CSS and high contrast is the
   `[data-contrast="more"]` block (DDR-DS-032). This file only decides which values the attributes
   on <html> take: the person's choice, or the system setting when the choice is "system".
   Density (`data-density`) and brand (`data-brand`) are token modes too (DDR-DS-041); "default" and "aqua" leave
   the attribute off. Every choice is remembered in localStorage (and works without it). */
import { createContext, useCallback, useContext, useEffect, useId, useMemo, useState, type ReactNode } from 'react'
import { useLabels } from './labels'
import { IconDesktop, IconMoon, IconSun } from '../icons'
import { SegmentedControl, Toggle } from './selection'
import type { Density } from './table'

export type ThemeMode = 'light' | 'dark' | 'system'
/** `system` follows `prefers-contrast: more`; `more` and `normal` override it. */
export type ContrastMode = 'more' | 'normal' | 'system'
/** Brand themes swap the brand colour ramp. `aqua` is the default; add your own with a ramp and a `pance.brands` entry. */
export type BrandTheme = 'aqua' | 'indigo' | (string & {})
type ThemeCtx = {
  mode: ThemeMode; resolved: 'light' | 'dark'; setMode: (m: ThemeMode) => void
  contrast: ContrastMode; moreContrast: boolean; setContrast: (c: ContrastMode) => void
  density: Density; setDensity: (d: Density) => void
  brand: BrandTheme; setBrand: (b: BrandTheme) => void
}

const DEFAULT_KEY = 'pance-theme'
const CONTRAST_KEY = 'pance-contrast'
const DENSITY_KEY = 'pance-density'
const BRAND_KEY = 'pance-brand'
const ThemeContext = createContext<ThemeCtx>({ mode: 'system', resolved: 'light', setMode: () => {}, contrast: 'system', moreContrast: false, setContrast: () => {}, density: 'default', setDensity: () => {}, brand: 'aqua', setBrand: () => {} })

const query = (q: string) => typeof window !== 'undefined' && !!window.matchMedia?.(q).matches
const systemDark = () => query('(prefers-color-scheme: dark)')
const systemMore = () => query('(prefers-contrast: more)')
const isMode = (v: unknown): v is ThemeMode => v === 'light' || v === 'dark' || v === 'system'
const isContrast = (v: unknown): v is ContrastMode => v === 'more' || v === 'normal' || v === 'system'
const isDensity = (v: unknown): v is Density => v === 'compact' || v === 'default' || v === 'comfortable'
const isBrand = (v: unknown): v is BrandTheme => typeof v === 'string' && /^[a-z][a-z0-9-]*$/.test(v)
/** No attribute means the default: tokens.css has no block for "default density on <html>" or "aqua". */
const setAttr = (name: string, value: string, fallback: string) => {
  const el = document.documentElement
  if (value === fallback) el.removeAttribute(name)
  else el.setAttribute(name, value)
}

/** Inline this in <head> (before your CSS) so the first paint already has the right theme, contrast, density and brand:
 *  <script dangerouslySetInnerHTML={{ __html: themeInitScript() }} /> */
export const themeInitScript = (storageKey = DEFAULT_KEY, contrastKey = CONTRAST_KEY, densityKey = DENSITY_KEY, brandKey = BRAND_KEY) =>
  `(function(){try{var m=localStorage.getItem(${JSON.stringify(storageKey)})||'system';var d=m==='dark'||(m==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);var e=document.documentElement;e.setAttribute('data-theme',d?'dark':'light');e.style.colorScheme=d?'dark':'light';var c=localStorage.getItem(${JSON.stringify(contrastKey)});if(c==='more'||c==='normal')e.setAttribute('data-contrast',c);var n=localStorage.getItem(${JSON.stringify(densityKey)});if(n==='compact'||n==='comfortable')e.setAttribute('data-density',n);var b=localStorage.getItem(${JSON.stringify(brandKey)});if(b&&b!=='aqua'&&/^[a-z][a-z0-9-]*$/.test(b))e.setAttribute('data-brand',b)}catch(e){}})()`

export function ThemeProvider({
  defaultMode = 'system', defaultDensity = 'default', defaultBrand = 'aqua',
  storageKey = DEFAULT_KEY, contrastKey = CONTRAST_KEY, densityKey = DENSITY_KEY, brandKey = BRAND_KEY, children,
}: {
  defaultMode?: ThemeMode
  /** Density for the whole page until the person picks one. A section can still set its own `data-density`. */
  defaultDensity?: Density
  /** Brand theme until the person picks one. */
  defaultBrand?: BrandTheme
  storageKey?: string; contrastKey?: string; densityKey?: string; brandKey?: string
  children: ReactNode
}) {
  const [mode, setModeState] = useState<ThemeMode>(defaultMode)
  const [density, setDensityState] = useState<Density>(defaultDensity)
  const [brand, setBrandState] = useState<BrandTheme>(defaultBrand)
  const [dark, setDark] = useState(false)
  const [contrast, setContrastState] = useState<ContrastMode>('system')
  const [systemMoreOn, setSystemMoreOn] = useState(false)

  // Read the stored choices after mount (keeps server and client markup identical).
  useEffect(() => {
    try { const s = localStorage.getItem(storageKey); if (isMode(s)) setModeState(s) } catch { /* storage blocked */ }
    try { const c = localStorage.getItem(contrastKey); if (isContrast(c)) setContrastState(c) } catch { /* storage blocked */ }
    try { const n = localStorage.getItem(densityKey); if (isDensity(n)) setDensityState(n) } catch { /* storage blocked */ }
    try { const b = localStorage.getItem(brandKey); if (isBrand(b)) setBrandState(b) } catch { /* storage blocked */ }
  }, [storageKey, contrastKey, densityKey, brandKey])

  useEffect(() => { setAttr('data-density', density, 'default') }, [density])
  useEffect(() => { setAttr('data-brand', brand, 'aqua') }, [brand])

  // No attribute means "follow the system": the token CSS reads prefers-contrast itself.
  useEffect(() => {
    const apply = () => {
      const el = document.documentElement
      if (contrast === 'system') el.removeAttribute('data-contrast')
      else el.setAttribute('data-contrast', contrast)
      setSystemMoreOn(systemMore())
    }
    apply()
    if (contrast !== 'system' || !window.matchMedia) return
    const q = window.matchMedia('(prefers-contrast: more)')
    q.addEventListener('change', apply)
    return () => q.removeEventListener('change', apply)
  }, [contrast])

  useEffect(() => {
    const apply = () => {
      const d = mode === 'dark' || (mode === 'system' && systemDark())
      setDark(d)
      const el = document.documentElement
      el.setAttribute('data-theme', d ? 'dark' : 'light')
      el.style.colorScheme = d ? 'dark' : 'light'
    }
    apply()
    if (mode !== 'system') return
    const q = window.matchMedia('(prefers-color-scheme: dark)')
    q.addEventListener('change', apply)
    return () => q.removeEventListener('change', apply)
  }, [mode])

  const setMode = useCallback((m: ThemeMode) => {
    setModeState(m)
    try { localStorage.setItem(storageKey, m) } catch { /* storage blocked */ }
  }, [storageKey])

  const setContrast = useCallback((c: ContrastMode) => {
    setContrastState(c)
    try { if (c === 'system') localStorage.removeItem(contrastKey); else localStorage.setItem(contrastKey, c) } catch { /* storage blocked */ }
  }, [contrastKey])

  const setDensity = useCallback((d: Density) => {
    setDensityState(d)
    try { localStorage.setItem(densityKey, d) } catch { /* storage blocked */ }
  }, [densityKey])

  const setBrand = useCallback((b: BrandTheme) => {
    setBrandState(b)
    try { localStorage.setItem(brandKey, b) } catch { /* storage blocked */ }
  }, [brandKey])

  // Derived in render, so the switch shows a new choice in the same render that makes it.
  const more = contrast === 'more' || (contrast === 'system' && systemMoreOn)
  const value = useMemo<ThemeCtx>(
    () => ({ mode, resolved: dark ? 'dark' : 'light', setMode, contrast, moreContrast: more, setContrast, density, setDensity, brand, setBrand }),
    [mode, dark, setMode, contrast, more, setContrast, density, setDensity, brand, setBrand],
  )
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export const useTheme = () => useContext(ThemeContext)

/** Light / Dark / System as a radio group (arrows move and select). Needs a ThemeProvider above it.
 *  `showContrast` adds a More contrast switch: until it is used, contrast follows the system.
 *  `iconOnly` leaves only the icons, for a header with little room; each keeps its name. */
export function ThemeToggle({ size = 'sm', showContrast = false, iconOnly = false, className = '' }: { size?: 'sm' | 'md' | 'lg'; showContrast?: boolean; iconOnly?: boolean; className?: string }) {
  const tt = useLabels()
  const { mode, setMode, moreContrast, setContrast } = useTheme()
  const contrastId = useId()
  return (
    <span className={className}>
      <span className="inline-flex items-center gap-4">
        <SegmentedControl<ThemeMode>
          label={tt.theme}
          size={size}
          iconOnly={iconOnly}
          value={mode}
          onChange={setMode}
          options={[
            { value: 'light', label: tt.themeLight, Icon: IconSun },
            { value: 'dark', label: tt.themeDark, Icon: IconMoon },
            { value: 'system', label: tt.themeSystem, Icon: IconDesktop },
          ]}
        />
        {showContrast && (
          <span className="inline-flex items-center gap-2">
            <span id={contrastId} className="whitespace-nowrap text-sm text-ink-soft">{tt.contrastMore}</span>
            <Toggle size="sm" on={moreContrast} onChange={(on) => setContrast(on ? 'more' : 'normal')} labelledBy={contrastId} />
          </span>
        )}
      </span>
    </span>
  )
}
