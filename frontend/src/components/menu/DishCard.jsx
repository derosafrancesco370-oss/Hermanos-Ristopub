import { PhotoFrame } from "./Ornaments";
import { Price, Tags, MetaLine } from "./DishBits";
import { slug } from "@/lib/api";

export const DishCard = ({ dish, onOpen }) => (
  <button
    type="button"
    onClick={() => onOpen(dish)}
    data-testid={`dish-card-${slug(dish.name)}`}
    className="group flex w-full flex-col overflow-hidden rounded-2xl border border-[#DFBE82]/15 bg-[#121417] text-left transition-[transform,border-color] duration-300 hover:border-[#DFBE82]/40 active:scale-[0.985]"
  >
    <div className="relative">
      <PhotoFrame image={dish.image} alt={dish.name} className="aspect-[4/3] w-full transition-transform duration-500 group-hover:scale-[1.02]" />
      <Tags tags={dish.tags} className="absolute left-3 top-3" />
    </div>
    <div className="flex flex-1 flex-col gap-2 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-semibold leading-snug text-[#F6F4EE]">{dish.name}</h3>
          {dish.price_note && <p className="mt-0.5 text-[11px] uppercase tracking-[0.18em] text-[#A2A7AD]">{dish.price_note}</p>}
        </div>
        <Price dish={dish} />
      </div>
      {dish.description && (
        <p className="line-clamp-2 whitespace-pre-line text-sm leading-relaxed text-[#F6F4EE]/70">{dish.description}</p>
      )}
      <MetaLine dish={dish} />
    </div>
  </button>
);

export const DishRow = ({ dish, onOpen }) => (
  <button
    type="button"
    onClick={() => onOpen(dish)}
    data-testid={`dish-row-${slug(dish.section)}-${slug(dish.name)}`}
    className="flex w-full items-center gap-3 py-3 text-left transition-colors hover:bg-[#DFBE82]/[0.03] active:bg-[#DFBE82]/[0.06]"
  >
    {dish.image && <PhotoFrame image={dish.image} alt={dish.name} small className="h-12 w-12 shrink-0 rounded-lg" />}
    <div className="min-w-0 flex-1">
      <div className="flex items-baseline gap-2">
        <span className="font-display text-[15px] text-[#F6F4EE]">
          {dish.name}
          {dish.frozen && <span className="text-[#DFBE82]">*</span>}
        </span>
        {dish.price_note && <span className="text-[11px] text-[#A2A7AD]">{dish.price_note}</span>}
        <span className="mb-1 flex-1 border-b border-dotted border-[#DFBE82]/20" />
      </div>
      {dish.description && <p className="mt-0.5 line-clamp-1 text-xs text-[#F6F4EE]/55">{dish.description}</p>}
      <Tags tags={dish.tags} className="mt-1" />
    </div>
    <Price dish={dish} className="text-base" />
  </button>
);
