import { DishCard, DishRow } from "./DishCard";
import { GreenLines, GreenFlourish } from "./Ornaments";
import { BuilderSection } from "./BuilderSection";

const groupBySection = (dishes) => {
  const groups = [];
  dishes.forEach((d) => {
    const last = groups[groups.length - 1];
    if (last && last.section === d.section) last.items.push(d);
    else groups.push({ section: d.section, items: [d] });
  });
  return groups;
};

export const CategorySection = ({ category, dishes, onOpen }) => (
  <section id={`cat-${category.id}`} data-cat-section={category.id} className="section-anchor pt-10" data-testid={`category-section-${category.id}`}>
    <div className="relative mb-6">
      <GreenFlourish className="absolute -top-6 right-0 h-20 w-1/2 opacity-50" />
      <h2 className="font-cinzel text-2xl font-semibold tracking-[0.08em] text-[#F6F4EE] sm:text-3xl">{category.name}</h2>
      <GreenLines className="mt-2 h-5 w-48" />
      {category.note && <p className="mt-2 text-sm italic text-[#DFBE82]/85">{category.note}</p>}
    </div>
    {category.builder && <BuilderSection category={category} groups={groupBySection(dishes)} />}
    {!category.builder && groupBySection(dishes).map((g, gi) => (
      <div key={`${g.section}-${gi}`} className="mb-8">
        {g.section && (
          <h3 className="mb-3 flex items-center gap-3 font-cinzel text-xs font-semibold tracking-[0.28em] text-[#DFBE82]">
            {g.section}
            <span className="h-px flex-1 bg-[#DFBE82]/15" />
          </h3>
        )}
        {category.layout === "list" ? (
          <div className="divide-y divide-[#DFBE82]/10 rounded-2xl border border-[#DFBE82]/12 bg-[#0F1113] px-4">
            {g.items.map((d) => <DishRow key={d.id} dish={d} onOpen={onOpen} />)}
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {g.items.map((d) => <DishCard key={d.id} dish={d} onOpen={onOpen} />)}
          </div>
        )}
      </div>
    ))}
    {dishes.some((d) => d.frozen) && <p className="mb-4 mt-2 text-xs italic text-[#A2A7AD]">* Prodotto surgelato</p>}
  </section>
);
