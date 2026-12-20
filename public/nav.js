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
      { t: "Landing Page", d: "Ringkasan rapat dan pemantauan", href: "/meeting-monitoring/" },
      { t: "Monitoring Board Reso", d: "Pantau progres resolusi BOD", href: "/meeting-monitoring/monitoring-board-reso/" } ] },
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
  bar.innerHTML = `<a class="brand" href="/">Delisia</a><nav aria-label="Menu utama"><ul>${items.join("")}</ul></nav>`;
  const closeAll = (except) => bar.querySelectorAll(".has-mega.open").forEach((li) => { if (li !== except) { li.classList.remove("open"); li.querySelector("button").setAttribute("aria-expanded", "false"); } });
  bar.querySelectorAll(".has-mega > button").forEach((b) => b.addEventListener("click", () => {
    const li = b.parentElement, o = !li.classList.contains("open");
    closeAll(li); li.classList.toggle("open", o); b.setAttribute("aria-expanded", String(o));
  }));
  document.addEventListener("click", (e) => { if (!bar.contains(e.target)) closeAll(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });
})();
