import { imgUrl } from "@/lib/api";

export const GreenLines = ({ className = "" }) => (
  <svg viewBox="0 0 400 40" preserveAspectRatio="none" fill="none" className={`hm-draw ${className}`} aria-hidden="true">
    <path d="M0 22 C 70 2, 130 38, 200 20 S 330 2, 400 20" stroke="#2f6048" strokeWidth="1.1" />
    <path d="M0 28 C 80 10, 140 44, 210 26 S 330 10, 400 28" stroke="#1E382B" strokeWidth="0.8" />
  </svg>
);

export const GreenFlourish = ({ className = "", flip = false }) => (
  <svg viewBox="0 0 400 220" preserveAspectRatio="none" fill="none" aria-hidden="true"
    className={`hm-draw pointer-events-none ${flip ? "-scale-x-100" : ""} ${className}`}>
    <path d="M-10 40 C 80 -10, 160 120, 260 60 S 380 10, 420 70" stroke="#2f6048" strokeWidth="1.2" />
    <path d="M-10 70 C 90 20, 150 150, 250 90 S 370 40, 420 100" stroke="#264D3A" strokeWidth="0.9" />
    <path d="M-10 105 C 100 60, 170 180, 270 120 S 380 70, 420 135" stroke="#1E382B" strokeWidth="0.8" />
    <path d="M-10 150 C 110 100, 180 215, 290 160 S 390 110, 420 175" stroke="#2f6048" strokeWidth="0.6" opacity="0.7" />
  </svg>
);

export const LogoMedallion = ({ size = "h-40 w-40", className = "" }) => (
  <div className={`relative ${className}`}>
    <div className="absolute -inset-8 rounded-full bg-[radial-gradient(circle,rgba(223,190,130,0.45)_0%,rgba(223,190,130,0.12)_45%,transparent_70%)] blur-xl" aria-hidden="true" />
    <div className={`relative ${size} overflow-hidden rounded-full border border-[#DFBE82]/60 bg-[#0b0b0c] shadow-[0_0_50px_rgba(223,190,130,0.35),inset_0_0_25px_rgba(0,0,0,0.8)]`} data-testid="logo-medallion">
      <img src="/assets/logo-mark.webp" alt="Hermanos" className="absolute inset-0 m-auto h-[72%] w-[72%] object-contain" />
    </div>
  </div>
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
