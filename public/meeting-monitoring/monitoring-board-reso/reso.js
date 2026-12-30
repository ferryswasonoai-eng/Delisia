(() => {
  const { rest, me, session, esc } = DelisiaAPI;
  const $ = (id) => document.getElementById(id);
  const RACI = { R: "Responsible", A: "Accountable", C: "Consulted", I: "Informed" };
  const ORDER = "RACI";
  let rows = [], units = [], demo = false, canWrite = false, logs = {};

  // DATA ILUSTRASI (bukan data BOD sebenarnya). Dipakai hanya bila belum masuk atau tabel kosong.
  const DEMO_UNITS = ["Direktorat Contoh A", "Direktorat Contoh B", "Direktorat Contoh C", "Tim Contoh"].map((name, i) => ({ id: i + 1, name }));
  const A = (n, r) => ({ unit_id: n, name: DEMO_UNITS[n - 1].name, raci: r });
  const demoRow = (id, doc, cat, agenda, discussion, decision, due, progress, assignees) => ({ id, meeting_date: "2026-05-06", doc_number: doc, category: cat, agenda, discussion, decision, due_date: due, progress, next_action: "", note: "", priority: "Normal", assign_message: "", assignees });
  const AG1 = "BoD's Agenda & Activities Update", AG2 = "BOC Meeting Material Update";
  const DEMO = [
    demoRow("d1", "ILUSTRASI-001", "General", AG1, "Discussion 01", "[Ilustrasi] Keputusan contoh 1.1", "2026-07-05", 40, [A(1, "R")]),
    demoRow("d2", "ILUSTRASI-001", "General", AG1, "Discussion 02", "[Ilustrasi] Keputusan contoh 1.2", null, 0, []),
    demoRow("d3", "ILUSTRASI-002", "General", AG2, "Discussion 01", "[Ilustrasi] Keputusan contoh 2.1", "2026-08-01", 100, [A(2, "R"), A(4, "C")]),
    demoRow("d4", "ILUSTRASI-002", "General", AG2, "Discussion 02", "[Ilustrasi] Keputusan contoh 2.2", "2026-06-15", 60, [A(3, "R"), A(1, "A")]),
  ];


  // PATCH dengan return=representation: RLS yang menolak menghasilkan 0 baris tanpa error, jadi periksa sendiri.
  async function patchRow(id, body) {
    const out = await rest(`resolutions?id=eq.${encodeURIComponent(id)}`, { method: "PATCH", body, prefer: "return=representation" });
    if (!out || !out.length) throw new Error("Perubahan tidak tersimpan: tidak ada baris yang diubah (periksa peran Anda atau data sudah dihapus).");
    return out[0];
  }

  const status = (p) => (p >= 100 ? "100" : p > 0 ? "progress" : "0");
  const fmt = (d) => (d ? esc(d) : "To be announced");
  const initials = (n) => esc((n || "").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "—");
  const sortAs = (l) => [...l].sort((a, b) => ORDER.indexOf(a.raci) - ORDER.indexOf(b.raci));
  const notice = (html, err) => { const n = $("notice"); n.hidden = !html; n.className = "notice" + (err ? " err" : ""); n.innerHTML = html || ""; };

  /* Blok per agenda (tanggal rapat, nomor dokumen, agenda); satu baris per discussion. */
  function group(list) {
    const m = new Map();
    list.forEach((r) => {
      const k = [r.meeting_date, r.doc_number, r.agenda].join("|");
      if (!m.has(k)) m.set(k, { key: k, date: r.meeting_date, doc: r.doc_number, cat: r.category, agenda: r.agenda, items: [] });
      m.get(k).items.push(r);
    });
    return [...m.values()];
  }

  function filtered() {
    const q = $("f-q").value.trim().toLowerCase(), d = $("f-date").value, pic = $("f-pic").value, st = $("f-status").value;
    return rows.filter((r) => {
      if (q && ![r.agenda, r.discussion, r.decision].some((t) => (t || "").toLowerCase().includes(q))) return false;
      if (d && r.meeting_date !== d) return false;
      if (pic === "__none" ? r.assignees.length : pic && !r.assignees.some((a) => a.name === pic)) return false;
      if (st && status(r.progress) !== st) return false;
      return true;
    });
  }

  const picHtml = (r) => `<div class="pic">
    <button class="b-sec" type="button" data-act="assign" data-id="${esc(r.id)}"${canWrite ? "" : " disabled"}>Assign To</button>
    ${r.assignees.length ? `<div class="pic-l">${sortAs(r.assignees).map((a) => `<div class="pic-i"><span class="av" aria-hidden="true">${initials(a.name)}</span>${esc(a.name)}<span class="raci ${a.raci}">${a.raci} · ${RACI[a.raci]}</span></div>`).join("")}</div>` : '<span class="dim">—</span>'}</div>`;
  const progHtml = (r) => { const p = r.progress; return `<div class="prog-c"><div class="prog ${p >= 100 ? "done" : p > 0 ? "on" : ""}"><div class="bar" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100" aria-label="Progress ${p}%"><i style="width:${p}%"></i></div><span class="mono">${p}%</span></div>
    <span class="mono due${r.due_date ? "" : " dim"}">Due: ${fmt(r.due_date)}</span>
    <button class="b-sec" type="button" data-act="update" data-id="${esc(r.id)}"${canWrite ? "" : " disabled"}>Update</button></div>`; };

  function draw() {
    const list = filtered(), gs = group(list), box = $("blocks");
    $("count").textContent = `${rows.filter((r) => r.progress < 100).length} Active Resolutions`;
    if (!gs.length) box.innerHTML = `<p class="empty-row">${rows.length ? "Tidak ada resolusi yang cocok dengan filter." : "Belum ada resolusi."}</p>`;
    else box.innerHTML = gs.map((g) => `<section class="agb" aria-label="Agenda ${esc(g.agenda)}">
      <div class="agb-h"><b class="agb-no">Number</b><span class="mono">${esc(g.date)} · No. ${esc(g.doc)}</span><span class="cat${g.cat === "Prime" ? " prime" : ""}">${esc(g.cat)}</span></div>
      <h2 class="ag-title">Agenda : ${esc(g.agenda)}</h2>
      <div class="tw"><table>
        <thead><tr><th scope="col" class="n">Number</th><th scope="col">Discussion</th><th scope="col">Decision</th><th scope="col">Progress</th><th scope="col">Assign to</th><th scope="col">History</th></tr></thead>
        <tbody>${g.items.map((r, i) => `<tr data-id="${esc(r.id)}">
          <td class="n mono">${i + 1}</td>
          <td class="disc">${r.discussion ? esc(r.discussion) : '<span class="dim">—</span>'}</td>
          <td class="dec-txt">${r.decision ? esc(r.decision) : '<span class="dim">—</span>'}</td>
          <td>${progHtml(r)}</td>
          <td>${picHtml(r)}</td>
          <td><button class="b-sec" type="button" data-act="log" data-id="${esc(r.id)}">Log History</button></td>
        </tr>`).join("")}</tbody></table></div></section>`).join("");
    $("foot").textContent = `${gs.length} agenda · ${list.length} discussion`;
  }

  function fillPics() {
    const names = [...new Set([...units.map((u) => u.name), ...rows.flatMap((r) => r.assignees.map((a) => a.name))])].sort();
    $("f-pic").innerHTML = '<option value="">Semua PIC</option><option value="__none">Unassigned</option>' + names.map((n) => `<option>${esc(n)}</option>`).join("");
    $("a-unit").innerHTML = units.map((u) => `<option value="${u.id}">${esc(u.name)}</option>`).join("");
  }

  /* ---------- Muat data ---------- */
  async function load() {
    if (!session()) {
      demo = true; rows = DEMO; units = DEMO_UNITS;
      notice('Anda belum masuk, jadi yang tampil data ilustrasi. <a href="/">Masuk</a> untuk melihat data resolusi.');
    } else {
      try {
        const [profile, res, us] = await Promise.all([
          me(),
          rest("resolutions?select=*,resolution_assignees(unit_id,raci,units(name))&order=meeting_date.desc,doc_number,created_at"),
          rest("units?select=id,name&is_active=eq.true&order=name"),
        ]);
        canWrite = !!profile && ["admin", "corsec"].includes(profile.role);
        units = us;
        rows = res.map((r) => ({ ...r, assignees: (r.resolution_assignees || []).map((a) => ({ unit_id: a.unit_id, name: a.units?.name || "", raci: a.raci })) }));
        if (!rows.length) { demo = true; rows = DEMO; if (!units.length) units = DEMO_UNITS; notice("Belum ada resolusi di database. Yang tampil data ilustrasi di layar saja; Assign To dan Update tidak disimpan ke database dan hilang saat halaman dimuat ulang.", true); }
        else if (!canWrite) notice("Peran Anda hanya dapat melihat data.");
      } catch (e) {
        if (e.code === "NO_SESSION") { demo = true; rows = DEMO; units = DEMO_UNITS; notice('Sesi berakhir. <a href="/">Masuk kembali</a>.', true); }
        else { rows = []; notice(esc(e.message), true); }
      }
    }
    if (demo) canWrite = true;
    fillPics(); draw();
  }

  /* ---------- Dialog ---------- */
  const byId = (id) => rows.find((r) => String(r.id) === String(id));
  let cur = null, draft = [];
  const open = (d, r) => { cur = r; d.showModal(); };
  document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => b.closest("dialog").close()));
  document.querySelectorAll("dialog").forEach((d) => d.addEventListener("click", (e) => { if (e.target === d) d.close(); }));
  const sub = (r) => `${esc(r.agenda)} · ${esc(r.decision || "")}`;

  async function addLog(r, action, detail) {
    const entry = { action, detail, created_at: new Date().toISOString() };
    (logs[r.id] ||= []).unshift(entry);
    if (demo) return;
    await rest("resolution_activity_logs", { method: "POST", body: { resolution_id: r.id, actor_id: session().user.id, action, detail }, prefer: "return=minimal" });
  }

  function syncProgress(from) {
    const v = Math.max(0, Math.min(100, Number(from.value) || 0));
    $("u-range").value = v; $("u-num").value = v;
  }
  $("u-range").addEventListener("input", (e) => syncProgress(e.target));
  $("u-num").addEventListener("input", (e) => syncProgress(e.target));

  $("u-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const r = cur, err = $("u-err"), p = Math.max(0, Math.min(100, Math.round(Number($("u-num").value) || 0)));
    const patch = { progress: p, due_date: $("u-due").value || null, next_action: $("u-next").value.trim() || null, note: $("u-note").value.trim() || null, status: p >= 100 ? "Done" : p > 0 ? "In Progress" : "No Action" };
    $("u-save").disabled = true; err.hidden = true;
    try {
      if (!demo) await patchRow(r.id, patch);
      Object.assign(r, patch);
      await addLog(r, "progress_update", { progress: p, due_date: patch.due_date, next_action: patch.next_action, note: patch.note });
      $("d-update").close(); draw();
    } catch (x) { err.textContent = x.message; err.hidden = false; }
    finally { $("u-save").disabled = false; }
  });

  const drawDraft = () => {
    $("a-list").innerHTML = sortAs(draft).map((a) => `<li><span class="av" aria-hidden="true">${initials(a.name)}</span><span class="nm">${esc(a.name)}</span><span class="raci ${a.raci}">${a.raci} · ${RACI[a.raci]}</span><button type="button" data-rm="${a.unit_id}" aria-label="Hapus ${esc(a.name)}">Hapus</button></li>`).join("") || '<li class="dim">Belum ada assignee.</li>';
  };
  const aerr = (t) => { $("a-err").textContent = t || ""; $("a-err").hidden = !t; };
  $("a-add").addEventListener("click", () => {
    const id = Number($("a-unit").value), raci = $("a-raci").value, u = units.find((x) => x.id === id);
    if (!u) return;
    if (draft.some((a) => a.unit_id === id)) return aerr("Unit sudah ditugaskan.");
    if (raci === "R" && draft.filter((a) => a.raci === "R").length >= 2) return aerr("Maksimal 2 unit Responsible.");
    if (raci === "A" && draft.some((a) => a.raci === "A")) return aerr("Maksimal 1 Accountable.");
    aerr(""); draft.push({ unit_id: id, name: u.name, raci }); drawDraft();
  });
  $("a-list").addEventListener("click", (e) => {
    const id = e.target.dataset.rm; if (!id) return;
    draft = draft.filter((a) => String(a.unit_id) !== id); aerr(""); drawDraft();
  });
  $("a-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const r = cur;
    if (draft.length && !draft.some((a) => a.raci === "R")) return aerr("Minimal 1 unit Responsible.");
    $("a-save").disabled = true; aerr("");
    try {
      const patch = { priority: $("a-prio").value, assign_message: $("a-msg").value.trim() || null };
      if (!demo) {
        await patchRow(r.id, patch); // gagal di sini = RLS menolak; assignee lama belum disentuh
        await rest(`resolution_assignees?resolution_id=eq.${encodeURIComponent(r.id)}`, { method: "DELETE" });
        if (draft.length) await rest("resolution_assignees", { method: "POST", body: draft.map((a) => ({ resolution_id: r.id, unit_id: a.unit_id, raci: a.raci })), prefer: "return=minimal" });
      }
      Object.assign(r, patch, { assignees: [...draft] });
      await addLog(r, "assign", { assignees: draft.map((a) => `${a.name} (${a.raci})`), priority: patch.priority });
      $("d-assign").close(); fillPics(); draw();
    } catch (x) { aerr(x.message); }
    finally { $("a-save").disabled = false; }
  });

  async function showLog(r) {
    $("l-sub").innerHTML = sub(r);
    $("l-list").innerHTML = '<li class="dim">Memuat…</li>';
    open($("d-log"), r);
    let list = logs[r.id] || [];
    if (!demo) {
      try { list = await rest(`resolution_activity_logs?resolution_id=eq.${encodeURIComponent(r.id)}&select=action,detail,created_at&order=created_at.desc`); }
      catch (x) { $("l-list").innerHTML = `<li class="dim">${esc(x.message)}</li>`; return; }
    }
    const created = { action: "created", detail: null, created_at: r.created_at || `${r.meeting_date}T00:00:00Z` };
    const all = [...list, created];
    $("l-list").innerHTML = all.map((l) => {
      const d = l.detail || {};
      const text = l.action === "progress_update" ? `Progress ${esc(d.progress)}%${d.due_date ? `, tenggat ${esc(d.due_date)}` : ""}${d.next_action ? `, langkah berikut: ${esc(d.next_action)}` : ""}${d.note ? `. Catatan: ${esc(d.note)}` : ""}`
        : l.action === "assign" ? `Penugasan: ${(d.assignees || []).map(esc).join(", ") || "dikosongkan"}${d.priority ? `, prioritas ${esc(d.priority)}` : ""}`
        : l.action === "created" ? "Resolusi dibuat" : esc(l.action);
      return `<li><span class="mono">${esc(new Date(l.created_at).toLocaleString("id-ID"))}</span><br>${text}</li>`;
    }).join("");
  }

  document.querySelector(".reso").addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]"); if (!b) return;
    const r = byId(b.dataset.id); if (!r) return;
    if (b.dataset.act === "update") {
      $("u-sub").innerHTML = sub(r); $("u-err").hidden = true;
      $("u-range").value = $("u-num").value = r.progress; $("u-due").value = r.due_date || "";
      $("u-next").value = r.next_action || ""; $("u-note").value = r.note || "";
      open($("d-update"), r);
    } else if (b.dataset.act === "assign") {
      $("a-sub").innerHTML = sub(r); draft = r.assignees.map((a) => ({ ...a })); aerr("");
      $("a-prio").value = r.priority || "Normal"; $("a-msg").value = r.assign_message || "";
      drawDraft(); open($("d-assign"), r);
    } else showLog(r);
  });

  /* ---------- Filter dan unduh ---------- */
  ["f-q", "f-date", "f-pic", "f-status"].forEach((id) => $(id).addEventListener(id === "f-q" ? "input" : "change", draw));
  $("b-search").addEventListener("click", draw);
  $("b-dl").addEventListener("click", () => {
    const cell = (v) => `"${String(v ?? "").replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`;
    const head = ["Tanggal", "Nomor", "Category", "Agenda", "Discussion", "Decision", "Due Date", "PIC", "Progress"];
    const lines = filtered().map((r) => [r.meeting_date, r.doc_number, r.category, r.agenda, r.discussion, r.decision, r.due_date || "To be announced", sortAs(r.assignees).map((a) => `${a.name} (${a.raci})`).join("; "), `${r.progress}%`].map(cell).join(","));
    const url = URL.createObjectURL(new Blob(["\ufeff" + [head.map(cell).join(","), ...lines].join("\r\n")], { type: "text/csv;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "monitoring-bod-reso.csv" });
    a.click(); URL.revokeObjectURL(url);
  });

  load();
})();
