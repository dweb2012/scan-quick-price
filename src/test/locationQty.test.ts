import { describe, it, expect, vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

import { parseLocationQty } from "@/lib/exportCasB";

describe("Quantité à cet emplacement", () => {
  it("est obligatoire", () => {
    expect(parseLocationQty("")).toBeNull();
    expect(parseLocationQty("  ")).toBeNull();
  });
  it("accepte un entier ≥ 0", () => {
    expect(parseLocationQty("0")).toBe(0);
    expect(parseLocationQty("12")).toBe(12);
  });
  it("refuse négatif, décimal et texte", () => {
    expect(parseLocationQty("-1")).toBeNull();
    expect(parseLocationQty("2.5")).toBeNull();
    expect(parseLocationQty("abc")).toBeNull();
  });
});
