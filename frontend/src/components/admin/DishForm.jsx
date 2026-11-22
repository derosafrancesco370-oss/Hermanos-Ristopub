import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, X, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { adminApi, errMsg, TAGS, ALLERGENS } from "@/lib/api";
import { ImageUpload } from "./ImageUpload";

export const inputCls =
  "h-10 w-full rounded-lg border border-[#DFBE82]/20 bg-[#121417] px-3 text-[16px] sm:text-sm text-[#F6F4EE] placeholder:text-[#A2A7AD]/60 focus:border-[#DFBE82]/70 focus:outline-none";

export const F = ({ label, children, className = "" }) => (
  <label className={`block ${className}`}>
    <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.15em] text-[#DFBE82]/80">{label}</span>
    {children}
  </label>
);

const toForm = (d, categoryId) => ({
  name: d?.name || "",
  category_id: d?.category_id || categoryId || "",
  section: d?.section || "",
  description: d?.description || "",
  ingredients: (d?.ingredients || []).join(", "),
  price: d?.price == null ? "" : Number(d.price).toFixed(2).replace(".", ","),
  price_note: d?.price_note || "",
  variants: (d?.variants || []).map((v) => ({ label: v.label, price: Number(v.price).toFixed(2).replace(".", ",") })),
  allergens: d?.allergens || [],
  tags: d?.tags || [],
  frozen: !!d?.frozen,
  available: d ? d.available !== false : true,
  image: d?.image || "",
});

const parsePrice = (v) => {
  const s = String(v).replace(",", ".").trim();
  return s === "" ? null : Number(s);
};

const Chips = ({ options, selected, onToggle, testid }) => (
  <div className="flex flex-wrap gap-2">
    {options.map((o) => {
      const on = selected.includes(o);
      return (
        <button key={o} type="button" onClick={() => onToggle(o)} data-testid={`${testid}-${o}`}
          className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${on ? "border-[#DFBE82] bg-[#DFBE82]/15 text-[#DFBE82]" : "border-[#DFBE82]/20 text-[#F6F4EE]/70"}`}>
          {o}
        </button>
      );
    })}
  </div>
);

export const Variants = ({ value, onChange }) => (
  <div className="space-y-2">
    {value.map((v, i) => (
      <div key={i} className="flex gap-2">
        <input className={inputCls} placeholder="Formato (es. 0,40 cl)" value={v.label} data-testid={`variant-label-${i}`}
          onChange={(e) => onChange(value.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
        <input className={`${inputCls} w-28`} inputMode="decimal" placeholder="€" value={v.price} data-testid={`variant-price-${i}`}
          onChange={(e) => onChange(value.map((x, j) => (j === i ? { ...x, price: e.target.value } : x)))} />
        <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="px-2 text-[#A2A7AD]" aria-label="Rimuovi formato"><X className="h-4 w-4" /></button>
      </div>
    ))}
    <button type="button" onClick={() => onChange([...value, { label: "", price: "" }])} data-testid="variant-add" className="flex items-center gap-1 text-xs text-[#DFBE82]">
      <Plus className="h-3.5 w-3.5" /> Aggiungi formato/prezzo
    </button>
  </div>
);

export const DishForm = ({ open, dish, categories, defaultCategory, onClose, onSaved }) => {
  const [f, setF] = useState(toForm(null));
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (open) setF(toForm(dish, defaultCategory)); }, [open, dish, defaultCategory]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const toggle = (k) => (o) => setF({ ...f, [k]: f[k].includes(o) ? f[k].filter((x) => x !== o) : [...f[k], o] });

  const save = async (e) => {
    e.preventDefault();
    const price = parsePrice(f.price);
    if (!f.name.trim() || !f.category_id) return toast.error("Nome e categoria sono obbligatori");
    if (price !== null && Number.isNaN(price)) return toast.error("Prezzo non valido");
    const variants = f.variants.filter((v) => v.label.trim()).map((v) => ({ label: v.label.trim(), price: parsePrice(v.price) }));
    if (variants.some((v) => v.price === null || Number.isNaN(v.price))) return toast.error("Controlla i prezzi dei formati");
    const body = {
      ...f, name: f.name.trim(), price, variants,
      ingredients: f.ingredients.split(",").map((s) => s.trim()).filter(Boolean),
    };
    setBusy(true);
    try {
      if (dish) await adminApi.put(`/admin/dishes/${dish.id}`, body);
      else await adminApi.post("/admin/dishes", body);
      toast.success(dish ? "Piatto aggiornato" : "Piatto aggiunto");
      onSaved();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto border-[#DFBE82]/25 bg-[#0E1012]" data-testid="dish-form-dialog">
        <DialogHeader>
          <DialogTitle className="font-cinzel tracking-[0.12em] text-[#DFBE82]">{dish ? "MODIFICA PIATTO" : "NUOVO PIATTO"}</DialogTitle>
          <DialogDescription>Le modifiche sono visibili subito nel menù pubblico.</DialogDescription>
        </DialogHeader>
        <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2 sm:w-1/2"><ImageUpload value={f.image} onChange={(p) => setF({ ...f, image: p })} testid="dish-image" /></div>
          <F label="Nome *" className="sm:col-span-2"><input className={inputCls} value={f.name} onChange={set("name")} data-testid="dish-form-name" /></F>
          <F label="Categoria *">
            <select className={inputCls} value={f.category_id} onChange={set("category_id")} data-testid="dish-form-category">
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </F>
          <F label="Sottosezione (facoltativa)"><input className={inputCls} value={f.section} onChange={set("section")} placeholder="es. Birre alla spina" data-testid="dish-form-section" /></F>
          <F label="Prezzo € (vuoto = senza prezzo)"><input className={inputCls} inputMode="decimal" value={f.price} onChange={set("price")} placeholder="es. 12,50" data-testid="dish-form-price" /></F>
          <F label="Nota quantità/peso"><input className={inputCls} value={f.price_note} onChange={set("price_note")} placeholder="es. 3 pz, 200 gr" data-testid="dish-form-price-note" /></F>
          <F label="Descrizione" className="sm:col-span-2"><textarea className={`${inputCls} h-24 py-2`} value={f.description} onChange={set("description")} data-testid="dish-form-description" /></F>
          <F label="Ingredienti (separati da virgola)" className="sm:col-span-2"><textarea className={`${inputCls} h-20 py-2`} value={f.ingredients} onChange={set("ingredients")} data-testid="dish-form-ingredients" /></F>
          <F label="Formati con prezzo diverso (es. spina)" className="sm:col-span-2"><Variants value={f.variants} onChange={(v) => setF({ ...f, variants: v })} /></F>
          <F label="Etichette" className="sm:col-span-2"><Chips options={TAGS} selected={f.tags} onToggle={toggle("tags")} testid="dish-form-tag" /></F>
          <F label="Allergeni" className="sm:col-span-2"><Chips options={ALLERGENS} selected={f.allergens} onToggle={toggle("allergens")} testid="dish-form-allergen" /></F>
          <div className="flex items-center justify-between rounded-lg border border-[#DFBE82]/15 px-3 py-2.5">
            <span className="text-sm">Prodotto surgelato</span>
            <Switch checked={f.frozen} onCheckedChange={(v) => setF({ ...f, frozen: v })} data-testid="dish-form-frozen" />
          </div>
          <div className="flex items-center justify-between rounded-lg border border-[#DFBE82]/15 px-3 py-2.5">
            <span className="text-sm">Visibile nel menù</span>
            <Switch checked={f.available} onCheckedChange={(v) => setF({ ...f, available: v })} data-testid="dish-form-available" />
          </div>
          <div className="flex justify-end gap-3 sm:col-span-2">
            <button type="button" onClick={onClose} className="rounded-full px-5 py-2.5 text-sm text-[#A2A7AD]" data-testid="dish-form-cancel">Annulla</button>
            <button type="submit" disabled={busy} data-testid="dish-form-save" className="flex items-center gap-2 rounded-full bg-[#DFBE82] px-6 py-2.5 text-sm font-bold text-[#08090A] disabled:opacity-50">
              {busy && <Loader2 className="h-4 w-4 animate-spin" />} Salva
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
