import { useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Download, Printer } from "lucide-react";

export const QrTab = ({ settings }) => {
  const wrap = useRef(null);
  const url = (settings.public_url || window.location.origin).replace(/\/$/, "") + "/";
  const dataUrl = () => wrap.current?.querySelector("canvas")?.toDataURL("image/png");

  const download = () => {
    const a = document.createElement("a");
    a.href = dataUrl();
    a.download = "hermanos-menu-qr.png";
    a.click();
  };

  const print = () => {
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<html><head><title>QR Menù Hermanos</title></head><body style="margin:0;display:flex;align-items:center;justify-content:center;min-height:100vh;font-family:Georgia,serif;text-align:center">
      <div><h1 style="letter-spacing:4px;margin:0 0 6px">HERMANOS</h1><p style="letter-spacing:3px;margin:0 0 24px">RISTOPUB &amp; GRILL</p>
      <img src="${dataUrl()}" style="width:300px;height:300px"/><p style="margin-top:20px;font-size:18px">Inquadra e scopri il nostro menù</p></div>
      <script>window.onload=function(){window.print()}</script></body></html>`);
    w.document.close();
  };

  return (
    <div className="flex flex-col items-center gap-6 text-center" data-testid="admin-qr-tab">
      <div ref={wrap} className="rounded-3xl border border-[#DFBE82]/30 bg-white p-5">
        <QRCodeCanvas
          value={url}
          size={1024}
          level="H"
          marginSize={2}
          style={{ width: 260, height: 260 }}
          imageSettings={{ src: "/assets/logo.jpeg", height: 200, width: 200, excavate: true }}
          data-testid="qr-code-canvas"
        />
      </div>
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-[#A2A7AD]">Il QR Code apre</p>
        <p className="mt-1 break-all font-display text-lg text-[#DFBE82]" data-testid="qr-target-url">{url}</p>
        {!settings.public_url && (
          <p className="mx-auto mt-2 max-w-md text-xs text-[#A2A7AD]">
            Dopo la pubblicazione, inserisci l'indirizzo definitivo in Impostazioni → "Indirizzo pubblico del menù" se diverso da quello mostrato.
          </p>
        )}
      </div>
      <div className="flex gap-3">
        <button type="button" onClick={download} data-testid="qr-download-button" className="flex items-center gap-2 rounded-full bg-[#DFBE82] px-5 py-2.5 text-sm font-bold text-[#08090A]">
          <Download className="h-4 w-4" /> Scarica PNG
        </button>
        <button type="button" onClick={print} data-testid="qr-print-button" className="flex items-center gap-2 rounded-full border border-[#DFBE82]/40 px-5 py-2.5 text-sm text-[#DFBE82]">
          <Printer className="h-4 w-4" /> Stampa
        </button>
      </div>
    </div>
  );
};
