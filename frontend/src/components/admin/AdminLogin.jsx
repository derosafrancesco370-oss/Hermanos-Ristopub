import { useState } from "react";
import { toast } from "sonner";
import { Loader2, Lock } from "lucide-react";
import { api, errMsg, TOKEN_KEY } from "@/lib/api";
import { Logo } from "@/components/menu/Ornaments";

export const AdminLogin = ({ onLogged }) => {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post("/admin/login", { password });
      localStorage.setItem(TOKEN_KEY, data.token);
      onLogged();
    } catch (err) {
      toast.error(errMsg(err, "Accesso non riuscito"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#08090A] px-5">
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl border border-[#DFBE82]/20 bg-[#0E1012] p-8 text-center" data-testid="admin-login-form">
        <Logo className="mx-auto h-24 w-24 rounded-xl" />
        <h1 className="mt-5 font-cinzel text-xl tracking-[0.15em] text-[#DFBE82]">PANNELLO GESTIONE</h1>
        <p className="mt-1 text-sm text-[#A2A7AD]">Area riservata al proprietario</p>
        <div className="relative mt-6">
          <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-[#DFBE82]/60" />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            autoComplete="current-password"
            data-testid="admin-password-input"
            className="h-11 w-full rounded-xl border border-[#DFBE82]/25 bg-[#121417] pl-10 pr-4 text-[16px] text-[#F6F4EE] focus:border-[#DFBE82]/70 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={busy || !password}
          data-testid="admin-login-submit"
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#A67838] via-[#DFBE82] to-[#C2955B] py-3 font-cinzel text-sm font-bold tracking-[0.2em] text-[#08090A] disabled:opacity-50"
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} ACCEDI
        </button>
        <a href="/" className="mt-5 inline-block text-xs text-[#A2A7AD] hover:text-[#DFBE82]" data-testid="admin-back-to-menu">← Torna al menù</a>
      </form>
    </div>
  );
};
