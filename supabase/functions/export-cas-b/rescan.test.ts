import { alreadyLoggedRescan, logRescan, RESCAN_HEADERS } from './rescan.ts';
const row = ['09400842', '09365020', 'Produit', 'Marque', 1, 'A1', 'par Alice • Re-scan 24/12/2026 12:00:00', 'A traiter', 'A', 5];
const eq = (actual: unknown, expected: unknown) => {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Attendu ${JSON.stringify(expected)}, reçu ${JSON.stringify(actual)}`);
};
Deno.test('anti-spam : même référence, emplacement et jour interdit une nouvelle ligne', () => {
  eq(alreadyLoggedRescan([RESCAN_HEADERS, row], '09400842', '', 'A1', '24/12/2026'), true);
  eq(alreadyLoggedRescan([RESCAN_HEADERS, row], '', '09365020', 'A1', '24/12/2026'), true);
  eq(alreadyLoggedRescan([RESCAN_HEADERS, row], '09400842', '', 'A2', '24/12/2026'), false);
  eq(alreadyLoggedRescan([RESCAN_HEADERS, row], '09400842', '', 'A1', '25/12/2026'), false);
  eq(alreadyLoggedRescan([RESCAN_HEADERS, row], 'AUTRE', '', 'A1', '24/12/2026'), false);
});
Deno.test('anti-spam : zéros conservés et date de note libre ignorée', () => {
  eq(alreadyLoggedRescan([RESCAN_HEADERS, ["'09400842", ...row.slice(1)]], '09400842', '', 'A1', '24/12/2026'), true);
  const previous = [...row]; previous[6] = 'par Alice • Re-scan 23/12/2026 12:00:00 • note 24/12/2026';
  eq(alreadyLoggedRescan([RESCAN_HEADERS, previous], '09400842', '', 'A1', '24/12/2026'), false);
});
Deno.test('F absent : création, entêtes, puis écriture explicite en ligne 2', async () => {
  const calls: string[] = [];
  const result = await logRescan(async (path, init) => {
    calls.push(path);
    if (path.startsWith('?')) return Response.json({ sheets: [] });
    if (path === '/values/F!A:Z') return Response.json({ values: [RESCAN_HEADERS] });
    if (path.includes('A2:J2')) eq(JSON.parse(String(init?.body)).values, [row]);
    return Response.json({});
  }, row, '24/12/2026');
  eq(result, {});
  eq(calls, ['?fields=sheets(properties(title))', ':batchUpdate', '/values/F!A1:J1?valueInputOption=RAW', '/values/F!A:Z', '/values/F!A2:J2?valueInputOption=USER_ENTERED']);
});
Deno.test('trace existante : aucune écriture, alreadyLogged renvoyé', async () => {
  const result = await logRescan(async (path, init) => {
    if (init) throw new Error('Aucune écriture attendue');
    return Response.json(path.startsWith('?') ? { sheets: [{ properties: { title: 'F' } }] } : { values: [RESCAN_HEADERS, row] });
  }, row, '24/12/2026');
  eq(result, { alreadyLogged: true });
});
Deno.test('échec de lecture F : ne pas écraser les lignes existantes', async () => {
  let rejected = false;
  try {
    await logRescan(async (path) => path.startsWith('?')
      ? Response.json({ sheets: [{ properties: { title: 'F' } }] })
      : new Response('Erreur', { status: 429 }), row, '24/12/2026');
  } catch { rejected = true; }
  eq(rejected, true);
});
