// Satu sumber struktur menu untuk semua halaman. Ubah di sini saja.
(() => {
  const MENU = [
    { label: "Home", href: "/home/" },
    { label: "Access Management", href: "/access-management/" },
    { label: "Master Data", id: "master-data", cardTitle: "Akses cepat", items: [
      { t: "Landing Page", d: "Ringkasan data induk", href: "/master-data/" },
      { t: "Unit & PIC", d: "Kelola daftar unit penugasan", href: "/master-data/units/" },
      { t: "Check Review", d: "Periksa hasil review data induk", href: "/master-data/check-review/" } ] },
    { label: "Meeting & Monitoring", id: "meeting-monitoring", cardTitle: "Akses cepat", items: [
      { t: "Proposed Meeting", d: "Usulan agenda rapat", href: "/meeting-monitoring/proposed-meeting/" },
      { t: "Establish & Monitoring Resolution", d: "Tetapkan dan pantau progres resolusi BOD", href: "/meeting-monitoring/monitoring-board-reso/" } ] },
    { label: "Activity", id: "activity", cardTitle: "Akses cepat", items: [
      { t: "Landing Page", d: "Ringkasan kegiatan", href: "/activity/" },
      { t: "Event Agenda", d: "Agenda kegiatan berjalan", href: "/activity/event-agenda/" },
      { t: "Yearly Event", d: "Kalender kegiatan tahunan", href: "/activity/yearly-event/" } ] },
    { label: "Expense", id: "expense", cardTitle: "Akses cepat", items: [
      { t: "Landing Page", d: "Ringkasan biaya", href: "/expense/" },
      { t: "Expense", d: "Catat dan kelola biaya", href: "/expense/expense/" } ] },
    { label: "Survey", id: "survey", cardTitle: "Akses cepat", items: [
      { t: "Landing Page", d: "Ringkasan survei", href: "/survey/" },
      { t: "Entry", d: "Isi dan kirim survei", href: "/survey/entry/" } ] },
    { label: "Repository", id: "repository", cardTitle: "Akses cepat", items: [
      { t: "Landing Page", d: "Dokumen dan arsip", href: "/repository/" } ] },
    { label: "AI Agent", id: "ai-agent", cardTitle: "Akses cepat", items: [
      { t: "Landing Page", d: "Asisten AI Corporate Secretariat", href: "/ai-agent/" } ] },
  ];
  const bar = document.querySelector("[data-topbar]");
  if (!bar) return;
  const loginMode = bar.dataset.topbar === "login"; // sebelum login: tanpa menu
  const here = location.pathname.replace(/index\.html$/, "");
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const items = MENU.map((m, i) => {
    if (!m.items) return `<li><a href="${m.href}"${here === m.href ? ' aria-current="page"' : ""}>${esc(m.label)}</a></li>`;
    const open = m.items.some((x) => x.href === here);
    const cols = [];
    for (let k = 0; k < m.items.length; k += 5) cols.push(m.items.slice(k, k + 5));
    return `<li class="has-mega${open ? " current" : ""}">
      <button type="button" aria-expanded="false" aria-controls="mega-${i}">${esc(m.label)}<span class="chev" aria-hidden="true"></span></button>
      <div class="mega" id="mega-${i}"><div class="mega-in">
        ${cols.map((c) => `<ul class="mega-col">${c.map((x) => `<li><a href="${x.href}"${here === x.href ? ' aria-current="page"' : ""}><b>${esc(x.t)}</b><span>${esc(x.d)}</span></a></li>`).join("")}</ul>`).join("")}
        <div class="mega-cards"><h3>${esc(m.cardTitle)}</h3><div class="cards">
          ${m.items.map((x) => `<a class="mcard" href="${x.href}"><strong>${esc(x.t)}</strong><span>${esc(x.d)}</span><i aria-hidden="true">↗</i></a>`).join("")}
        </div></div>
      </div></div></li>`;
  });
  const cfg = window.DELISIA_CONFIG || {};
  const mail = cfg.HELP_EMAIL ? `<a href="mailto:${esc(cfg.HELP_EMAIL)}">Email ${esc(cfg.HELP_EMAIL)}</a>` : "";
  const url = cfg.HELP_URL ? `<a href="${esc(cfg.HELP_URL)}" target="_blank" rel="noopener">Pusat bantuan</a>` : "";
  const help = `<div class="help"><button type="button" class="help-btn" aria-expanded="false" aria-controls="help-pop" aria-label="Contact help">
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M4 14v-2a8 8 0 0 1 16 0v2M4 14a1.5 1.5 0 0 0 1.5 1.5h.5v-5H5.5A1.5 1.5 0 0 0 4 12zM20 14a1.5 1.5 0 0 1-1.5 1.5H18v-5h.5A1.5 1.5 0 0 1 20 12zM18 16.5c0 2-2 3-5 3"/><circle cx="12.5" cy="19.5" r="1" fill="currentColor"/></svg>
      <span class="chev" aria-hidden="true"></span></button>
    <div class="help-pop" id="help-pop" role="dialog" aria-label="Contact help"><b>Contact help</b><p>Hubungi administrator Delisia untuk bantuan akses atau kendala masuk.</p>${mail}${url}</div></div>`;
  bar.innerHTML = `<a class="brand" href="/">Delisia</a>${loginMode ? "" : `<nav aria-label="Menu utama"><ul>${items.join("")}</ul></nav>`}${help}`;
  const hb = bar.querySelector(".help-btn");
  hb.addEventListener("click", () => { const o = !hb.parentElement.classList.contains("open"); hb.parentElement.classList.toggle("open", o); hb.setAttribute("aria-expanded", String(o)); });
  const closeAll = (except) => bar.querySelectorAll(".has-mega.open").forEach((li) => { if (li !== except) { li.classList.remove("open"); li.querySelector("button").setAttribute("aria-expanded", "false"); } });
  bar.querySelectorAll(".has-mega > button").forEach((b) => b.addEventListener("click", () => {
    const li = b.parentElement, o = !li.classList.contains("open");
    closeAll(li); li.classList.toggle("open", o); b.setAttribute("aria-expanded", String(o));
  }));
  const closeHelp = () => { hb.parentElement.classList.remove("open"); hb.setAttribute("aria-expanded", "false"); };
  document.addEventListener("click", (e) => { if (!bar.contains(e.target)) { closeAll(); closeHelp(); } });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeAll(); closeHelp(); } });
})();
