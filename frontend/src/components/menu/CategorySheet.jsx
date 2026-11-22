import { Drawer, DrawerContent, DrawerTitle, DrawerDescription } from "@/components/ui/drawer";
import { ChevronRight } from "lucide-react";
import { slug } from "@/lib/api";

export const CategorySheet = ({ open, onOpenChange, categories, counts, onSelect }) => (
  <Drawer open={open} onOpenChange={onOpenChange}>
    <DrawerContent className="mx-auto max-h-[85vh] max-w-2xl border-[#DFBE82]/25 bg-[#0E1012]" data-testid="categories-sheet">
      <div className="overflow-y-auto px-5 pb-nav pt-4">
        <DrawerTitle className="font-cinzel text-xl tracking-[0.15em] text-[#DFBE82]">CATEGORIE</DrawerTitle>
        <DrawerDescription className="mt-1 text-sm text-[#A2A7AD]">Scegli una sezione del menù</DrawerDescription>
        <div className="mt-5 grid grid-cols-2 gap-3">
          {categories.map((c, i) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelect(c.id)}
              data-testid={`categories-sheet-item-${slug(c.name)}`}
              className="group flex min-h-[88px] flex-col justify-between rounded-2xl border border-[#DFBE82]/20 bg-[#121417] p-4 text-left transition-[border-color,transform] duration-200 hover:border-[#DFBE82]/60 active:scale-95"
            >
              <span className="font-cinzel text-[10px] tracking-[0.25em] text-[#DFBE82]/60">{String(i + 1).padStart(2, "0")}</span>
              <span className="flex items-end justify-between gap-2">
                <span className="font-display text-[15px] leading-tight text-[#F6F4EE]">{c.name}</span>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#DFBE82]/60 transition-transform group-hover:translate-x-0.5" />
              </span>
              <span className="text-[10px] uppercase tracking-[0.15em] text-[#A2A7AD]">{counts[c.id] || 0} voci</span>
            </button>
          ))}
        </div>
      </div>
    </DrawerContent>
  </Drawer>
);
