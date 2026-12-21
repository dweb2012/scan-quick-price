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

/** Nouveau stock d'une ligne = stock actuel de cette ligne + quantité entrée. */
export function addDelta(cell: unknown, delta: number): number {
  return Math.round((parseSheetNumber(cell) + delta) * 1000) / 1000;
}

/** Nombre reçu du front (undefined si absent, NaN si invalide). */
export function optionalNumber(v: unknown): number | undefined {
  if (v === undefined || v === null || v === '') return undefined;
  return typeof v === 'number' ? v : Number(String(v).trim().replace(',', '.'));
}
