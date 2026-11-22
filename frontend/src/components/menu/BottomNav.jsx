import { Menu, LayoutGrid, CalendarCheck, Star, Info } from "lucide-react";

const Item = ({ id, label, Icon, active, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    data-testid={`nav-item-${id}`}
    aria-current={active ? "page" : undefined}
    className={`relative flex flex-col items-center justify-center gap-1 py-2 transition-[color,transform] duration-200 active:scale-90 ${active ? "text-[#DFBE82]" : "text-[#F6F4EE]/60 hover:text-[#F6F4EE]"}`}
  >
    <Icon className="h-[22px] w-[22px]" strokeWidth={active ? 2 : 1.6} />
    <span className="text-[9px] font-semibold tracking-[0.16em]">{label}</span>
    <span className={`absolute top-0 h-[2px] w-6 rounded-full bg-[#DFBE82] transition-opacity ${active ? "opacity-100" : "opacity-0"}`} />
  </button>
);

export const BottomNav = ({ active, onMenu, onCategories, onBook, onReviews, onInfo }) => (
  <nav
    data-testid="bottom-nav"
    className="fixed inset-x-0 bottom-0 z-[60] border-t border-[#DFBE82]/20 bg-[#0B0C0E]/95 shadow-[0_-10px_30px_rgba(0,0,0,0.8)] backdrop-blur-xl md:bottom-4 md:mx-auto md:max-w-xl md:rounded-full md:border"
    style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)", pointerEvents: "auto" }}
  >
    <div className="mx-auto grid h-[var(--nav-h)] max-w-xl grid-cols-5 items-center px-2">
      <Item id="menu" label="MENÙ" Icon={Menu} active={active === "menu"} onClick={onMenu} />
      <Item id="categorie" label="CATEGORIE" Icon={LayoutGrid} active={active === "categories"} onClick={onCategories} />
      <div className="flex justify-center">
        <button
          type="button"
          onClick={onBook}
          data-testid="nav-item-prenota"
          className={`-mt-9 flex h-[74px] w-[74px] flex-col items-center justify-center gap-0.5 rounded-full border-4 border-[#08090A] bg-gradient-to-tr from-[#A67838] via-[#DFBE82] to-[#F1D8A7] text-[#08090A] shadow-[0_6px_24px_rgba(223,190,130,0.45)] transition-transform duration-200 hover:scale-105 active:scale-90 ${active === "booking" ? "ring-2 ring-[#DFBE82]/60 ring-offset-2 ring-offset-[#08090A]" : ""}`}
        >
          <CalendarCheck className="h-6 w-6" strokeWidth={2} />
          <span className="text-[9px] font-extrabold tracking-[0.14em]">PRENOTA</span>
        </button>
      </div>
      <Item id="recensioni" label="RECENSIONI" Icon={Star} active={active === "reviews"} onClick={onReviews} />
      <Item id="info" label="INFO" Icon={Info} active={active === "info"} onClick={onInfo} />
    </div>
  </nav>
);
