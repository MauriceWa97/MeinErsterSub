import { describe, expect, it } from 'vitest'
import { allergene, bestandteile, ernaehrung, naehrwerte, preise } from '../../src/lib/berechnung'
import { kat, sub } from './hilfe'

describe('Preisberechnung', () => {
  it('15-cm-Sub: Basispreis aus der Hauptzutat', () => {
    const p = preise(sub(), kat)
    expect(p.gesamt).toBe(kat.get('haupt-chicken-teriyaki')!.preise!.sub15!.wert)
  })
  it('30 cm nutzt den 30-cm-Preis, Extras den 30-cm-Aufpreis', () => {
    const p = preise(sub({ groesse: 30, extraIds: ['extra-bacon'] }), kat)
    const erwartet = kat.get('haupt-chicken-teriyaki')!.preise!.sub30!.wert! + kat.get('extra-bacon')!.aufpreis!.p30!
    expect(p.gesamt).toBeCloseTo(erwartet, 2)
  })
  it('zweite Käsesorte wird als Extra Käse berechnet', () => {
    const p = preise(sub({ kaeseIds: ['kaese-scheibenkaese', 'kaese-cheddar'] }), kat)
    expect(p.posten.some((x) => x.name.includes('Zweite Käsesorte'))).toBe(true)
  })
  it('Menü: Gesamt = Basis + Menü-Aufpreis, Vergleich mit Einzelkauf', () => {
    const m = kat.daten.menue
    const k = sub({ menue: true, menueGetraenkId: m.getraenke[0], menueBeilageId: m.beilagen[0] })
    const p = preise(k, kat)
    expect(p.gesamt).toBeCloseTo(kat.get('haupt-chicken-teriyaki')!.preise!.sub15!.wert! + m.aufpreis15!, 2)
    expect(p.einzelGesamt).not.toBeNull()
    expect(p.ersparnisMenue).toBeCloseTo(p.einzelGesamt! - p.menueGesamt!, 2)
  })
  it('Einzelbestellung mit Getränk und Snack zeigt, ob ein Menü günstiger wäre', () => {
    const m = kat.daten.menue
    const p = preise(sub({ getraenkIds: [m.getraenke[0]], snackIds: [m.beilagen[0]] }), kat)
    expect(p.menueGesamt).not.toBeNull()
  })
  it('unbekannter Preis führt zu „unbekannt“ statt Fantasiesumme', () => {
    const p = preise(sub({ extraIds: ['topping-nachos'] }), kat)
    const nachos = kat.get('topping-nachos')!
    if (nachos.aufpreis?.p15 === null) expect(p.gesamt).toBeNull()
    else expect(p.gesamt).not.toBeNull()
  })
})

describe('Nährwerte', () => {
  it('summiert offizielle Einzelwerte; 30 cm verdoppelt Brot und Belag', () => {
    const n15 = naehrwerte(sub(), kat, true)
    const n30 = naehrwerte(sub({ groesse: 30 }), kat, true)
    expect(n15.vollstaendig).toBe(true)
    expect(n30.summe.kcal).toBeCloseTo(n15.summe.kcal * 2, 0)
  })
  it('Salat ist immer unvollständig (Salatbasis ohne Einzelwert)', () => {
    const n = naehrwerte(sub({ produktart: 'salat', groesse: null, brotId: null, toasten: null }), kat, true)
    expect(n.vollstaendig).toBe(false)
    expect(n.fehlend.join()).toMatch(/Salatbasis/)
  })
  it('fehlende Einzelwerte → unvollständig, Summe nur Mindestwert', () => {
    const ohneWert = kat.daten.artikel.find((a) => a.kategorie === 'hauptzutat' && (a.einzelwertUnbekannt || !a.naehrwerte) && a.produktarten?.includes('sub'))
    if (!ohneWert) return
    const n = naehrwerte(sub({ hauptzutatId: ohneWert.id }), kat, true)
    expect(n.vollstaendig).toBe(false)
  })
  it('Italian B.M.T. summiert die Einzelbestandteile (Salami, Peperoni, Schinken) ohne Doppelzählung', () => {
    const teile = bestandteile(sub({ hauptzutatId: 'haupt-italian-bmt' }), kat)
    expect(teile.filter((t) => t.rolle === 'haupt').length).toBe(1)
    const mit = naehrwerte(sub({ hauptzutatId: 'haupt-italian-bmt' }), kat, true)
    const ohne = naehrwerte(sub({ hauptzutatId: 'haupt-veggie-delite' }), kat, true)
    const komponenten = ['zutat-salami', 'zutat-peperoni', 'zutat-ham'].reduce((s, id) => s + (kat.get(id)!.naehrwerte!.kcal ?? 0), 0)
    expect(mit.summe.kcal - ohne.summe.kcal).toBeCloseTo(komponenten, 0)
    expect(mit.fehlend.join()).not.toMatch(/Italian B\.M\.T/)
  })
  it('Veggie Delite hat keine Hauptzutat-Nährwerte', () => {
    const teile = bestandteile(sub({ hauptzutatId: 'haupt-veggie-delite' }), kat)
    expect(teile.some((t) => t.rolle === 'haupt')).toBe(false)
  })
  it('Wrap verwendet automatisch die Tortilla', () => {
    const teile = bestandteile(sub({ produktart: 'wrap', groesse: null, brotId: 'brot-wrap' }), kat)
    expect(teile.filter((t) => t.rolle === 'brot').map((t) => t.artikel.id)).toEqual(['brot-wrap'])
  })
})

describe('Allergene & Ernährung', () => {
  it('sammelt Allergene aller Bestandteile', () => {
    const a = allergene(sub(), kat, true)
    expect(a.enthalten).toContain('gluten')
  })
  it('unbekannte Allergeninfo wird gemeldet', () => {
    const a = allergene(sub({ hauptzutatId: 'haupt-cheesy-gouda' }), kat, true)
    expect(a.unbekannt.length).toBeGreaterThan(0)
  })
  it('Fleisch → nicht vegetarisch', () => {
    expect(ernaehrung(sub(), kat).vegetarisch).toBe('nein')
  })
})
