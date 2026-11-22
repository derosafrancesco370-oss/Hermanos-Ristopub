import { Drawer, DrawerContent, DrawerTitle, DrawerDescription } from "@/components/ui/drawer";
import { PhotoFrame, GoldDivider } from "./Ornaments";
import { Price, Tags } from "./DishBits";

export const DishDetail = ({ dish, onClose }) => (
  <Drawer open={!!dish} onOpenChange={(o) => { if (!o) onClose(); }}>
    <DrawerContent className="mx-auto max-h-[92vh] max-w-2xl border-[#DFBE82]/25 bg-[#0E1012]" data-testid="dish-detail-sheet">
      {dish && (
        <div className="overflow-y-auto px-5 pb-nav pt-4">
          <div className="relative">
            <PhotoFrame image={dish.image} alt={dish.name} className="aspect-[4/3] w-full rounded-2xl border border-[#DFBE82]/15" />
            <Tags tags={dish.tags} className="absolute left-3 top-3" />
          </div>
          <div className="mt-5 flex items-start justify-between gap-4">
            <div>
              <DrawerTitle className="font-display text-2xl font-semibold leading-tight text-[#F6F4EE]" data-testid="dish-detail-name">
                {dish.name}
              </DrawerTitle>
              {dish.price_note && <p className="mt-1 text-xs uppercase tracking-[0.2em] text-[#A2A7AD]">{dish.price_note}</p>}
            </div>
            <div data-testid="dish-detail-price"><Price dish={dish} className="text-2xl" /></div>
          </div>
          <DrawerDescription className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-[#F6F4EE]/80">
            {dish.description || " "}
          </DrawerDescription>
          <GoldDivider className="my-6" />
          <DetailBlock title="Ingredienti" testid="dish-detail-ingredients">
            {dish.ingredients?.length ? (
              <div className="flex flex-wrap gap-2">
                {dish.ingredients.map((i) => (
                  <span key={i} className="rounded-full border border-[#DFBE82]/20 px-3 py-1 text-xs text-[#F6F4EE]/85">{i}</span>
                ))}
              </div>
            ) : <Muted>Chiedi al personale per i dettagli.</Muted>}
          </DetailBlock>
          <DetailBlock title="Allergeni" testid="dish-detail-allergens">
            {dish.allergens?.length ? (
              <div className="flex flex-wrap gap-2">
                {dish.allergens.map((a) => (
                  <span key={a} className="rounded-full bg-[#1E382B]/60 px-3 py-1 text-xs text-[#cfe3d6]">{a}</span>
                ))}
              </div>
            ) : <Muted>Informazioni sugli allergeni disponibili su richiesta presso il personale.</Muted>}
          </DetailBlock>
          {dish.frozen && <p className="mt-4 text-xs italic text-[#A2A7AD]">* Prodotto surgelato</p>}
        </div>
      )}
    </DrawerContent>
  </Drawer>
);

const DetailBlock = ({ title, testid, children }) => (
  <div className="mb-5" data-testid={testid}>
    <h4 className="mb-2 font-cinzel text-xs font-semibold tracking-[0.25em] text-[#DFBE82]">{title}</h4>
    {children}
  </div>
);

const Muted = ({ children }) => <p className="text-sm text-[#A2A7AD]">{children}</p>;
