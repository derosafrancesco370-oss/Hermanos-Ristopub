import { formatPrice, TAG_STYLES } from "@/lib/api";

export const Price = ({ dish, className = "" }) => {
  if (dish.variants?.length) {
    return (
      <div className={`flex flex-col items-end gap-0.5 ${className}`}>
        {dish.variants.map((v) => (
          <span key={v.label} className="whitespace-nowrap font-display text-base font-semibold text-[#DFBE82]">
            <span className="mr-1.5 font-sans text-[11px] font-medium text-[#A2A7AD]">{v.label}</span>
            {formatPrice(v.price)}
          </span>
        ))}
      </div>
    );
  }
  if (dish.price === null || dish.price === undefined) return null;
  return (
    <span className={`whitespace-nowrap font-display text-lg font-semibold text-[#DFBE82] ${className}`}>
      {formatPrice(dish.price)}
    </span>
  );
};

export const Tags = ({ tags, className = "" }) => {
  if (!tags?.length) return null;
  return (
    <div className={`flex flex-wrap gap-1.5 ${className}`}>
      {tags.map((t) => (
        <span key={t} className={`rounded-full border px-2 py-0.5 text-[9px] font-bold tracking-[0.14em] ${TAG_STYLES[t] || "border-[#DFBE82]/40 text-[#DFBE82]"}`}>
          {t}
        </span>
      ))}
    </div>
  );
};

export const MetaLine = ({ dish }) => (
  <>
    {dish.allergens?.length > 0 && (
      <p className="text-[11px] text-[#A2A7AD]">
        <span className="text-[#DFBE82]/70">Allergeni:</span> {dish.allergens.join(", ")}
      </p>
    )}
    {dish.frozen && <p className="text-[11px] italic text-[#A2A7AD]">* Prodotto surgelato</p>}
  </>
);
