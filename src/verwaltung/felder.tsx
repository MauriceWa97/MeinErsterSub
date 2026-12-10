import type { ReactNode } from 'react'

/** Kleine Formular-Bausteine für den Verwaltungsbereich */

export function Feld({ label, children, hilfe, className = '' }: { label: string; children: ReactNode; hilfe?: string; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      {children}
      {hilfe && <span className="mt-0.5 block text-xs text-stone-500">{hilfe}</span>}
    </label>
  )
}

export function TextFeld({ label, wert, onChange, mehrzeilig, hilfe, max = 1000, className }: { label: string; wert: string; onChange: (v: string) => void; mehrzeilig?: boolean; hilfe?: string; max?: number; className?: string }) {
  return (
    <Feld label={label} hilfe={hilfe} className={className}>
      {mehrzeilig ? (
        <textarea className="eingabe min-h-20" value={wert} maxLength={max} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className="eingabe" value={wert} maxLength={max} onChange={(e) => onChange(e.target.value)} />
      )}
    </Feld>
  )
}

/** Zahl oder „unbekannt“ (leeres Feld = null, niemals 0) */
export function ZahlFeld({ label, wert, onChange, schritt = 0.01, hilfe, className }: { label: string; wert: number | null | undefined; onChange: (v: number | null) => void; schritt?: number; hilfe?: string; className?: string }) {
  return (
    <Feld label={label} hilfe={hilfe} className={className}>
      <input
        className="eingabe tabular-nums"
        type="number"
        inputMode="decimal"
        step={schritt}
        min={0}
        value={wert ?? ''}
        placeholder="unbekannt"
        onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
      />
    </Feld>
  )
}

export function AuswahlFeld<T extends string>({ label, wert, optionen, onChange, className }: { label: string; wert: T; optionen: readonly (readonly [T, string])[]; onChange: (v: T) => void; className?: string }) {
  return (
    <Feld label={label} className={className}>
      <select className="eingabe" value={wert} onChange={(e) => onChange(e.target.value as T)}>
        {optionen.map(([w, l]) => <option key={w} value={w}>{l}</option>)}
      </select>
    </Feld>
  )
}

export function Abschnitt({ titel, children }: { titel: string; children: ReactNode }) {
  return (
    <fieldset className="karte space-y-3 p-4">
      <legend className="px-1 text-base font-black">{titel}</legend>
      {children}
    </fieldset>
  )
}
