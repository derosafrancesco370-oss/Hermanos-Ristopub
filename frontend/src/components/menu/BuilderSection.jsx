import { useMemo, useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { formatPrice, slug } from "@/lib/api";

const Option = ({ on, onClick, label, note, price, testid, frozen }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={on}
    data-testid={testid}
    className={`flex w-full items-center gap-3 py-3 text-left transition-colors active:bg-[#DFBE82]/[0.06] ${on ? "bg-[#DFBE82]/[0.04]" : ""}`}
  >
    <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-[background-color,border-color] ${on ? "border-[#DFBE82] bg-[#DFBE82] text-[#08090A]" : "border-[#DFBE82]/35"}`}>
      {on && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
    </span>
    <span className={`flex-1 font-display text-[15px] ${on ? "text-[#DFBE82]" : "text-[#F6F4EE]"}`}>
      {label}{frozen && <span className="text-[#DFBE82]">*</span>}
      {note && <span className="ml-2 font-sans text-[11px] text-[#A2A7AD]">{note}</span>}
    </span>
    <span className="whitespace-nowrap font-display text-base font-semibold text-[#DFBE82]">{price}</span>
  </button>
);

const Summary = ({ lines, total, onReset, testid }) => (
  <div className="sticky bottom-[calc(var(--nav-h)+env(safe-area-inset-bottom)+12px)] z-20 mt-2 rounded-2xl border border-[#DFBE82]/50 bg-[#0E1012]/95 p-4 shadow-[0_10px_40px_rgba(0,0,0,0.7)] backdrop-blur-xl" data-testid={testid}>
    <div className="flex items-center justify-between">
      <h4 className="font-cinzel text-xs font-semibold tracking-[0.25em] text-[#DFBE82]">LA TUA COMPOSIZIONE</h4>
      {lines.length > 0 && (
        <button type="button" onClick={onReset} data-testid={`${testid}-reset`} className="flex items-center gap-1 text-[11px] uppercase tracking-[0.15em] text-[#A2A7AD] hover:text-[#F6F4EE]">
          <RotateCcw className="h-3 w-3" /> Svuota
        </button>
      )}
    </div>
    {lines.length === 0 ? (
      <p className="mt-2 text-sm text-[#A2A7AD]">Tocca gli ingredienti per comporre: qui vedrai la lista e il totale.</p>
    ) : (
      <>
        <ul className="mt-3 max-h-24 space-y-1 overflow-y-auto pr-1 text-sm">
          {lines.map((l) => (
            <li key={l.key} className="flex justify-between gap-3 text-[#F6F4EE]/85">
              <span>{l.label}</span><span className="whitespace-nowrap text-[#F6F4EE]/60">{formatPrice(l.price)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex items-baseline justify-between border-t border-[#DFBE82]/20 pt-3">
          <span className="text-xs uppercase tracking-[0.2em] text-[#A2A7AD]">Totale</span>
          <span className="font-display text-2xl font-semibold text-[#DFBE82]" data-testid={`${testid}-total`}>{formatPrice(total)}</span>
        </div>
        <p className="mt-1 text-[11px] text-[#A2A7AD]">Mostra questa lista al personale per ordinare.</p>
      </>
    )}
  </div>
);

export const BuilderSection = ({ category, groups }) => {
  const [base, setBase] = useState(null);
  const [picked, setPicked] = useState([]);
  const all = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const baseOpt = category.base_options?.find((b) => b.label === base);
  const lines = [
    ...(baseOpt ? [{ key: "base", label: baseOpt.label, price: baseOpt.price }] : []),
    ...all.filter((d) => picked.includes(d.id)).map((d) => ({ key: d.id, label: d.section ? `${d.name} · ${d.section}` : d.name, price: d.price || 0 })),
  ];
  const total = lines.reduce((s, l) => s + Number(l.price || 0), 0);
  const tid = `builder-${slug(category.name)}`;

  return (
    <div data-testid={tid}>
      {category.base_options?.length > 0 && (
        <div className="mb-8">
          <h3 className="mb-3 font-cinzel text-xs font-semibold tracking-[0.28em] text-[#DFBE82]">SCEGLI LA BASE (UNA)</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {category.base_options.map((b) => {
              const on = base === b.label;
              return (
                <button key={b.label} type="button" onClick={() => setBase(on ? null : b.label)} aria-pressed={on} data-testid={`${tid}-base-${slug(b.label)}`}
                  className={`rounded-2xl border p-4 text-left transition-[border-color,background-color,transform] active:scale-95 ${on ? "border-[#DFBE82] bg-[#DFBE82]/10" : "border-[#DFBE82]/20 bg-[#0F1113]"}`}>
                  <span className={`block font-display text-lg ${on ? "text-[#DFBE82]" : "text-[#F6F4EE]"}`}>{b.label}</span>
                  <span className="text-sm text-[#DFBE82]">+{formatPrice(b.price)}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
      {groups.map((g, gi) => (
        <div key={`${g.section}-${gi}`} className="mb-8">
          {g.section && (
            <h3 className="mb-3 flex items-center gap-3 font-cinzel text-xs font-semibold tracking-[0.28em] text-[#DFBE82]">
              {g.section}<span className="h-px flex-1 bg-[#DFBE82]/15" />
            </h3>
          )}
          <div className="divide-y divide-[#DFBE82]/10 rounded-2xl border border-[#DFBE82]/12 bg-[#0F1113] px-4">
            {g.items.map((d) => (
              <Option key={d.id} on={picked.includes(d.id)} onClick={() => toggle(d.id)} label={d.name} note={d.price_note}
                price={formatPrice(d.price)} frozen={d.frozen} testid={`${tid}-item-${slug(d.section)}-${slug(d.name)}`} />
            ))}
          </div>
        </div>
      ))}
      <Summary lines={lines} total={total} onReset={() => { setPicked([]); setBase(null); }} testid={`${tid}-summary`} />
    </div>
  );
};
