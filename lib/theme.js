// Dipakai di komponen client saja.
export function getTheme() {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}
export function setTheme(t) {
  const el = document.documentElement;
  el.classList.add("theme-anim");
  el.dataset.theme = t;
  try { localStorage.setItem("ap-theme", t); } catch {}
  setTimeout(() => el.classList.remove("theme-anim"), 450);
  window.dispatchEvent(new Event("ap-theme"));
}
export function toggleTheme() {
  setTheme(getTheme() === "dark" ? "light" : "dark");
}
