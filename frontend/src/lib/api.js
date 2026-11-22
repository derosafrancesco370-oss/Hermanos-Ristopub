import axios from "axios";

export const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
export const TOKEN_KEY = "hermanos_admin_token";

export const api = axios.create({ baseURL: API });
export const adminApi = axios.create({ baseURL: API });
adminApi.interceptors.request.use((c) => {
  const t = localStorage.getItem(TOKEN_KEY);
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});

export const imgUrl = (p) => (p ? `${API}/files/${p}` : null);

export const formatPrice = (n) =>
  n === null || n === undefined || n === "" ? "" : `€ ${Number(n).toFixed(2).replace(".", ",")}`;

export const errMsg = (e, fallback = "Si è verificato un errore") => {
  const d = e?.response?.data?.detail;
  if (typeof d === "string") return d;
  if (Array.isArray(d)) return d.map((x) => x.msg).join(", ");
  return fallback;
};

export const normalize = (s) =>
  (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export const TAGS = ["BEST SELLER", "NOVITÀ", "PICCANTE", "CONSIGLIATO"];

export const TAG_STYLES = {
  "BEST SELLER": "bg-[#2B1D0E] text-[#F3C579] border-[#85581F]",
  "NOVITÀ": "bg-[#12261C] text-[#79D2A6] border-[#1E543B]",
  PICCANTE: "bg-[#2C1214] text-[#F28B82] border-[#6E2328]",
  CONSIGLIATO: "bg-[#19222E] text-[#8CB8E8] border-[#284A6E]",
};

export const ALLERGENS = [
  "Glutine", "Crostacei", "Uova", "Pesce", "Arachidi", "Soia", "Latte",
  "Frutta a guscio", "Sedano", "Senape", "Sesamo", "Solfiti", "Lupini", "Molluschi",
];

export const slug = (s) => normalize(s).replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
