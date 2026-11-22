import { Search, X } from "lucide-react";
import { PhotoFrame } from "./Ornaments";
import { Price } from "./DishBits";
import { normalize, slug } from "@/lib/api";

export const searchDishes = (dishes, q) => {
  const n = normalize(q.trim());
  if (!n) return [];
  return dishes.filter((d) =>
    [d.name, d.description, d.section, ...(d.ingredients || [])].some((f) => normalize(f).includes(n))
  );
};

export const SearchInput = ({ value, onChange }) => (
  <label className="relative flex flex-1 items-center">
    <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#DFBE82]/70" />
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Cerca piatto, ingrediente…"
      data-testid="search-input"
      className="h-11 w-full rounded-full border border-[#DFBE82]/25 bg-[#121417] pl-10 pr-10 text-[16px] text-[#F6F4EE] placeholder:text-[#A2A7AD]/70 focus:border-[#DFBE82]/70 focus:outline-none sm:text-sm"
    />
    {value && (
      <button type="button" onClick={() => onChange("")} data-testid="search-clear" className="absolute right-3 p-1 text-[#A2A7AD] hover:text-[#F6F4EE]" aria-label="Cancella ricerca">
        <X className="h-4 w-4" />
      </button>
    )}
  </label>
);

export const SearchResults = ({ results, query, categories, onOpen }) => {
  const catName = (id) => categories.find((c) => c.id === id)?.name || "";
  return (
    <div className="pt-6" data-testid="search-results">
      <p className="mb-4 text-xs uppercase tracking-[0.2em] text-[#A2A7AD]">
        {results.length} risultat{results.length === 1 ? "o" : "i"} per “{query}”
      </p>
      {results.length === 0 ? (
        <p className="rounded-2xl border border-[#DFBE82]/15 p-6 text-center text-sm text-[#F6F4EE]/70" data-testid="search-empty">
          Nessun piatto trovato. Prova con un altro ingrediente.
        </p>
      ) : (
        <div className="space-y-3">
          {results.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => onOpen(d)}
              data-testid={`search-result-${slug(d.name)}`}
              className="flex w-full items-center gap-4 rounded-2xl border border-[#DFBE82]/15 bg-[#121417] p-3 text-left transition-[border-color,transform] hover:border-[#DFBE82]/40 active:scale-[0.99]"
            >
              <PhotoFrame image={d.image} alt={d.name} small className="h-16 w-16 shrink-0 rounded-xl" />
              <div className="min-w-0 flex-1">
                <p className="font-display text-base text-[#F6F4EE]">{d.name}</p>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#A2A7AD]">
                  {catName(d.category_id)}{d.section ? ` · ${d.section}` : ""}
                </p>
              </div>
              <Price dish={d} className="text-base" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
