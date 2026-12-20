// Akses Supabase (PostgREST) dengan token sesi dari halaman login. Akses data dibatasi RLS.
window.DelisiaAPI = (() => {
  const { SUPABASE_URL: URL_, SUPABASE_PUBLISHABLE_KEY: KEY } = window.DELISIA_CONFIG || {};
  const session = () => { try { return JSON.parse(sessionStorage.getItem("delisia.session")); } catch { return null; } };
  async function rest(path, { method = "GET", body, prefer } = {}) {
    const s = session();
    if (!s) throw Object.assign(new Error("Belum masuk."), { code: "NO_SESSION" });
    const r = await fetch(`${URL_}/rest/v1/${path}`, {
      method,
      headers: { apikey: KEY, Authorization: `Bearer ${s.access_token}`, "Content-Type": "application/json", ...(prefer ? { Prefer: prefer } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (r.status === 401) { sessionStorage.removeItem("delisia.session"); throw Object.assign(new Error("Sesi berakhir. Masuk kembali."), { code: "NO_SESSION" }); }
    if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error(e.message || `Permintaan gagal (${r.status}).`); }
    return r.status === 204 ? null : r.json();
  }
  // Role pengguna saat ini dari tabel profiles (RLS: pengguna boleh membaca barisnya sendiri).
  async function me() {
    const s = session(); if (!s) return null;
    const rows = await rest(`profiles?id=eq.${s.user.id}&select=id,full_name,role,unit`);
    return rows[0] || null;
  }
  const esc = (v) => String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  return { rest, me, session, esc };
})();
