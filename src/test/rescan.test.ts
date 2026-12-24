import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ invoke: vi.fn(), toast: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  functions: { invoke: mocks.invoke },
  auth: { getUser: async () => ({ data: { user: null } }) },
} }));
vi.mock("sonner", () => ({ toast: mocks.toast }));
import { sendCasA, sendCasB, sendCasC, sendCasD } from "@/lib/exportCasB";
import type { DolibarrProduct } from "@/lib/dolibarr";
const product: DolibarrProduct = { id: 1, ref: "09400842", barcode: "09365020", label: "BMY", stock_reel: 1,
  price: "0", price_ttc: "0", price_min: "0", price_min_ttc: "0", tva_tx: "20",
  array_options: { options_emplacement: "A1" } };

describe("Messages de re-scan A/B/C/D", () => {
  beforeEach(() => vi.clearAllMocks());
  for (const [name, send] of [
    ["A", () => sendCasA(product)], ["B", () => sendCasB(product)],
    ["C", () => sendCasC(product.ref)],
    ["D", () => sendCasD({ product, imageDataUrl: "data:image/jpeg;base64,AA==" })],
  ] as const) {
    it(`${name} renvoie la réponse et signale une nouvelle trace F`, async () => {
      const data = { ok: true, rescan: true, foundIn: name, foundRow: 5 };
      mocks.invoke.mockResolvedValue({ data });
      expect(await send()).toEqual(data);
      expect(mocks.toast).toHaveBeenCalledWith(`Déjà dans l'onglet ${name} (ligne 5) — ajouté à l'onglet F (re-scan)`);
    });
    it(`${name} reste silencieux si déjà tracé aujourd'hui`, async () => {
      mocks.invoke.mockResolvedValue({ data: { ok: true, rescan: true, alreadyLogged: true } });
      await send();
      expect(mocks.toast).not.toHaveBeenCalled();
    });
  }
  it("une erreur de suivi n'est pas présentée comme un succès", async () => {
    mocks.invoke.mockResolvedValue({ data: { ok: false, error: "Suivi impossible" } });
    await expect(sendCasA(product)).rejects.toThrow("Suivi impossible");
    expect(mocks.toast).not.toHaveBeenCalled();
  });
});