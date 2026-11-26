import crypto from "crypto";
import QRCode from "qrcode";

// Tiket QR bertanda tangan (HMAC). Isinya: id izin + tanda tangan, jadi tidak bisa ditebak/dipalsukan.
// Status izin (disetujui/keluar/selesai) selalu dicek ulang ke database saat dipindai.
const sig = (pid) =>
  crypto.createHmac("sha256", process.env.SESSION_SECRET).update("ticket:" + pid).digest("base64url").slice(0, 22);

export const signTicket = (pid) => `AP.${pid}.${sig(pid)}`;

export function verifyTicket(token) {
  const m = /^AP\.([A-Za-z0-9]+)\.([A-Za-z0-9_-]{22})$/.exec(String(token).trim());
  if (!m) return null;
  const a = Buffer.from(sig(m[1]));
  const b = Buffer.from(m[2]);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return m[1];
}

export function qrSvg(text) {
  return QRCode.toString(text, {
    type: "svg",
    margin: 0,
    errorCorrectionLevel: "M",
    color: { dark: "#0F172A", light: "#ffffff00" },
  });
}
