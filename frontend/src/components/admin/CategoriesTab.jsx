import { useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, EyeOff } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { adminApi, errMsg, slug } from "@/lib/api";
import { F, inputCls, Variants } from "./DishForm";

const EMPTY = { name: "", note: "", layout: "cards", visible: true, builder: false, base_options: [] };

const CategoryDialog = ({ cat, open, onClose, onSaved }) => {
  const [f, setF] = useState(EMPTY);
  const [prev, setPrev] = useState(null);
  if (open && prev !== (cat || "new")) {
    setPrev(cat || "new");
    setF(cat ? { name: cat.name, note: cat.note, layout: cat.layout, visible: cat.visible !== false, builder: !!cat.builder,
      base_options: (cat.base_options || []).map((b) => ({ label: b.label, price: Number(b.price).toFixed(2).replace(".", ",") })) } : EMPTY);
  }
  if (!open && prev) setPrev(null);

  const save = async (e) => {
    e.preventDefault();
    if (!f.name.trim()) return toast.error("Inserisci il nome");
    const base_options = f.base_options.filter((b) => b.label.trim())
      .map((b) => ({ label: b.label.trim(), price: Number(String(b.price).replace(",", ".")) }));
    if (base_options.some((b) => Number.isNaN(b.price))) return toast.error("Controlla i prezzi delle basi");
    const body = { ...f, base_options };
    try {
      if (cat) await adminApi.put(`/admin/categories/${cat.id}`, body);
      else await adminApi.post("/admin/categories", body);
      toast.success("Categoria salvata");
      onSaved();
    } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="border-[#DFBE82]/25 bg-[#0E1012]" data-testid="category-form-dialog">
        <DialogHeader>
          <DialogTitle className="font-cinzel tracking-[0.12em] text-[#DFBE82]">{cat ? "MODIFICA CATEGORIA" : "NUOVA CATEGORIA"}</DialogTitle>
          <DialogDescription>Nome, nota e stile di visualizzazione.</DialogDescription>
        </DialogHeader>
        <form onSubmit={save} className="space-y-4">
          <F label="Nome *"><input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} data-testid="category-form-name" /></F>
          <F label="Nota (es. Panino +1,50)"><input className={inputCls} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} data-testid="category-form-note" /></F>
          <F label="Visualizzazione">
            <select className={inputCls} value={f.layout} onChange={(e) => setF({ ...f, layout: e.target.value })} data-testid="category-form-layout">
              <option value="cards">Schede con foto grande</option>
              <option value="list">Lista compatta (aggiunte, bevande)</option>
            </select>
          </F>
          <div className="flex items-center justify-between rounded-lg border border-[#DFBE82]/15 px-3 py-2.5">
            <span className="text-sm">Visibile nel menù</span>
            <Switch checked={f.visible} onCheckedChange={(v) => setF({ ...f, visible: v })} data-testid="category-form-visible" />
          </div>
          <div className="flex items-center justify-between rounded-lg border border-[#DFBE82]/15 px-3 py-2.5">
            <span className="text-sm">"Componi tu": voci selezionabili con totale</span>
            <Switch checked={f.builder} onCheckedChange={(v) => setF({ ...f, builder: v })} data-testid="category-form-builder" />
          </div>
          {f.builder && (
            <F label="Basi da scegliere (es. Panino 1,50)">
              <Variants value={f.base_options} onChange={(v) => setF({ ...f, base_options: v })} />
            </F>
          )}
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-[#A2A7AD]">Annulla</button>
            <button type="submit" data-testid="category-form-save" className="rounded-full bg-[#DFBE82] px-6 py-2.5 text-sm font-bold text-[#08090A]">Salva</button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export const CategoriesTab = ({ categories, dishes, reload }) => {
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const count = (id) => dishes.filter((d) => d.category_id === id).length;

  const move = async (i, dir) => {
    const ids = categories.map((c) => c.id);
    [ids[i], ids[i + dir]] = [ids[i + dir], ids[i]];
    try { await adminApi.put("/admin/categories/reorder", { ids }); reload(); } catch (e) { toast.error(errMsg(e)); }
  };

  const remove = async (c) => {
    if (!window.confirm(`Eliminare la categoria "${c.name}"?`)) return;
    try { await adminApi.delete(`/admin/categories/${c.id}`); toast.success("Categoria eliminata"); reload(); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div data-testid="admin-categories-tab">
      <div className="flex justify-end">
        <button type="button" onClick={() => { setEditing(null); setOpen(true); }} data-testid="admin-add-category-button"
          className="flex items-center gap-2 rounded-full bg-[#DFBE82] px-5 py-2.5 text-sm font-bold text-[#08090A]">
          <Plus className="h-4 w-4" /> Nuova categoria
        </button>
      </div>
      <div className="mt-5 space-y-2">
        {categories.map((c, i) => (
          <div key={c.id} className="flex items-center gap-3 rounded-xl border border-[#DFBE82]/12 bg-[#0E1012] p-3" data-testid={`admin-category-${slug(c.name)}`}>
            <span className="w-7 text-center font-cinzel text-xs text-[#DFBE82]/60">{String(i + 1).padStart(2, "0")}</span>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 font-display">{c.name} {c.visible === false && <EyeOff className="h-3.5 w-3.5 text-[#A2A7AD]" />}</p>
              <p className="text-xs text-[#A2A7AD]">{count(c.id)} voci · {c.layout === "list" ? "lista" : "schede"}{c.builder ? ` · Componi tu${c.base_options?.length ? ` (basi: ${c.base_options.map((b) => b.label).join(", ")})` : ""}` : ""}{c.note ? ` · ${c.note}` : ""}</p>
            </div>
            <div className="flex gap-1.5">
              <button type="button" disabled={i === 0} onClick={() => move(i, -1)} data-testid={`admin-category-up-${i}`} className="rounded-lg border border-[#DFBE82]/20 p-2 text-[#DFBE82] disabled:opacity-25" aria-label="Sposta su"><ArrowUp className="h-4 w-4" /></button>
              <button type="button" disabled={i === categories.length - 1} onClick={() => move(i, 1)} data-testid={`admin-category-down-${i}`} className="rounded-lg border border-[#DFBE82]/20 p-2 text-[#DFBE82] disabled:opacity-25" aria-label="Sposta giù"><ArrowDown className="h-4 w-4" /></button>
              <button type="button" onClick={() => { setEditing(c); setOpen(true); }} data-testid={`admin-category-edit-${slug(c.name)}`} className="rounded-lg border border-[#DFBE82]/20 p-2 text-[#DFBE82]" aria-label="Modifica"><Pencil className="h-4 w-4" /></button>
              <button type="button" onClick={() => remove(c)} data-testid={`admin-category-delete-${slug(c.name)}`} className="rounded-lg border border-red-900/50 p-2 text-red-300" aria-label="Elimina"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
      </div>
      <CategoryDialog cat={editing} open={open} onClose={() => setOpen(false)} onSaved={() => { setOpen(false); reload(); }} />
    </div>
  );
};
