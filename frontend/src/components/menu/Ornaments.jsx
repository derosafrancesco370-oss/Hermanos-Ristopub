import { imgUrl } from "@/lib/api";

export const GreenLines = ({ className = "" }) => (
  <svg viewBox="0 0 400 40" preserveAspectRatio="none" fill="none" className={`hm-draw ${className}`} aria-hidden="true">
    <path d="M0 22 C 70 2, 130 38, 200 20 S 330 2, 400 20" stroke="#2f6048" strokeWidth="1.1" />
    <path d="M0 28 C 80 10, 140 44, 210 26 S 330 10, 400 28" stroke="#1E382B" strokeWidth="0.8" />
  </svg>
);

export const GoldDivider = ({ className = "" }) => (
  <div className={`flex items-center gap-3 ${className}`} aria-hidden="true">
    <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#DFBE82]/50" />
    <span className="h-1.5 w-1.5 rotate-45 border border-[#DFBE82]/80" />
    <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#DFBE82]/50" />
  </div>
);

export const Logo = ({ className = "" }) => (
  <img src="/assets/logo.jpeg" alt="Hermanos Ristopub & Grill" className={`object-contain ${className}`} />
);

export const PhotoFrame = ({ image, alt, className = "", small = false }) => {
  const src = imgUrl(image);
  if (src) {
    return (
      <div className={`overflow-hidden bg-[#121417] ${className}`}>
        <img src={src} alt={alt} loading="lazy" decoding="async" className="h-full w-full object-cover" />
      </div>
    );
  }
  return (
    <div className={`hm-placeholder flex flex-col items-center justify-center gap-2 ${className}`} data-testid="photo-placeholder">
      <span className={`rounded-full border border-[#DFBE82]/20 ${small ? "h-6 w-6" : "h-12 w-12"} flex items-center justify-center`}>
        <span className={`${small ? "h-1.5 w-1.5" : "h-2.5 w-2.5"} rotate-45 border border-[#DFBE82]/40`} />
      </span>
      {!small && <span className="text-[10px] uppercase tracking-[0.25em] text-[#DFBE82]/40">Foto in arrivo</span>}
    </div>
  );
};
