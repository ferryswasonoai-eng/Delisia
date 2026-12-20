(() => {
  const { rest, me, session, esc } = DelisiaAPI;
  const $ = (id) => document.getElementById(id);
  const CLS = { admin: "red", corsec: "amber", viewer: "" };
  let rows = [], editId = null;
  const say = (t, cls) => { $("status").textContent = t || ""; $("status").className = "status" + (cls ? " " + cls : ""); };
  const notice = (html, info) => { const n = $("notice"); n.hidden = false; n.className = "notice" + (info ? " info" : ""); n.innerHTML = html; };
  const fmt = (d) => new Date(d).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });

  function draw() {
    const q = $("q").value.trim().toLowerCase();
    const list = rows.filter((r) => `${r.full_name} ${r.unit || ""}`.toLowerCase().includes(q));
    $("rows").innerHTML = list.length ? list.map((r) => `<tr>
      <td><b>${esc(r.full_name)}</b></td><td>${esc(r.unit) || '<span class="muted">–</span>'}</td>
      <td><span class="pill ${CLS[r.role] ?? ""}">${esc(r.role)}</span></td><td>${fmt(r.created_at)}</td>
      <td><button class="btn btn-outline btn-sm" data-edit="${r.id}">Ubah</button></td></tr>`).join("")
      : `<tr><td colspan="5" class="muted">Tidak ada pengguna.</td></tr>`;
  }
  async function load() { rows = await rest("profiles?select=*&order=full_name"); draw(); }
  function close() { editId = null; $("form").hidden = true; say(""); }

  $("rows").addEventListener("click", (e) => {
    const id = e.target.dataset.edit; if (!id) return;
    const r = rows.find((x) => x.id === id); editId = id;
    $("full_name").value = r.full_name; $("unit").value = r.unit || ""; $("role").value = r.role;
    $("form").hidden = false; say(""); $("full_name").focus();
  });
  $("cancel").addEventListener("click", close);
  $("q").addEventListener("input", draw);
  $("form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const full_name = $("full_name").value.trim(), role = $("role").value;
    if (!full_name) { say("Nama lengkap wajib diisi.", "err"); return; }
    if (editId === session().user.id && role !== "admin") { say("Anda tidak dapat menurunkan peran akun sendiri.", "err"); return; }
    $("save").disabled = true;
    try {
      await rest(`profiles?id=eq.${editId}`, { method: "PATCH", body: { full_name, unit: $("unit").value.trim() || null, role } });
      close(); await load();
    } catch (err) { say(err.message, "err"); }
    finally { $("save").disabled = false; }
  });

  (async () => {
    try {
      const p = await me();
      if (!p || p.role !== "admin") { notice("Halaman ini hanya untuk peran admin.", true); return; }
      $("app").hidden = false; await load();
    } catch (e) { notice(e.code === "NO_SESSION" ? 'Anda belum masuk. <a href="/">Masuk</a> sebagai admin untuk mengelola akses.' : esc(e.message)); }
  })();
})();
