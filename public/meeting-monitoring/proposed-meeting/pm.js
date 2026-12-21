(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // DATA ILUSTRASI: pilihan select bukan nama pegawai. Belum ada tabel agenda di Supabase, jadi data hanya di memori halaman.
  const PRES = ["Presenter Contoh A", "Presenter Contoh B", "Presenter Contoh C"];
  const OBJ = ["Information", "Discussion", "Decision"];
  const PART = ["Direktorat Contoh A", "Direktorat Contoh B", "Semua Direktorat Contoh"];
  const VP = ["VP Contoh A", "VP Contoh B", "VP Contoh C"];
  const fill = (id, list, ph) => { $(id).innerHTML = `<option value="">${ph}</option>` + list.map((x) => `<option>${esc(x)}</option>`).join(""); };
  fill("i-pres", PRES, "Select..."); fill("i-obj", OBJ, "Choose Objective"); fill("i-part", PART, "Select..."); fill("i-vp", VP, "Select...");

  const items = [
    { title: "[Ilustrasi] Agenda contoh satu", date: "2026-07-05", dur: 60, pres: PRES[0], obj: OBJ[0], part: PART[0], vp: VP[0], st: "Limited", files: 2 },
    { title: "[Ilustrasi] Agenda contoh dua", date: "2026-07-12", dur: 30, pres: PRES[1], obj: OBJ[2], part: PART[2], vp: VP[1], st: "Non Limited", files: 0 },
  ];
  let files = [];
  const n = $("notice"); n.hidden = false; n.innerHTML = "Data ilustrasi. Pengajuan baru tersimpan di halaman ini saja dan hilang saat dimuat ulang; skema database agenda belum tersedia.";

  const row = (i, cells) => `<tr><td class="n mono">${i + 1}</td>${cells.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`;
  const empty = (c) => `<tr><td colspan="${c}"><p class="empty-row" style="border:0">Belum ada agenda.</p></td></tr>`;
  const draw = () => {
    $("b-review").innerHTML = items.length ? items.map((x, i) => row(i, [x.title, x.date, `${x.dur} menit`, x.pres, x.st, `${x.files} file`])).join("") : empty(7);
    $("b-db").innerHTML = items.length ? items.map((x, i) => row(i, [x.title, x.date, `${x.dur} menit`, x.pres, x.obj, x.part, x.vp, x.st])).join("") : empty(9);
  };

  const tabs = ["input", "review", "output", "db"];
  const show = (k) => tabs.forEach((t) => {
    const on = t === k, b = $("t-" + t);
    b.classList.toggle("on", on); b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; $("p-" + t).hidden = !on;
  });
  tabs.forEach((t, i) => $("t-" + t).addEventListener("click", () => show(t)));
  document.querySelector(".tabs").addEventListener("keydown", (e) => {
    const i = tabs.findIndex((t) => $("t-" + t).classList.contains("on")), d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (d) { const k = tabs[(i + d + tabs.length) % tabs.length]; show(k); $("t-" + k).focus(); }
  });

  document.querySelectorAll('input[name="st"]').forEach((c) => c.addEventListener("change", () => {
    if (c.checked) document.querySelectorAll('input[name="st"]').forEach((o) => { if (o !== c) o.checked = false; });
  }));

  const drawFiles = () => {
    $("m-cnt").textContent = `${files.length} (items)`;
    $("m-list").innerHTML = files.map((f, i) => `<li>${esc(f.name)} <button type="button" data-rm="${i}">Hapus</button></li>`).join("");
  };
  const add = (list) => { files.push(...list); drawFiles(); };
  $("browse").addEventListener("click", () => $("m-file").click());
  $("m-file").addEventListener("change", (e) => { add([...e.target.files]); e.target.value = ""; });
  $("m-list").addEventListener("click", (e) => { const i = e.target.dataset.rm; if (i !== undefined) { files.splice(Number(i), 1); drawFiles(); } });
  const dz = $("drop");
  ["dragenter", "dragover"].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add("over"); }));
  ["dragleave", "drop"].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove("over"); }));
  dz.addEventListener("drop", (e) => add([...e.dataTransfer.files]));

  $("pm-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const st = [...document.querySelectorAll('input[name="st"]:checked')].map((c) => c.value)[0];
    const v = { title: $("i-title").value.trim(), date: $("i-date").value, dur: Number($("i-dur").value), pres: $("i-pres").value, obj: $("i-obj").value, part: $("i-part").value, vp: $("i-vp").value, st };
    const err = $("i-err");
    if (!v.title || !v.date || !(v.dur > 0) || !v.pres || !v.obj || !v.part || !v.vp || !v.st) { err.textContent = "Semua kolom bertanda * wajib diisi."; err.hidden = false; return; }
    err.hidden = true;
    items.push({ ...v, files: files.length });
    e.target.reset(); files = []; drawFiles(); draw(); show("review");
  });
  draw();
})();
