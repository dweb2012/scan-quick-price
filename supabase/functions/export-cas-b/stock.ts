// Le stock est propre à chaque emplacement : ces fonctions calculent la
// quantité d'UNE ligne du Sheet, jamais le stock global Dolibarr.

/** Valeur numérique d'une cellule Stock (vide ou illisible = 0, virgule décimale acceptée). */
export function parseSheetNumber(v: unknown): number {
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
  const s = String(v ?? '').replace(/^'/, '').replace(/[\s\u00a0\u202f]/g, '').replace(',', '.');
  if (!s) return 0;
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}

/**
 * Nouveau stock d'une ligne = stock actuel de cette ligne + quantité entrée.
 * Un stock négatif repart de 0.
 */
export function addDelta(cell: unknown, delta: number): number {
  return Math.round((Math.max(0, parseSheetNumber(cell)) + delta) * 1000) / 1000;
}

/** Garde-fou : un stock négatif reçu s'écrit 0 ; toute autre valeur est inchangée. */
export function nonNegativeStock<T>(v: T): T | number {
  const n = optionalNumber(v);
  return typeof n === 'number' && n < 0 ? 0 : v;
}

/** Nombre reçu du front (undefined si absent, NaN si invalide). */
export function optionalNumber(v: unknown): number | undefined {
  if (v === undefined || v === null || v === '') return undefined;
  return typeof v === 'number' ? v : Number(String(v).trim().replace(',', '.'));
}
