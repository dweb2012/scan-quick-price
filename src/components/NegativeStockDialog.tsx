import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import type { DolibarrProduct } from "@/lib/dolibarr";
import { parseLocationQty } from "@/lib/exportCasB";

/**
 * Stock négatif dans Dolibarr : le stock repart de 0 et le commercial indique
 * la quantité réellement présente (vide = 1).
 */
const NegativeStockDialog = ({
  product,
  onConfirm,
  onClose,
}: {
  product: DolibarrProduct | null;
  onConfirm: (qty: number) => Promise<void>;
  onClose: () => void;
}) => {
  const [qty, setQty] = useState("");
  const [saving, setSaving] = useState(false);
  const qtyValue = parseLocationQty(qty);

  useEffect(() => {
    setQty("");
  }, [product?.id]);

  const handleSubmit = async () => {
    if (qtyValue === null || saving) return;
    setSaving(true);
    try {
      await onConfirm(qtyValue);
    } catch (e: any) {
      toast.error(e?.message || "Envoi au Google Sheet impossible");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={!!product} onOpenChange={(o) => { if (!o && !saving) onClose(); }}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Stock négatif</DialogTitle>
          <DialogDescription>
            {product?.ref} — Stock négatif dans Dolibarr ({product?.stock_reel}) — remis à 0.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSubmit();
          }}
          className="space-y-3"
        >
          <div className="space-y-1">
            <label htmlFor="negative-stock-qty" className="text-xs text-muted-foreground font-medium">
              Quantité présente
            </label>
            <Input
              id="negative-stock-qty"
              type="number"
              inputMode="numeric"
              pattern="[0-9]*"
              min="0"
              step="1"
              autoFocus
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              placeholder="1"
              className="touch-target text-base"
            />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={saving || qtyValue === null} className="w-full touch-target gap-2">
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              Valider
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default NegativeStockDialog;
