"use server";

import bcrypt from "bcryptjs";
import crypto from "crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { createSession, destroySession, requireUser } from "@/lib/auth";
import { HOME, ROLE_LABEL, TYPES, parseWIB, fmt, remaining } from "@/lib/format";
import { notify } from "@/lib/notify";
import { quotaInfo } from "@/lib/quota";

const str = (fd, k) => String(fd.get(k) ?? "").trim();
const norm = (s) => s.toLowerCase().replace(/\s+/g, " ").trim();
const ok = (path, msg) => redirect(`${path}?ok=${encodeURIComponent(msg)}`);

async function currentTenant() {
  return db.tenant.findUnique({ where: { subdomain: process.env.DEFAULT_TENANT || "demo" } });
}

/* ---------- AUTH ---------- */

export async function loginAction(_prev, formData) {
  const role = str(formData, "role");
  const loginId = str(formData, "loginId");
  const password = String(formData.get("password") ?? "");
  const remember = formData.get("remember") === "on";
  const tenant = await currentTenant();
  const user = tenant && (await db.user.findFirst({ where: { tenantId: tenant.id, loginId } }));
  const valid = user && (await bcrypt.compare(password, user.passwordHash));
  if (!valid) return { error: "NIS/ID atau password salah." };
  if (user.role !== role) return { error: `Akun ini bukan akun ${ROLE_LABEL[role] ?? "yang dipilih"}. Pilih tab ${ROLE_LABEL[user.role]}.` };
  await createSession(user, remember);
  redirect(HOME[user.role]);
}

export async function logoutAction() {
  destroySession();
  redirect("/login");
}

// Siswa hanya mengisi NIS + nama + password. Nomor WA orang tua diambil dari data sekolah (Roster).
export async function registerAction(_prev, formData) {
  const role = str(formData, "role");
  const nis = str(formData, "nis");
  const fullName = norm(str(formData, "fullName"));
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (role !== "SISWA") return { error: "Akun wali asrama dan satpam dibuat oleh admin sekolah." };
  if (!nis || !fullName || !password) return { error: "Semua kolom wajib diisi." };
  if (password.length < 6) return { error: "Password minimal 6 karakter." };
  if (password !== confirm) return { error: "Konfirmasi password tidak sama." };

  const tenant = await currentTenant();
  if (!tenant) return { error: "Sekolah belum disiapkan. Jalankan: npm run setup" };

  const roster = await db.roster.findUnique({
    where: { tenantId_nis: { tenantId: tenant.id, nis } },
    include: { user: true },
  });
  if (!roster || norm(roster.fullName) !== fullName) {
    return { error: "NIS atau nama tidak cocok dengan data sekolah." };
  }
  if (roster.user) return { error: "Akun untuk NIS ini sudah dibuat. Hubungi wali asrama jika lupa password." };

  await db.user.create({
    data: {
      tenantId: tenant.id, role: "SISWA", name: roster.fullName, loginId: nis,
      passwordHash: await bcrypt.hash(password, 10), rosterId: roster.id,
    },
  });
  redirect("/login?registered=1");
}

/* ---------- SISWA ---------- */

export async function createPermitAction(_prev, formData) {
  const user = await requireUser("SISWA");
  const type = str(formData, "type");
  const category = str(formData, "category");
  const reason = str(formData, "reason");
  const destination = str(formData, "destination");
  const plannedOut = parseWIB(str(formData, "plannedOut"));
  const plannedReturn = parseWIB(str(formData, "plannedReturn"));

  if (!TYPES.includes(type)) return { error: "Pilih jenis izin." };
  if (!category || reason.length < 5 || !destination) return { error: "Lengkapi kategori, tujuan, dan alasan (min. 5 huruf)." };
  if (!plannedOut || !plannedReturn) return { error: "Isi rencana keluar dan rencana kembali." };
  if (plannedReturn <= plannedOut) return { error: "Rencana kembali harus setelah rencana keluar." };
  if (formData.get("agree") !== "on") return { error: "Centang pernyataan bahwa alasanmu benar." };

  const active = await db.permit.findFirst({ where: { studentId: user.id, status: { in: ["PENDING", "APPROVED", "OUT"] } } });
  if (active) return { error: "Kamu masih punya izin yang berjalan." };
  const q = await quotaInfo(user);
  if (q.left <= 0) return { error: `Kuota izin bulan ini (${q.quota}) sudah habis.` };

  const p = await db.permit.create({
    data: { tenantId: user.tenantId, studentId: user.id, type, category, reason, destination, plannedOut, plannedReturn },
  });
  await notify({
    tenantId: user.tenantId, toRole: "WALI",
    message: `${user.name} mengajukan izin ${type.toLowerCase()}: ${category}.`,
    href: `/wali/izin/${p.id}`,
  });
  ok("/siswa/status", "Pengajuan terkirim ke wali asrama");
}

/* ---------- WALI ASRAMA ---------- */

export async function decideAction(formData) {
  const wali = await requireUser("WALI");
  const id = str(formData, "permitId");
  const decision = str(formData, "decision");
  const note = str(formData, "note");
  const ret = parseWIB(str(formData, "expectedReturn"));

  const p = await db.permit.findFirst({
    where: { id, tenantId: wali.tenantId, status: "PENDING" },
    include: { student: true },
  });
  if (!p) redirect("/wali/pengajuan");

  const back = (m) => redirect(`/wali/izin/${id}?error=${encodeURIComponent(m)}`);

  if (decision === "APPROVE") {
    if (!ret) back("Tentukan jadwal kembali ke asrama.");
    if (ret <= new Date()) back("Jadwal kembali harus di masa depan.");
    await db.permit.update({
      where: { id },
      data: { status: "APPROVED", waliNote: note || null, expectedReturn: ret, approvedById: wali.id, decidedAt: new Date() },
    });
    await notify({ tenantId: wali.tenantId, toRole: "SATPAM", message: `Izin disetujui: ${p.student.name}. Harus kembali sebelum ${fmt(ret)}.`, href: "/satpam" });
    await notify({ tenantId: wali.tenantId, toUserId: p.studentId, message: `Izinmu disetujui. Kembali sebelum ${fmt(ret)}. Kamu boleh mengambil HP.`, href: "/siswa/status" });
    revalidatePath("/wali", "layout");
    ok("/wali/pengajuan", `Izin ${p.student.name} disetujui`);
  } else {
    await db.permit.update({
      where: { id },
      data: { status: "REJECTED", waliNote: note || null, approvedById: wali.id, decidedAt: new Date() },
    });
    await notify({ tenantId: wali.tenantId, toUserId: p.studentId, message: `Izinmu ditolak.${note ? " Catatan: " + note : ""}`, href: "/siswa/status" });
    revalidatePath("/wali", "layout");
    ok("/wali/pengajuan", `Izin ${p.student.name} ditolak`);
  }
}

/* ---------- SATPAM ---------- */

export async function markOutAction(formData) {
  const guard = await requireUser("SATPAM");
  const id = str(formData, "permitId");
  const p = await db.permit.findFirst({ where: { id, tenantId: guard.tenantId, status: "APPROVED" }, include: { student: true } });
  if (!p) redirect("/satpam");
  await db.permit.update({ where: { id }, data: { status: "OUT", outAt: new Date() } });
  await db.gateLog.create({ data: { tenantId: guard.tenantId, permitId: id, studentId: p.studentId, guardId: guard.id, type: "OUT" } });
  await notify({ tenantId: guard.tenantId, toRole: "WALI", message: `${p.student.name} keluar gerbang. Batas kembali ${fmt(p.expectedReturn)}.`, href: `/wali/izin/${id}` });
  ok("/satpam", `${p.student.name} tercatat KELUAR`);
}

export async function markInAction(formData) {
  const guard = await requireUser("SATPAM");
  const id = str(formData, "permitId");
  const p = await db.permit.findFirst({ where: { id, tenantId: guard.tenantId, status: "OUT" }, include: { student: true } });
  if (!p) redirect("/satpam");
  const now = new Date();
  const r = remaining(p.expectedReturn, now);
  await db.permit.update({ where: { id }, data: { status: "RETURNED", returnedAt: now } });
  await db.gateLog.create({
    data: { tenantId: guard.tenantId, permitId: id, studentId: p.studentId, guardId: guard.id, type: "IN", note: r?.late ? `Terlambat ${r.minutes} menit` : "Tepat waktu" },
  });
  await notify({
    tenantId: guard.tenantId, toRole: "WALI",
    message: r?.late ? `${p.student.name} sudah kembali, TERLAMBAT ${r.minutes} menit.` : `${p.student.name} sudah kembali tepat waktu.`,
    href: `/wali/izin/${id}`,
  });
  ok("/satpam", `${p.student.name} tercatat KEMBALI`);
}

// Satpam melapor ke wali asrama bahwa siswa belum kembali melewati batas.
export async function reportLateAction(formData) {
  const guard = await requireUser("SATPAM");
  const id = str(formData, "permitId");
  const p = await db.permit.findFirst({ where: { id, tenantId: guard.tenantId, status: "OUT" }, include: { student: true } });
  if (!p) redirect("/satpam");
  const r = remaining(p.expectedReturn);
  await db.permit.update({ where: { id }, data: { lateNotified: true } });
  await notify({
    tenantId: guard.tenantId, toRole: "WALI",
    message: `Laporan satpam: ${p.student.name} belum kembali${r?.late ? ", terlambat " + r.minutes + " menit" : ""}.`,
    href: `/wali/izin/${id}`,
  });
  ok("/satpam", "Laporan terkirim ke wali asrama");
}

// Siswa tanpa izin sah mencoba lewat gerbang.
export async function deniedAction(formData) {
  const guard = await requireUser("SATPAM");
  const studentId = str(formData, "studentId");
  const violation = str(formData, "kind") === "violation";
  const s = await db.user.findFirst({ where: { id: studentId, tenantId: guard.tenantId } });
  if (!s) redirect("/satpam");
  await db.gateLog.create({
    data: { tenantId: guard.tenantId, studentId: s.id, guardId: guard.id, type: violation ? "VIOLATION" : "DENIED", note: "Mencoba keluar tanpa izin aktif" },
  });
  await notify({
    tenantId: guard.tenantId, toRole: "WALI",
    message: violation
      ? `PELANGGARAN: ${s.name} mencoba keluar tanpa izin yang sah (dicatat satpam).`
      : `Satpam butuh konfirmasimu: ${s.name} mencoba keluar tanpa izin aktif.`,
    href: "/wali/keluar",
  });
  ok("/satpam", violation ? "Pelanggaran dicatat, wali asrama diberi tahu" : "Wali asrama sudah diberi tahu");
}

/* ---------- AKUN & PENGATURAN ---------- */

export async function changePasswordAction(_prev, formData) {
  const user = await requireUser();
  const cur = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const conf = String(formData.get("confirm") ?? "");
  if (!(await bcrypt.compare(cur, user.passwordHash))) return { error: "Password saat ini salah." };
  if (next.length < 6) return { error: "Password baru minimal 6 karakter." };
  if (next !== conf) return { error: "Konfirmasi password tidak sama." };
  if (next === cur) return { error: "Password baru harus berbeda dari yang lama." };
  await db.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(next, 10) } });
  return { ok: "Password berhasil diperbarui." };
}

export async function updateSettingsAction(_prev, formData) {
  const wali = await requireUser("WALI");
  const curfew = str(formData, "curfewTime");
  const quota = parseInt(str(formData, "monthlyQuota"), 10);
  const announcement = str(formData, "announcement").slice(0, 300);
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(curfew)) return { error: "Format jam malam tidak valid." };
  if (!Number.isInteger(quota) || quota < 1 || quota > 10) return { error: "Kuota izin harus 1 sampai 10 per bulan." };
  await db.tenant.update({ where: { id: wali.tenantId }, data: { curfewTime: curfew, monthlyQuota: quota, announcement: announcement || null } });
  revalidatePath("/", "layout");
  return { ok: "Pengaturan disimpan. Siswa langsung melihat perubahannya." };
}

// Wali asrama membuat password sementara untuk siswa yang lupa password.
export async function resetPasswordAction(_prev, formData) {
  const wali = await requireUser("WALI");
  const id = str(formData, "studentId");
  const s = await db.user.findFirst({ where: { id, tenantId: wali.tenantId, role: "SISWA" } });
  if (!s) return { error: "Siswa tidak ditemukan." };
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  const temp = Array.from(crypto.randomBytes(8), (b) => alphabet[b % alphabet.length]).join("");
  await db.user.update({ where: { id: s.id }, data: { passwordHash: await bcrypt.hash(temp, 10) } });
  return { temp, name: s.name };
}
