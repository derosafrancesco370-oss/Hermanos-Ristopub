import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { LogOut, ExternalLink } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { adminApi, api, errMsg, TOKEN_KEY } from "@/lib/api";
import { Logo } from "@/components/menu/Ornaments";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { DishesTab } from "@/components/admin/DishesTab";
import { CategoriesTab } from "@/components/admin/CategoriesTab";
import { ReviewsTab } from "@/components/admin/ReviewsTab";
import { SettingsTab } from "@/components/admin/SettingsTab";
import { QrTab } from "@/components/admin/QrTab";

const TABS = [["dishes", "Piatti"], ["categories", "Categorie"], ["reviews", "Recensioni"], ["settings", "Impostazioni"], ["qr", "QR Code"]];

export default function Admin() {
  const [authed, setAuthed] = useState(null);
  const [data, setData] = useState(null);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setAuthed(false);
    setData(null);
  }, []);

  const reload = useCallback(async () => {
    try {
      const [m, s, r] = await Promise.all([adminApi.get("/admin/menu"), api.get("/settings"), api.get("/reviews")]);
      setData({ ...m.data, settings: s.data, reviews: r.data });
    } catch (e) {
      if (e?.response?.status === 401) { toast.error(errMsg(e)); logout(); } else toast.error(errMsg(e));
    }
  }, [logout]);

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) { setAuthed(false); return; }
    adminApi.get("/admin/me").then(() => setAuthed(true)).catch(logout);
  }, [logout]);

  useEffect(() => {
    if (authed) reload();
  }, [authed, reload]);

  if (authed === null) return <div className="min-h-screen bg-[#08090A]" />;
  if (!authed) return <AdminLogin onLogged={() => setAuthed(true)} />;

  return (
    <div className="min-h-screen bg-[#08090A] text-[#F6F4EE]" data-testid="admin-panel">
      <header className="sticky top-0 z-30 border-b border-[#DFBE82]/15 bg-[#08090A]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <Logo className="h-10 w-10 rounded-lg" />
          <div className="flex-1">
            <p className="font-cinzel text-sm tracking-[0.15em] text-[#DFBE82]">HERMANOS</p>
            <p className="text-[11px] text-[#A2A7AD]">Gestione menù</p>
          </div>
          <a href="/" target="_blank" rel="noopener noreferrer" data-testid="admin-open-menu" className="flex items-center gap-1.5 rounded-full border border-[#DFBE82]/30 px-3 py-2 text-xs text-[#DFBE82]">
            <ExternalLink className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Vedi menù</span>
          </a>
          <button type="button" onClick={logout} data-testid="admin-logout" className="flex items-center gap-1.5 rounded-full border border-[#DFBE82]/30 px-3 py-2 text-xs text-[#F6F4EE]/80">
            <LogOut className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Esci</span>
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        {!data ? (
          <p className="py-20 text-center text-sm text-[#A2A7AD]">Caricamento…</p>
        ) : (
          <Tabs defaultValue="dishes">
            <TabsList className="no-scrollbar mb-6 flex h-auto w-full justify-start gap-1 overflow-x-auto rounded-full border border-[#DFBE82]/15 bg-[#0E1012] p-1">
              {TABS.map(([v, l]) => (
                <TabsTrigger key={v} value={v} data-testid={`admin-tab-${v}`} className="shrink-0 rounded-full px-4 py-2 text-xs data-[state=active]:bg-[#DFBE82] data-[state=active]:text-[#08090A]">
                  {l}
                </TabsTrigger>
              ))}
            </TabsList>
            <TabsContent value="dishes"><DishesTab categories={data.categories} dishes={data.dishes} reload={reload} /></TabsContent>
            <TabsContent value="categories"><CategoriesTab categories={data.categories} dishes={data.dishes} reload={reload} /></TabsContent>
            <TabsContent value="reviews"><ReviewsTab reviews={data.reviews} reload={reload} /></TabsContent>
            <TabsContent value="settings"><SettingsTab settings={data.settings} reload={reload} /></TabsContent>
            <TabsContent value="qr"><QrTab settings={data.settings} /></TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  );
}
