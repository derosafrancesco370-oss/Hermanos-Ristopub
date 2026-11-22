import { useEffect, useRef, useState } from "react";
import { Drawer, DrawerContent, DrawerTitle, DrawerDescription } from "@/components/ui/drawer";
import { MessageCircle, Info as InfoIcon, CheckCircle2 } from "lucide-react";

const EMPTY = { name: "", phone: "", date: "", time: "", people: "2", notes: "" };
const PEOPLE = [...Array.from({ length: 20 }, (_, i) => String(i + 1)), "Più di 20"];

const todayISO = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

const formatDate = (iso) => {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};

export const buildBookingMessage = (f) =>
  [
    "*RICHIESTA DI PRENOTAZIONE*",
    "Hermanos Ristopub & Grill",
    "",
    `• Nome: ${f.name.trim()}`,
    `• Telefono: ${f.phone.trim()}`,
    `• Data: ${formatDate(f.date)}`,
    `• Orario: ${f.time}`,
    `• Persone: ${f.people}`,
    `• Note: ${f.notes.trim() || "Nessuna"}`,
    "",
    "Resto in attesa di vostra conferma. Grazie!",
  ].join("\n");

const Field = ({ label, children }) => (
  <label className="block">
    <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#DFBE82]/85">{label}</span>
    {children}
  </label>
);

const inputCls =
  "h-12 w-full rounded-xl border border-[#DFBE82]/20 bg-[#121417] px-4 text-[16px] text-[#F6F4EE] placeholder:text-[#A2A7AD]/60 focus:border-[#DFBE82]/70 focus:outline-none";

export const BookingSheet = ({ open, onOpenChange, whatsapp }) => {
  const [f, setF] = useState(EMPTY);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const errRef = useRef(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    if (error) errRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [error]);

  const submit = (e) => {
    e.preventDefault();
    if (!f.name.trim() || !f.phone.trim() || !f.date || !f.time || !f.people) {
      setError("Compila tutti i campi obbligatori.");
      return;
    }
    if (!/^[+\d][\d\s./-]{5,}$/.test(f.phone.trim())) {
      setError("Inserisci un numero di telefono valido.");
      return;
    }
    setError("");
    const url = `https://wa.me/${whatsapp}?text=${encodeURIComponent(buildBookingMessage(f))}`;
    window.open(url, "_blank", "noopener");
    setSent(true);
  };

  const close = (o) => {
    onOpenChange(o);
    if (!o) setSent(false);
  };

  return (
    <Drawer open={open} onOpenChange={close} repositionInputs={false}>
      <DrawerContent className="mx-auto max-h-[94vh] max-w-2xl border-[#DFBE82]/25 bg-[#0E1012]" data-testid="booking-sheet">
        <div className="overflow-y-auto px-5 pb-nav pt-4">
          <DrawerTitle className="font-cinzel text-xl tracking-[0.15em] text-[#DFBE82]">PRENOTA UN TAVOLO</DrawerTitle>
          <DrawerDescription className="mt-1 text-sm text-[#A2A7AD]">La richiesta verrà inviata al locale tramite WhatsApp.</DrawerDescription>
          {sent ? (
            <div className="mt-8 text-center" data-testid="booking-sent">
              <CheckCircle2 className="mx-auto h-12 w-12 text-[#DFBE82]" strokeWidth={1.3} />
              <p className="mt-4 font-display text-xl text-[#F6F4EE]">Richiesta pronta su WhatsApp</p>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#F6F4EE]/70">
                Invia il messaggio nella chat che si è aperta. La prenotazione <strong className="text-[#DFBE82]">non è ancora confermata</strong>: il locale ti risponderà su WhatsApp per confermarla.
              </p>
              <div className="mt-6 flex flex-col gap-3">
                <a
                  href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(buildBookingMessage(f))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="booking-reopen-whatsapp"
                  className="rounded-full border border-[#DFBE82]/40 py-3 text-sm font-semibold tracking-[0.12em] text-[#DFBE82]"
                >
                  RIAPRI WHATSAPP
                </a>
                <button type="button" onClick={() => { setF(EMPTY); setSent(false); }} data-testid="booking-new" className="py-2 text-xs uppercase tracking-[0.2em] text-[#A2A7AD]">
                  Nuova richiesta
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-5 space-y-4" noValidate data-testid="booking-form">
              <Field label="Nome e cognome *">
                <input className={inputCls} value={f.name} onChange={set("name")} autoComplete="name" placeholder="Mario Rossi" data-testid="booking-name-input" />
              </Field>
              <Field label="Telefono *">
                <input className={inputCls} type="tel" inputMode="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" placeholder="+39 333 1234567" data-testid="booking-phone-input" />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Data *">
                  <input className={inputCls} type="date" min={todayISO()} value={f.date} onChange={set("date")} data-testid="booking-date-input" />
                </Field>
                <Field label="Orario *">
                  <input className={inputCls} type="time" value={f.time} onChange={set("time")} data-testid="booking-time-input" />
                </Field>
              </div>
              <Field label="Numero di persone *">
                <select className={inputCls} value={f.people} onChange={set("people")} data-testid="booking-people-select">
                  {PEOPLE.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </Field>
              <Field label="Note aggiuntive">
                <textarea className={`${inputCls} h-24 py-3`} value={f.notes} onChange={set("notes")} placeholder="Intolleranze, compleanni, seggiolone…" data-testid="booking-notes-input" />
              </Field>
              <div className="flex gap-3 rounded-xl border border-[#264D3A]/70 bg-[#1E382B]/30 p-3.5 text-xs leading-relaxed text-[#F6F4EE]/80" data-testid="booking-info-note">
                <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#79D2A6]" />
                La richiesta sarà confermata dal locale tramite WhatsApp. Fino alla conferma il tavolo non è riservato.
              </div>
              {error && <p ref={errRef} className="text-sm text-[#F28B82]" data-testid="booking-error">{error}</p>}
              <button
                type="submit"
                data-testid="booking-submit-button"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#A67838] via-[#DFBE82] to-[#C2955B] py-4 font-cinzel text-sm font-bold tracking-[0.22em] text-[#08090A] transition-transform active:scale-95"
              >
                <MessageCircle className="h-4 w-4" /> INVIA RICHIESTA
              </button>
            </form>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
};
