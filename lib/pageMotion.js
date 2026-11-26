// Logika animasi perpindahan halaman (tanpa React supaya mudah diuji).
// Alur: klik menu -> konten lama memudar singkat dan bar progres jalan -> halaman baru masuk dari arah yang
// sesuai urutan menu -> indikator menu meluncur ke item aktif. Pola geser mengikuti "shared axis" Material Design.
const REDUCED = "(prefers-reduced-motion: reduce)";
const SHIFT_X = 30, SHIFT_Y = 22; // jarak geser (px)
let bar = null, pending = null;

const seg = (p) => p.split("/")[1];
const dset = () => document.documentElement.dataset;
const clearDir = () => { const ds = dset(); delete ds.navTx; delete ds.navTy; };
const setDir = (fwd, axis) => {
  const s = fwd ? 1 : -1, ds = dset();
  ds.navTx = (axis === "x" ? s * SHIFT_X : 0) + "px";
  ds.navTy = (axis === "y" ? s * SHIFT_Y : 0) + "px";
};

export const setBar = (el) => { bar = el; };
const startBar = () => {
  if (!bar) return;
  bar.style.transition = "none"; bar.style.opacity = "1"; bar.style.transform = "scaleX(0)";
  void bar.offsetWidth;
  bar.style.transition = "transform 6s cubic-bezier(.08,.6,.2,1)"; bar.style.transform = "scaleX(.85)";
};
const finishBar = () => {
  if (!bar || bar.style.opacity !== "1") return;
  bar.style.transition = "transform .25s ease-out, opacity .35s ease .25s"; bar.style.transform = "scaleX(1)"; bar.style.opacity = "0";
};

// Lepas keadaan "sedang pergi". restore=true: konten lama masuk kembali dengan halus (navigasi ternyata tidak terjadi).
const release = (restore) => {
  if (!pending) return;
  clearTimeout(pending.timer);
  const el = pending.el; pending = null;
  if (el && el.isConnected) {
    el.classList.remove("is-leaving");
    if (restore) { void el.offsetWidth; el.classList.add("pt-in"); }
  }
};
export const endLeave = () => { release(false); clearDir(); finishBar(); }; // halaman baru sudah tampil
const giveUp = () => { release(true); clearDir(); finishBar(); };
export const backDir = () => { setDir(false, "x"); setTimeout(clearDir, 1500); }; // tombol back/forward browser

// Dipanggil pada setiap klik (fase bubble, setelah handler Link milik Next). Hanya bereaksi pada navigasi internal
// yang memang ditangani Next (defaultPrevented), jadi tautan biasa, tab baru, unduhan, dan /api tidak tersentuh.
export function beginLeave(e) {
  if (!e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
  if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download") || matchMedia(REDUCED).matches) return;
  let u;
  try { u = new URL(a.href, location.href); } catch (err) { return; }
  if (u.origin !== location.origin || u.pathname === location.pathname || u.pathname === "/" || u.pathname.startsWith("/api/")) return;
  let fwd = u.pathname.split("/").length >= location.pathname.split("/").length, axis = "y";
  const nav = a.closest(".side-nav, .hnav");
  if (nav) { // arah mengikuti urutan menu: ke menu di bawah/kanan = maju, ke atas/kiri = mundur
    const items = Array.from(nav.querySelectorAll("a[href]")), cur = items.findIndex((x) => x.classList.contains("active")), idx = items.indexOf(a);
    if (cur >= 0 && idx >= 0) fwd = idx > cur;
    axis = nav.classList.contains("hnav") ? "x" : "y";
  }
  setDir(fwd, axis);
  const ds = dset(), el = document.querySelector(seg(u.pathname) === seg(location.pathname) ? ".pt" : ".page-enter");
  release(false);
  if (el) { el.style.setProperty("--tx", ds.navTx); el.style.setProperty("--ty", ds.navTy); el.classList.add("is-leaving"); }
  startBar();
  pending = { el, timer: setTimeout(giveUp, 2500) };
}

// Indikator menu yang meluncur ke item aktif. Dibuat sekali per menu; gaya aktif bawaan dimatikan lewat CSS :has().
export function placeIndicators(animate) {
  document.querySelectorAll(".side-nav, .hnav").forEach((nav) => {
    const act = nav.querySelector("a.active");
    let ind = nav.querySelector(":scope > .nav-ind"), anim = animate;
    if (!ind) {
      if (!act) return;
      ind = document.createElement("i"); ind.className = "nav-ind"; ind.setAttribute("aria-hidden", "true");
      nav.appendChild(ind); anim = false;
    }
    if (!act || !act.offsetWidth) { ind.style.opacity = "0"; ind.dataset.on = ""; return; }
    const jump = !anim || ind.dataset.on !== "1";
    if (jump) ind.style.transition = "none";
    ind.style.width = act.offsetWidth + "px"; ind.style.height = act.offsetHeight + "px";
    ind.style.transform = "translate(" + act.offsetLeft + "px," + act.offsetTop + "px)"; ind.style.opacity = "1";
    if (jump) { void ind.offsetWidth; ind.style.transition = ""; }
    ind.dataset.on = "1";
  });
}
