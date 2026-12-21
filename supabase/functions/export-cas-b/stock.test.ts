import { addDelta, parseSheetNumber, optionalNumber, nonNegativeStock } from './stock.ts';

function eq(a: unknown, b: unknown) {
  if (!Object.is(a, b)) throw new Error(`attendu ${b}, reçu ${a}`);
}

Deno.test('cellule vide = 0, donc nouveau stock = delta', () => {
  eq(addDelta('', 4), 4);
  eq(addDelta(undefined, 4), 4);
});

Deno.test('le delta s’ajoute au stock de la ligne, pas à un total', () => {
  eq(addDelta(12, 3), 15);
  eq(addDelta('12', 3), 15);
});

Deno.test('virgule décimale acceptée', () => {
  eq(parseSheetNumber('2,5'), 2.5);
  eq(addDelta('2,5', 1), 3.5);
});

Deno.test('quantité reçue : absente, valide, invalide', () => {
  eq(optionalNumber(undefined), undefined);
  eq(optionalNumber(''), undefined);
  eq(optionalNumber(0), 0);
  eq(optionalNumber('7'), 7);
  eq(Number.isNaN(optionalNumber('abc') as number), true);
});

Deno.test('stock négatif : repart de 0 avant d’ajouter la quantité', () => {
  eq(addDelta(-2, 1), 1);
  eq(addDelta('-5', 3), 3);
});

Deno.test('garde-fou : stock négatif reçu écrit 0, le reste inchangé', () => {
  eq(nonNegativeStock(-1), 0);
  eq(nonNegativeStock('-2'), 0);
  eq(nonNegativeStock(4), 4);
  eq(nonNegativeStock(''), '');
  eq(nonNegativeStock(undefined), undefined);
});
