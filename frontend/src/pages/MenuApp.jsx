import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "@/lib/api";
import { Logo } from "@/components/menu/Ornaments";
import { Splash } from "@/components/menu/Splash";
import { BottomNav } from "@/components/menu/BottomNav";
import { CategoryBar } from "@/components/menu/CategoryBar";
import { CategorySection } from "@/components/menu/CategorySection";
import { SearchInput, SearchResults, searchDishes } from "@/components/menu/Search";
import { CategorySheet } from "@/components/menu/CategorySheet";
import { BookingSheet } from "@/components/menu/BookingSheet";
import { DishDetail } from "@/components/menu/DishDetail";
import { ReviewsView } from "@/components/menu/ReviewsView";
import { InfoView } from "@/components/menu/InfoView";

const useMenuData = () => {
  const [state, setState] = useState({ categories: [], dishes: [], settings: null, reviews: [], loading: true, error: false });
  useEffect(() => {
    Promise.all([api.get("/menu"), api.get("/settings"), api.get("/reviews")])
      .then(([m, s, r]) => setState({ ...m.data, settings: s.data, reviews: r.data, loading: false, error: false }))
      .catch(() => setState((p) => ({ ...p, loading: false, error: true })));
  }, []);
  return state;
};

const useScrollSpy = (ids, enabled, lockRef, setActive) => {
  useEffect(() => {
    if (!enabled || !ids.length) return undefined;
    const obs = new IntersectionObserver(
      (entries) => {
        if (lockRef.current) return;
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.dataset.catSection);
      },
      { rootMargin: "-140px 0px -55% 0px" }
    );
    ids.forEach((id) => {
      const el = document.getElementById(`cat-${id}`);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [ids, enabled, lockRef, setActive]);
};

export default function MenuApp() {
  const { categories, dishes, settings, reviews, loading, error } = useMenuData();
  const [view, setView] = useState("home");
  const [sheet, setSheet] = useState(null);
  const [dish, setDish] = useState(null);
  const [query, setQuery] = useState("");
  const [activeCat, setActiveCat] = useState(null);
  const [pendingCat, setPendingCat] = useState(null);
  const lockRef = useRef(false);

  const byCat = useMemo(() => {
    const m = {};
    dishes.forEach((d) => { (m[d.category_id] = m[d.category_id] || []).push(d); });
    return m;
  }, [dishes]);
  const visibleCats = useMemo(() => categories.filter((c) => byCat[c.id]?.length), [categories, byCat]);
  const counts = useMemo(() => Object.fromEntries(visibleCats.map((c) => [c.id, byCat[c.id].length])), [visibleCats, byCat]);
  const catIds = useMemo(() => visibleCats.map((c) => c.id), [visibleCats]);
  const results = useMemo(() => searchDishes(dishes, query), [dishes, query]);
  const searching = query.trim().length > 0;

  useScrollSpy(catIds, view === "menu" && !searching, lockRef, setActiveCat);

  useEffect(() => {
    if (!activeCat && catIds.length) setActiveCat(catIds[0]);
  }, [catIds, activeCat]);

  const scrollToCat = (id) => {
    const el = document.getElementById(`cat-${id}`);
    if (!el) return;
    lockRef.current = true;
    setActiveCat(id);
    const header = document.querySelector("[data-testid=menu-header]");
    const top = el.getBoundingClientRect().top + window.scrollY - (header?.offsetHeight || 120) + 8;
    window.scrollTo({ top, behavior: "smooth" });
    setTimeout(() => { lockRef.current = false; }, 900);
  };

  useEffect(() => {
    if (pendingCat && view === "menu" && !searching) {
      const t = setTimeout(() => { scrollToCat(pendingCat); setPendingCat(null); }, 80);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [pendingCat, view, searching]);

  const openSheet = (s) => {
    setDish(null);
    setSheet(s);
  };

  const go = (v) => {
    setSheet(null);
    setDish(null);
    setView(v);
    window.scrollTo({ top: 0 });
  };

  const selectCategory = (id) => {
    setSheet(null);
    setQuery("");
    if (view !== "menu") setView("menu");
    setPendingCat(id);
  };

  const navActive = sheet || (view === "home" ? "menu" : view);

  return (
    <div className="hm-grain min-h-screen bg-[#08090A] text-[#F6F4EE]" data-testid="menu-app">
      {view === "home" && <Splash heroImage={settings?.hero_image} onEnter={() => go("menu")} />}
      {view === "menu" && (
        <div className="pb-nav">
          <header data-testid="menu-header" className="sticky top-0 z-40 border-b border-[#DFBE82]/10 bg-[#08090A]/92 backdrop-blur-xl" style={{ paddingTop: "env(safe-area-inset-top)" }}>
            <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 pt-3">
              <button type="button" onClick={() => go("home")} data-testid="header-logo-button" aria-label="Torna alla copertina" className="shrink-0">
                <Logo className="h-11 w-11 rounded-lg" />
              </button>
              <SearchInput value={query} onChange={setQuery} />
            </div>
            <div className="relative mx-auto max-w-6xl after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:w-10 after:bg-gradient-to-l after:from-[#08090A] after:to-transparent">
              {!searching && <CategoryBar categories={visibleCats} active={activeCat} onSelect={scrollToCat} />}
              {searching && <div className="h-3" />}
            </div>
          </header>
          <main className="relative z-[2] mx-auto max-w-6xl px-4" data-testid="menu-main">
            {loading && <p className="py-20 text-center text-sm text-[#A2A7AD]" data-testid="menu-loading">Caricamento del menù…</p>}
            {error && <p className="py-20 text-center text-sm text-[#F28B82]" data-testid="menu-error">Impossibile caricare il menù. Riprova tra poco.</p>}
            {searching ? (
              <SearchResults results={results} query={query.trim()} categories={categories} onOpen={setDish} />
            ) : (
              visibleCats.map((c) => <CategorySection key={c.id} category={c} dishes={byCat[c.id]} onOpen={setDish} />)
            )}
            {!loading && !searching && (
              <p className="mt-10 text-center text-[11px] leading-relaxed text-[#A2A7AD]">
                Per informazioni su allergeni e intolleranze rivolgiti al personale.
              </p>
            )}
          </main>
        </div>
      )}
      {view === "reviews" && <ReviewsView reviews={reviews} googleUrl={settings?.google_review_url} />}
      {view === "info" && settings && <InfoView s={settings} />}

      <BottomNav
        active={navActive}
        onMenu={() => { setQuery(""); go("menu"); }}
        onCategories={() => openSheet("categories")}
        onBook={() => openSheet("booking")}
        onReviews={() => go("reviews")}
        onInfo={() => go("info")}
      />
      <CategorySheet open={sheet === "categories"} onOpenChange={(o) => setSheet(o ? "categories" : null)} categories={visibleCats} counts={counts} onSelect={selectCategory} />
      <BookingSheet open={sheet === "booking"} onOpenChange={(o) => setSheet(o ? "booking" : null)} whatsapp={settings?.whatsapp || "393518160611"} />
      <DishDetail dish={dish} onClose={() => setDish(null)} />
    </div>
  );
}
