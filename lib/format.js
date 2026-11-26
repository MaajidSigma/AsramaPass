export const HOME = { SISWA: "/siswa", WALI: "/wali", SATPAM: "/satpam" };
export const ROLE_LABEL = { SISWA: "Siswa", WALI: "Wali Asrama", SATPAM: "Satpam" };

export const STATUS_LABEL = {
  PENDING: "Menunggu",
  APPROVED: "Disetujui",
  REJECTED: "Ditolak",
  OUT: "Sedang di luar",
  RETURNED: "Sudah kembali",
};

export const TYPES = ["Pulang", "Keluar", "Menginap"];
export const CATEGORIES = ["Keluarga sakit", "Acara keluarga", "Berobat", "Urusan sekolah", "Lainnya"];

const TZ = "Asia/Jakarta";

export function fmt(d) {
  if (!d) return "-";
  return new Date(d).toLocaleString("id-ID", { timeZone: TZ, day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: false }).replace(".", ":");
}
export function fmtTime(d) {
  if (!d) return "-";
  return new Date(d).toLocaleTimeString("id-ID", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false }).replace(".", ":");
}
export function fmtDate(d) {
  if (!d) return "-";
  return new Date(d).toLocaleDateString("id-ID", { timeZone: TZ, day: "numeric", month: "short", year: "numeric" });
}
export function fmtLong(d) {
  return new Date(d).toLocaleDateString("id-ID", { timeZone: TZ, weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

export function wibParts(d = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(d);
  const o = {};
  parts.forEach((p) => (o[p.type] = p.value));
  return o;
}
export const dayKey = (d) => { const p = wibParts(new Date(d)); return `${p.year}-${p.month}-${p.day}`; };
export function greeting() {
  const h = Number(wibParts().hour) % 24;
  return h < 11 ? "Selamat pagi" : h < 15 ? "Selamat siang" : h < 18 ? "Selamat sore" : "Selamat malam";
}
// Nilai awal untuk <input type="datetime-local"> (WIB)
export function toLocalInput(d) {
  if (!d) return "";
  const p = wibParts(new Date(d));
  return `${p.year}-${p.month}-${p.day}T${p.hour === "24" ? "00" : p.hour}:${p.minute}`;
}

// Nilai <input type="datetime-local"> dianggap WIB (UTC+7), apa pun zona waktu server.
export function parseWIB(v) {
  if (!v) return null;
  const d = new Date(`${v}:00+07:00`);
  return isNaN(d.getTime()) ? null : d;
}

export function initials(name) {
  return String(name).split(/\s+/).filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join("");
}
export function toWaNumber(phone) {
  let n = String(phone).replace(/\D/g, "");
  if (n.startsWith("0")) n = "62" + n.slice(1);
  else if (n.startsWith("8")) n = "62" + n;
  return n;
}
export function maskPhone(phone) {
  const n = String(phone).replace(/\D/g, "");
  return n.length < 7 ? "****" : n.slice(0, 4) + "****" + n.slice(-2);
}
export function waLink(phone, text) {
  return `https://wa.me/${toWaNumber(phone)}?text=${encodeURIComponent(text)}`;
}
export function parentMessage(name, reason) {
  return `Assalamu'alaikum Bapak/Ibu, mengonfirmasi apakah benar ananda ${name} mengajukan izin pulang karena ${reason}?`;
}

function fmtDur(m) {
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return h ? `${h}j ${mm}m` : `${mm} menit`;
}
export function remaining(expected, now = new Date()) {
  if (!expected) return null;
  const diff = Math.round((new Date(expected).getTime() - now.getTime()) / 60000);
  if (diff < 0) return { late: true, minutes: -diff, text: `Terlambat ${fmtDur(-diff)}` };
  return { late: false, minutes: diff, text: `Sisa ${fmtDur(diff)}` };
}
