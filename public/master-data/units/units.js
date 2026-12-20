(() => {
  const { rest, me, esc } = DelisiaAPI;
  const $ = (id) => document.getElementById(id);
  const KIND = { group: "Group", director: "Director", bm: "BM", other: "Lainnya" };
  let units = [], editId = null, canWrite = false;
  const say = (t, cls) => { $("status").textContent = t || ""; $("status").className = "status" + (cls ? " " + cls : ""); };
  const fail = (e) => { const n = $("notice"); n.hidden = false; n.innerHTML = e.code === "NO_SESSION" ? 'Anda belum masuk. <a href="/">Masuk</a> untuk melihat data.' : esc(e.message); };

  function draw() {
    const q = $("q").value.trim().toLowerCase();
    const list = units.filter((u) => u.name.toLowerCase().includes(q));
    $("rows").innerHTML = list.length ? list.map((u) => `<tr>
      <td><b>${esc(u.name)}</b></td><td>${KIND[u.kind] || esc(u.kind)}</td>
      <td><span class="pill ${u.is_active ? "on" : ""}">${u.is_active ? "Aktif" : "Nonaktif"}</span></td>
      <td>${canWrite ? `<button class="btn btn-outline btn-sm" data-edit="${u.id}">Ubah</button>` : ""}</td></tr>`).join("")
      : `<tr><td colspan="4" class="muted">Belum ada unit.</td></tr>`;
  }
  async function load() { units = await rest("units?select=*&order=name"); draw(); }
  function reset() { editId = null; $("form").reset(); $("form-title").textContent = "Tambah unit"; $("cancel").hidden = true; }

  $("rows").addEventListener("click", (e) => {
    const id = e.target.dataset.edit; if (!id) return;
    const u = units.find((x) => String(x.id) === id);
    editId = u.id; $("name").value = u.name; $("kind").value = u.kind; $("active").value = String(u.is_active);
    $("form-title").textContent = "Ubah unit"; $("cancel").hidden = false; $("name").focus();
  });
  $("cancel").addEventListener("click", () => { reset(); say(""); });
  $("q").addEventListener("input", draw);
  $("form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = $("name").value.trim();
    if (!name) { say("Nama unit wajib diisi.", "err"); return; }
    const body = { name, kind: $("kind").value, is_active: $("active").value === "true" };
    $("save").disabled = true;
    try {
      if (editId) await rest(`units?id=eq.${editId}`, { method: "PATCH", body });
      else await rest("units", { method: "POST", body });
      reset(); say("Tersimpan.", "ok"); await load();
    } catch (err) { say(/duplicate|unique/i.test(err.message) ? "Nama unit sudah ada." : err.message, "err"); }
    finally { $("save").disabled = false; }
  });

  (async () => {
    try {
      const p = await me();
      canWrite = !!p && ["admin", "corsec"].includes(p.role);
      if (!canWrite) { $("form").hidden = true; const n = $("notice"); n.hidden = false; n.className = "notice info"; n.textContent = "Peran Anda hanya dapat melihat daftar unit."; }
      await load();
    } catch (e) { $("form").hidden = true; $("rows").innerHTML = ""; fail(e); }
  })();
})();
