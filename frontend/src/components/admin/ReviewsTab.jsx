import { useState } from "react";
import { toast } from "sonner";
import { Trash2, Star } from "lucide-react";
import { adminApi, errMsg } from "@/lib/api";
import { F, inputCls } from "./DishForm";

const EMPTY = { author: "", text: "", rating: 5, date: "" };

export const ReviewsTab = ({ reviews, reload }) => {
  const [f, setF] = useState(EMPTY);

  const add = async (e) => {
    e.preventDefault();
    if (!f.author.trim() || !f.text.trim()) return toast.error("Autore e testo sono obbligatori");
    try {
      await adminApi.post("/admin/reviews", f);
      setF(EMPTY);
      toast.success("Recensione pubblicata");
      reload();
    } catch (err) { toast.error(errMsg(err)); }
  };

  const remove = async (r) => {
    if (!window.confirm("Eliminare questa recensione?")) return;
    try { await adminApi.delete(`/admin/reviews/${r.id}`); reload(); } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2" data-testid="admin-reviews-tab">
      <form onSubmit={add} className="space-y-4 rounded-2xl border border-[#DFBE82]/15 bg-[#0E1012] p-5">
        <p className="text-sm text-[#A2A7AD]">Inserisci solo recensioni reali ricevute dai clienti (es. copiate da Google).</p>
        <F label="Autore *"><input className={inputCls} value={f.author} onChange={(e) => setF({ ...f, author: e.target.value })} data-testid="review-form-author" /></F>
        <F label="Valutazione">
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" onClick={() => setF({ ...f, rating: n })} data-testid={`review-form-star-${n}`} aria-label={`${n} stelle`}>
                <Star className={`h-6 w-6 ${n <= f.rating ? "fill-[#DFBE82] text-[#DFBE82]" : "text-[#DFBE82]/30"}`} />
              </button>
            ))}
          </div>
        </F>
        <F label="Testo *"><textarea className={`${inputCls} h-28 py-2`} value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} data-testid="review-form-text" /></F>
        <F label="Data (facoltativa)"><input className={inputCls} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} placeholder="es. Ottobre 2026" data-testid="review-form-date" /></F>
        <button type="submit" data-testid="review-form-save" className="rounded-full bg-[#DFBE82] px-6 py-2.5 text-sm font-bold text-[#08090A]">Pubblica recensione</button>
      </form>
      <div className="space-y-3">
        {reviews.length === 0 && <p className="py-10 text-center text-sm text-[#A2A7AD]">Nessuna recensione inserita.</p>}
        {reviews.map((r) => (
          <div key={r.id} className="flex gap-3 rounded-xl border border-[#DFBE82]/12 bg-[#0E1012] p-4" data-testid={`admin-review-${r.id}`}>
            <div className="flex-1">
              <p className="text-xs text-[#DFBE82]">{"★".repeat(r.rating)} · {r.author}</p>
              <p className="mt-1 text-sm text-[#F6F4EE]/85">{r.text}</p>
            </div>
            <button type="button" onClick={() => remove(r)} className="self-start rounded-lg border border-red-900/50 p-2 text-red-300" aria-label="Elimina" data-testid={`admin-review-delete-${r.id}`}>
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
