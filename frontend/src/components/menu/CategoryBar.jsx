import { useEffect, useRef } from "react";
import { slug } from "@/lib/api";

export const CategoryBar = ({ categories, active, onSelect }) => {
  const barRef = useRef(null);

  useEffect(() => {
    const bar = barRef.current;
    const el = bar?.querySelector(`[data-cat="${active}"]`);
    if (bar && el) {
      bar.scrollTo({ left: el.offsetLeft - bar.clientWidth / 2 + el.clientWidth / 2, behavior: "smooth" });
    }
  }, [active]);

  return (
    <div ref={barRef} data-testid="category-bar" className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-3">
      {categories.map((c) => {
        const on = c.id === active;
        return (
          <button
            key={c.id}
            type="button"
            data-cat={c.id}
            data-testid={`category-pill-${slug(c.name)}`}
            onClick={() => onSelect(c.id)}
            className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-[color,border-color,background-color,transform] duration-200 active:scale-95 ${
              on
                ? "border-[#DFBE82] bg-gradient-to-r from-[#1E251F] to-[#121A15] text-[#DFBE82] shadow-[0_0_14px_rgba(223,190,130,0.2)]"
                : "border-[#DFBE82]/25 bg-[#08090A] text-[#F6F4EE]/75 hover:border-[#DFBE82]/50"
            }`}
          >
            {c.name}
          </button>
        );
      })}
    </div>
  );
};
