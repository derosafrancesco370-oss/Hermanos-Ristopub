import { useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { adminApi, errMsg } from "@/lib/api";
import { F, inputCls } from "./DishForm";
import { ImageUpload } from "./ImageUpload";

const FIELDS = [
  ["address", "Indirizzo completo", "Via …, Giugliano in Campania (NA)"],
  ["maps_url", "Link Google Maps (facoltativo)", "https://maps.app.goo.gl/…"],
  ["phone", "Telefono per chiamate (facoltativo)", "+39 …"],
  ["whatsapp", "Numero WhatsApp (solo cifre con prefisso)", "393518160611"],
  ["google_review_url", "Link recensioni Google", "https://g.page/r/…/review"],
  ["instagram", "Instagram", ""],
  ["facebook", "Facebook", ""],
  ["tiktok", "TikTok", ""],
  ["public_url", "Indirizzo pubblico del menù (per il QR Code)", "https://…"],
];

export const SettingsTab = ({ settings, reload }) => {
  const [f, setF] = useState(settings);
  const [busy, setBusy] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await adminApi.put("/admin/settings", { ...f, whatsapp: f.whatsapp.replace(/\D/g, "") });
      toast.success("Impostazioni salvate");
      reload();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <form onSubmit={save} className="grid gap-5 lg:grid-cols-2" data-testid="admin-settings-tab">
      <div className="space-y-4">
        {FIELDS.map(([k, label, ph]) => (
          <F key={k} label={label}>
            <input className={inputCls} value={f[k] || ""} placeholder={ph} onChange={(e) => setF({ ...f, [k]: e.target.value })} data-testid={`settings-${k}`} />
          </F>
        ))}
      </div>
      <div className="space-y-4">
        <F label="Orari di apertura (una riga per giorno)">
          <textarea className={`${inputCls} h-44 py-2`} value={f.hours || ""} onChange={(e) => setF({ ...f, hours: e.target.value })} placeholder={"Lunedì: chiuso\nMartedì: 19:00 – 00:00"} data-testid="settings-hours" />
        </F>
        <F label="Foto di copertina (locale o carne alla brace)">
          <ImageUpload value={f.hero_image} onChange={(p) => setF({ ...f, hero_image: p })} testid="settings-hero" aspect="aspect-[3/4] max-h-80" />
        </F>
        <button type="submit" disabled={busy} data-testid="settings-save" className="flex items-center gap-2 rounded-full bg-[#DFBE82] px-6 py-3 text-sm font-bold text-[#08090A] disabled:opacity-50">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} Salva impostazioni
        </button>
      </div>
    </form>
  );
};
