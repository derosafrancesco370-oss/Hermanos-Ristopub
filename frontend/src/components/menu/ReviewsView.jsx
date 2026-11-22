import { Star, ExternalLink } from "lucide-react";
import { GoldDivider, GreenLines, GreenFlourish } from "./Ornaments";

const FALLBACK = "https://www.google.com/search?q=Hermanos+Ristopub+%26+Grill+Giugliano+recensioni";

const Stars = ({ n = 5, size = "h-4 w-4" }) => (
  <div className="flex gap-1">
    {Array.from({ length: 5 }, (_, i) => (
      <Star key={i} className={`${size} ${i < n ? "fill-[#DFBE82] text-[#DFBE82]" : "text-[#DFBE82]/30"}`} />
    ))}
  </div>
);

export const ReviewsView = ({ reviews, googleUrl }) => (
  <div className="mx-auto max-w-2xl px-5 pb-nav pt-[calc(2.5rem+env(safe-area-inset-top))]" data-testid="reviews-view">
    <div className="relative text-center">
      <GreenFlourish className="absolute -top-6 left-0 h-40 w-full opacity-60" />
      <div className="relative flex justify-center"><Stars size="h-6 w-6" /></div>
      <h1 className="mt-5 font-cinzel text-3xl font-semibold tracking-[0.08em] text-[#F6F4EE] sm:text-4xl">LE VOSTRE RECENSIONI</h1>
      <GreenLines className="mx-auto mt-3 h-6 w-56" />
      <p className="mx-auto mt-3 max-w-sm text-sm text-[#F6F4EE]/70">
        La vostra opinione è il nostro ingrediente segreto. Raccontateci la vostra serata da Hermanos.
      </p>
    </div>
    <a
      href={googleUrl || FALLBACK}
      target="_blank"
      rel="noopener noreferrer"
      data-testid="leave-review-button"
      className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#A67838] via-[#DFBE82] to-[#C2955B] py-4 font-cinzel text-sm font-bold tracking-[0.22em] text-[#08090A] transition-transform active:scale-95"
    >
      LASCIA UNA RECENSIONE <ExternalLink className="h-4 w-4" />
    </a>
    <p className="mt-2 text-center text-[11px] text-[#A2A7AD]">Verrai indirizzato alle recensioni Google</p>
    <GoldDivider className="my-8" />
    {reviews.length === 0 ? (
      <p className="rounded-2xl border border-[#DFBE82]/15 bg-[#121417] p-6 text-center text-sm text-[#F6F4EE]/70" data-testid="reviews-empty">
        Qui troverai presto le recensioni dei nostri ospiti.
      </p>
    ) : (
      <div className="space-y-4">
        {reviews.map((r) => (
          <article key={r.id} className="rounded-2xl border border-[#DFBE82]/15 bg-[#121417] p-5" data-testid={`review-${r.id}`}>
            <Stars n={r.rating} />
            <p className="mt-3 font-display text-[15px] italic leading-relaxed text-[#F6F4EE]/90">“{r.text}”</p>
            <p className="mt-3 text-xs uppercase tracking-[0.18em] text-[#DFBE82]">
              {r.author}{r.date ? <span className="text-[#A2A7AD]"> · {r.date}</span> : null}
            </p>
          </article>
        ))}
      </div>
    )}
  </div>
);
