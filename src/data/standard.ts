import roh from './produktdaten.json'
import type { Datenbestand } from './typen'

/** Der mit der App ausgelieferte, geprüfte Datenbestand. */
export const STANDARD_DATEN = roh as unknown as Datenbestand
