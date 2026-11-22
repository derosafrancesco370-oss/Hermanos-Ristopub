import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, EyeOff, Search } from "lucide-react";
import { adminApi, errMsg, formatPrice, normalize, slug } from "@/lib/api";
import { PhotoFrame } from "@/components/menu/Ornaments";
import { Tags } from "@/components/menu/DishBits";
import { DishForm, inputCls } from "./DishForm";

const IconBtn = ({ onClick, label, children, testid, danger, disabled }) => (
  <button type="button" onClick={onClick} aria-label={label} title={label} data-testid={testid} disabled={disabled}
    className={`rounded-lg border p-2 transition-colors disabled:opacity-25 ${danger ? "border-red-900/50 text-red-300 hover:bg-red-950/40" : "border-[#DFBE82]/20 text-[#DFBE82] hover:bg-[#DFBE82]/10"}`}>
    {children}
  </button>
);

export const DishesTab = ({ categories, dishes, reload }) => {
  const [cat, setCat] = useState(categories[0]?.id || "");
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);

  const list = useMemo(() => {
    const n = normalize(q.trim());
    if (n) return dishes.filter((d) => normalize(d.name).includes(n));
    return dishes.filter((d) => d.category_id === cat).sort((a, b) => a.order - b.order);
  }, [dishes, cat, q]);

  const move = async (i, dir) => {
    const ids = list.map((d) => d.id);
    const j = i + dir;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    try {
      await adminApi.put("/admin/dishes/reorder", { ids });
      reload();
    } catch (e) { toast.error(errMsg(e)); }
  };

  const remove = async (d) => {
    if (!window.confirm(`Eliminare definitivamente "${d.name}"?`)) return;
    try {
      await adminApi.delete(`/admin/dishes/${d.id}`);
      toast.success("Piatto eliminato");
      reload();
    } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div data-testid="admin-dishes-tab">
      <div className="flex flex-col gap-3 sm:flex-row">
        <select className={`${inputCls} sm:w-64`} value={cat} onChange={(e) => { setCat(e.target.value); setQ(""); }} data-testid="admin-dish-category-filter">
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <label className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-[#A2A7AD]" />
          <input className={`${inputCls} pl-9`} placeholder="Cerca in tutto il menù…" value={q} onChange={(e) => setQ(e.target.value)} data-testid="admin-dish-search" />
        </label>
        <button type="button" onClick={() => { setEditing(null); setOpen(true); }} data-testid="admin-add-dish-button"
          className="flex items-center justify-center gap-2 rounded-full bg-[#DFBE82] px-5 py-2.5 text-sm font-bold text-[#08090A]">
          <Plus className="h-4 w-4" /> Nuovo piatto
        </button>
      </div>
      <div className="mt-5 space-y-2">
        {list.length === 0 && <p className="py-10 text-center text-sm text-[#A2A7AD]">Nessun piatto.</p>}
        {list.map((d, i) => (
          <div key={d.id} className="flex items-center gap-3 rounded-xl border border-[#DFBE82]/12 bg-[#0E1012] p-2.5" data-testid={`admin-dish-${slug(d.name)}`}>
            <PhotoFrame image={d.image} alt={d.name} small className="h-14 w-14 shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 truncate font-display text-[15px]">
                {d.name} {!d.available && <EyeOff className="h-3.5 w-3.5 text-[#A2A7AD]" />}
              </p>
              <p className="text-xs text-[#A2A7AD]">
                {d.section && `${d.section} · `}
                {d.variants?.length ? d.variants.map((v) => `${v.label} ${formatPrice(v.price)}`).join(" / ") : formatPrice(d.price) || "senza prezzo"}
              </p>
              <Tags tags={d.tags} className="mt-1" />
            </div>
            <div className="flex shrink-0 flex-wrap justify-end gap-1.5">
              {!q && <IconBtn label="Sposta su" onClick={() => move(i, -1)} disabled={i === 0} testid={`admin-dish-up-${i}`}><ArrowUp className="h-4 w-4" /></IconBtn>}
              {!q && <IconBtn label="Sposta giù" onClick={() => move(i, 1)} disabled={i === list.length - 1} testid={`admin-dish-down-${i}`}><ArrowDown className="h-4 w-4" /></IconBtn>}
              <IconBtn label="Modifica" onClick={() => { setEditing(d); setOpen(true); }} testid={`admin-dish-edit-${slug(d.name)}`}><Pencil className="h-4 w-4" /></IconBtn>
              <IconBtn label="Elimina" danger onClick={() => remove(d)} testid={`admin-dish-delete-${slug(d.name)}`}><Trash2 className="h-4 w-4" /></IconBtn>
            </div>
          </div>
        ))}
      </div>
      <DishForm open={open} dish={editing} categories={categories} defaultCategory={cat}
        onClose={() => setOpen(false)} onSaved={() => { setOpen(false); reload(); }} />
    </div>
  );
};
