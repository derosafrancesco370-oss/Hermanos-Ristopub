import { useState } from "react";
import { toast } from "sonner";
import { ImagePlus, Trash2, Loader2 } from "lucide-react";
import { adminApi, errMsg } from "@/lib/api";
import { PhotoFrame } from "@/components/menu/Ornaments";

export const ImageUpload = ({ value, onChange, testid = "image-upload", aspect = "aspect-[4/3]" }) => {
  const [busy, setBusy] = useState(false);

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const { data } = await adminApi.post("/admin/upload", fd);
      onChange(data.path);
      toast.success("Foto caricata e ottimizzata");
    } catch (err) {
      toast.error(errMsg(err, "Caricamento non riuscito"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      <PhotoFrame image={value} alt="Anteprima" className={`${aspect} w-full rounded-xl border border-[#DFBE82]/20`} />
      <div className="flex gap-2">
        <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#DFBE82]/40 py-2.5 text-sm text-[#DFBE82] hover:bg-[#DFBE82]/5">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
          {busy ? "Caricamento…" : value ? "Sostituisci foto" : "Carica foto"}
          <input type="file" accept="image/*" className="hidden" onChange={onFile} disabled={busy} data-testid={`${testid}-input`} />
        </label>
        {value && (
          <button type="button" onClick={() => onChange("")} data-testid={`${testid}-remove`} className="rounded-lg border border-red-900/60 px-3 text-red-300 hover:bg-red-950/40" aria-label="Rimuovi foto">
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
};
