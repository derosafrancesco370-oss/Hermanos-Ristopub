import { FaInstagram, FaFacebookF, FaTiktok, FaWhatsapp } from "react-icons/fa";
import { MapPin, Clock, Phone, Navigation } from "lucide-react";
import { LogoMedallion, GoldDivider, GreenLines, GreenFlourish } from "./Ornaments";

const Social = ({ href, Icon, label, testid }) =>
  href ? (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-testid={testid}
      className="flex flex-col items-center gap-2 rounded-2xl border border-[#DFBE82]/20 bg-[#121417] py-4 transition-[border-color,transform] hover:border-[#DFBE82]/60 active:scale-95"
    >
      <Icon className="h-6 w-6 text-[#DFBE82]" />
      <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F6F4EE]/80">{label}</span>
    </a>
  ) : null;

const Block = ({ Icon, title, children, testid }) => (
  <div className="flex gap-4 py-5" data-testid={testid}>
    <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#DFBE82]" strokeWidth={1.5} />
    <div className="flex-1">
      <h3 className="font-cinzel text-xs font-semibold tracking-[0.25em] text-[#DFBE82]">{title}</h3>
      <div className="mt-2 text-sm leading-relaxed text-[#F6F4EE]/85">{children}</div>
    </div>
  </div>
);

export const InfoView = ({ s }) => {
  const wa = `https://wa.me/${s.whatsapp}`;
  const mapsLink = s.maps_url || (s.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}` : "");
  return (
    <div className="mx-auto max-w-2xl px-5 pb-nav pt-[calc(2.5rem+env(safe-area-inset-top))]" data-testid="info-view">
      <div className="relative flex flex-col items-center text-center">
        <GreenFlourish className="absolute left-0 top-4 h-32 w-full opacity-60" />
        <LogoMedallion size="h-28 w-28" className="mt-2" />
        <h1 className="mt-4 font-cinzel text-2xl font-semibold tracking-[0.1em] text-[#F6F4EE]">HERMANOS RISTOPUB &amp; GRILL</h1>
        <p className="mt-1 text-xs uppercase tracking-[0.3em] text-[#A2A7AD]">Giugliano in Campania (NA)</p>
        <GreenLines className="mt-3 h-6 w-56" />
      </div>
      <div className="mt-6 flex flex-col gap-3">
        <a href={wa} target="_blank" rel="noopener noreferrer" data-testid="info-contact-whatsapp" className="flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#A67838] via-[#DFBE82] to-[#C2955B] py-4 font-cinzel text-sm font-bold tracking-[0.2em] text-[#08090A] transition-transform active:scale-95">
          <FaWhatsapp className="h-5 w-5" /> CONTATTACI SU WHATSAPP
        </a>
        {s.phone && (
          <a href={`tel:${s.phone.replace(/\s/g, "")}`} data-testid="info-call-button" className="flex items-center justify-center gap-2 rounded-full border border-[#DFBE82]/40 py-3.5 text-sm font-semibold tracking-[0.18em] text-[#DFBE82] active:scale-95">
            <Phone className="h-4 w-4" /> CHIAMA {s.phone}
          </a>
        )}
      </div>
      <div className="mt-6 grid grid-cols-4 gap-2.5">
        <Social href={s.instagram} Icon={FaInstagram} label="Instagram" testid="social-instagram" />
        <Social href={s.facebook} Icon={FaFacebookF} label="Facebook" testid="social-facebook" />
        <Social href={s.tiktok} Icon={FaTiktok} label="TikTok" testid="social-tiktok" />
        <Social href={wa} Icon={FaWhatsapp} label="WhatsApp" testid="social-whatsapp" />
      </div>
      <GoldDivider className="mt-8" />
      <div className="divide-y divide-[#DFBE82]/10">
        <Block Icon={MapPin} title="INDIRIZZO" testid="info-address">
          {s.address ? <p className="whitespace-pre-line">{s.address}</p> : <p className="text-[#A2A7AD]">Giugliano in Campania (NA) — indirizzo completo in arrivo</p>}
          {mapsLink && (
            <a href={mapsLink} target="_blank" rel="noopener noreferrer" data-testid="info-directions" className="mt-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#DFBE82]">
              <Navigation className="h-3.5 w-3.5" /> Indicazioni stradali
            </a>
          )}
        </Block>
        <Block Icon={Clock} title="ORARI DI APERTURA" testid="info-hours">
          {s.hours ? <p className="whitespace-pre-line">{s.hours}</p> : <p className="text-[#A2A7AD]">Orari in arrivo</p>}
        </Block>
      </div>
      {(s.address || s.maps_url) && (
        <div className="mt-2 overflow-hidden rounded-2xl border border-[#DFBE82]/20" data-testid="info-map">
          <iframe
            title="Mappa Hermanos"
            src={`https://www.google.com/maps?q=${encodeURIComponent(s.address || "Hermanos Pub & Grill, Giugliano in Campania")}&output=embed`}
            className="h-64 w-full grayscale-[60%] invert-[0.9] hue-rotate-180"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      )}
    </div>
  );
};
