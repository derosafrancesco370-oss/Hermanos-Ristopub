import { Flame, Beer, Music } from "lucide-react";
import { LogoMedallion, GreenLines, GreenFlourish } from "./Ornaments";
import { imgUrl } from "@/lib/api";

const BADGES = [
  { label: "CARNE ALLA BRACE", Icon: Flame },
  { label: "BURGER & CRAFT BEER", Icon: Beer },
  { label: "CANTI AMMESSI", Icon: Music },
];

export const Splash = ({ heroImage, onEnter }) => (
  <section data-testid="splash-screen" className="relative flex min-h-[100svh] flex-col overflow-hidden">
    <img
      src={imgUrl(heroImage) || "/assets/hero.webp"}
      alt="Il locale Hermanos Ristopub & Grill"
      className="absolute inset-0 h-full w-full object-cover"
      fetchpriority="high"
    />
    <div className="absolute inset-0 bg-gradient-to-b from-[#08090A]/80 via-[#08090A]/45 to-[#08090A]" />
    <GreenFlourish className="absolute left-0 top-[18%] h-44 w-full opacity-80" />
    <GreenFlourish flip className="absolute bottom-[26%] left-0 h-40 w-full opacity-60" />
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(8,9,10,0.75)_100%)]" />
    <div className="relative z-10 mx-auto flex w-full max-w-xl flex-1 flex-col items-center px-6 pb-nav pt-[calc(2rem+env(safe-area-inset-top))] text-center">
      <LogoMedallion className="hm-rise mt-4" size="h-40 w-40 sm:h-48 sm:w-48" />
      <p className="hm-rise mt-6 font-cinzel text-xs tracking-[0.4em] text-[#DFBE82]/80" style={{ animationDelay: "120ms" }}>
        GIUGLIANO IN CAMPANIA
      </p>
      <h1 className="hm-rise mt-4" style={{ animationDelay: "200ms" }} data-testid="splash-title">
        <span className="sr-only">Hermanos Ristopub &amp; Grill</span>
        <img src="/assets/logo-text.webp" alt="" aria-hidden="true" className="mx-auto w-[78vw] max-w-[340px] object-contain drop-shadow-[0_4px_18px_rgba(0,0,0,0.8)]" />
      </h1>
      <GreenLines className="hm-rise mt-5 h-8 w-64" />
      <GreenLines className="-mt-3 h-6 w-48 opacity-80" />
      <p className="hm-rise mt-4 font-display text-xl italic text-[#F6F4EE]/90 sm:text-2xl" style={{ animationDelay: "320ms" }}>
        Grill, Sapore &amp; Convivialità a Giugliano
      </p>
      <div className="mt-auto w-full pt-10">
        <div className="grid grid-cols-3 gap-2.5">
          {BADGES.map(({ label, Icon }, i) => (
            <div
              key={label}
              data-testid={`splash-badge-${i}`}
              className="hm-rise flex flex-col items-center gap-2 rounded-2xl border border-[#DFBE82]/25 bg-[#08090A]/60 px-2 py-4 backdrop-blur-md"
              style={{ animationDelay: `${420 + i * 90}ms` }}
            >
              <Icon className="h-5 w-5 text-[#DFBE82]" strokeWidth={1.5} />
              <span className="text-[9.5px] font-bold leading-tight tracking-[0.14em] text-[#F6F4EE]">{label}</span>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={onEnter}
          data-testid="splash-cta-scopri-menu"
          className="hm-rise mt-6 w-full rounded-full bg-gradient-to-r from-[#A67838] via-[#DFBE82] to-[#C2955B] py-4 font-cinzel text-base font-bold tracking-[0.25em] text-[#08090A] shadow-[0_10px_40px_rgba(223,190,130,0.3)] transition-transform duration-200 hover:scale-[1.02] active:scale-95"
          style={{ animationDelay: "700ms" }}
        >
          SCOPRI IL MENÙ
        </button>
      </div>
    </div>
  </section>
);
