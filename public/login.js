(() => {
  const form = document.getElementById("login");
  const msg = document.getElementById("msg");
  const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } = window.DELISIA_CONFIG || {};
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    msg.textContent = "";
    if (!form.email.value || !form.password.value) { msg.textContent = "Email dan kata sandi wajib diisi."; return; }
    if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) { msg.textContent = "Konfigurasi Supabase belum diisi (public/config.js)."; return; }
    const btn = form.querySelector("button"); btn.disabled = true;
    try {
      const r = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: SUPABASE_PUBLISHABLE_KEY },
        body: JSON.stringify({ email: form.email.value, password: form.password.value }),
      });
      if (!r.ok) { msg.textContent = "Email atau kata sandi salah."; return; }
      const s = await r.json();
      sessionStorage.setItem("delisia.session", JSON.stringify(s));
      msg.textContent = "Berhasil masuk."; location.href = "/home/";
    } catch { msg.textContent = "Tidak dapat terhubung ke server."; }
    finally { btn.disabled = false; }
  });
})();
