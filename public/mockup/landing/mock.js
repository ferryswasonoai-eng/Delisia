// Mockup statis: menu atas + submenu (tab horizontal). Hanya untuk pratinjau, tidak dipakai halaman production.
(() => {
  const TOP = [
    ["Home", "home.html", "home"], ["BOD Meeting", "bod-meeting.html", "bod"], ["Activity", "activity.html", "activity"],
    ["Master Data", "master-data.html", "master"], ["Access Management", "access-management.html", "access"],
    ["Expense", "#", "x1"], ["Survey", "#", "x2"], ["Repository", "#", "x3"], ["AI Agent", "#", "x4"]];
  const SUB = {
    home: ["Home", ["Monitoring Reso", "home.html"], ["Ringkasan Unit", "#"]],
    bod: ["BOD Meeting", ["Overview", "bod-meeting.html"], ["Propose Meeting Agenda", "propose.html"], ["Develop Resolution", "review.html"]],
    activity: ["Activity", ["Overview", "activity.html"], ["Event Agenda", "#"], ["Yearly Event", "#"]],
    master: ["Master Data", ["Overview", "master-data.html"], ["Unit & PIC", "#"], ["Check Review", "#"]],
    access: ["Access Management", ["Overview", "access-management.html"], ["Pengguna", "#"], ["Peran & Hak Akses", "#"]]};
  const mod = document.body.dataset.mod, page = document.body.dataset.page;
  const esc = (s) => s.replace(/&/g, "&amp;");
  const bar = document.querySelector("[data-topbar]");
  bar.innerHTML = `<a class="brand" href="index.html">Delisia</a><nav aria-label="Menu utama"><ul>${TOP.map(([l, h, k]) =>
    `<li><a href="${h}"${k === mod ? ' aria-current="page"' : ""}>${esc(l)}</a></li>`).join("")}</ul></nav>
    <span class="who"><span class="av" aria-hidden="true">A</span><span>Administrator</span></span>`;
  const s = SUB[mod], sub = document.querySelector("[data-subnav]");
  if (s && sub) sub.innerHTML = `<div class="subnav-in"><span class="subnav-t">${esc(s[0])}</span><nav aria-label="Submenu ${esc(s[0])}">${s.slice(1).map(([l, h]) =>
    `<a href="${h}"${h === page ? ' aria-current="page"' : ""}>${esc(l)}</a>`).join("")}</nav></div>`;
})();
