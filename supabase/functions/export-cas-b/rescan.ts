export const RESCAN_HEADERS = ['Réf', 'Code barre', 'Libellé', 'Marque', 'Stock', 'Emplacement', 'Note', 'Etat', "Onglet d'origine", "Ligne d'origine"];

const code = (value: unknown) => String(value ?? '').trim().replace(/^'/, '');

/** Seule la date du marqueur Re-scan compte, pas une date saisie dans la note. */
export function alreadyLoggedRescan(
  rows: unknown[][], ref: unknown, barcode: unknown, emplacement: unknown, day: string,
): boolean {
  const candidates = [code(ref), code(barcode)].filter(Boolean);
  return rows.slice(1).some((row) => {
    const loggedDay = /Re-scan (\d{2}\/\d{2}\/\d{4})(?:\s|,|$)/.exec(String(row[6] ?? ''))?.[1];
    return candidates.some((c) => [code(row[0]), code(row[1])].includes(c))
      && String(row[5] ?? '').trim() === String(emplacement ?? '').trim()
      && loggedDay === day;
  });
}

/** Les erreurs empêchent de poursuivre l'envoi dans l'onglet d'origine. */
export async function logRescan(
  api: (path: string, init?: RequestInit) => Promise<Response>,
  row: unknown[], day: string,
): Promise<{ alreadyLogged?: true }> {
  const checked = async (path: string, init?: RequestInit) => {
    const response = await api(path, init);
    if (!response.ok) throw new Error(`Suivi des re-scans impossible (${response.status})`);
    return response;
  };
  const metadata = await (await checked('?fields=sheets(properties(title))')).json();
  if (!(metadata.sheets ?? []).some((s: { properties?: { title?: string } }) => s.properties?.title === 'F')) {
    await checked(':batchUpdate', {
      method: 'POST', body: JSON.stringify({ requests: [{ addSheet: { properties: { title: 'F' } } }] }),
    });
    await checked('/values/F!A1:J1?valueInputOption=RAW', {
      method: 'PUT', body: JSON.stringify({ values: [RESCAN_HEADERS] }),
    });
  }
  const rows: unknown[][] = (await (await checked('/values/F!A:Z')).json()).values ?? [];
  if (alreadyLoggedRescan(rows, row[0], row[1], row[5], day)) return { alreadyLogged: true };
  let last = 0;
  rows.forEach((r, i) => { if (r.some((c) => String(c ?? '').trim() !== '')) last = i + 1; });
  const next = Math.max(2, last + 1);
  await checked(`/values/F!A${next}:J${next}?valueInputOption=USER_ENTERED`, {
    method: 'PUT', body: JSON.stringify({ values: [row] }),
  });
  return {};
}