// Data DEMO untuk presentasi/uji tampilan: membuat akun siswa (password: siswa123) + beberapa izin.
// Jalankan setelah `npm run setup`:  npm run seed:demo
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const db = new PrismaClient();
const H = 3600 * 1000;

async function main() {
  const tenant = await db.tenant.findUnique({ where: { subdomain: process.env.DEFAULT_TENANT || "demo" } });
  if (!tenant) throw new Error("Jalankan npm run setup dulu.");
  const wali = await db.user.findFirst({ where: { tenantId: tenant.id, role: "WALI" } });
  const hash = await bcrypt.hash("siswa123", 10);
  const roster = await db.roster.findMany({ where: { tenantId: tenant.id }, orderBy: { nis: "asc" } });

  const users = {};
  for (const r of roster) {
    users[r.nis] = await db.user.upsert({
      where: { tenantId_loginId: { tenantId: tenant.id, loginId: r.nis } },
      update: {},
      create: { tenantId: tenant.id, role: "SISWA", name: r.fullName, loginId: r.nis, passwordHash: hash, rosterId: r.id },
    });
  }
  await db.permit.deleteMany({ where: { tenantId: tenant.id } });

  const now = Date.now();
  const mk = (nis, data) =>
    db.permit.create({
      data: { tenantId: tenant.id, studentId: users[nis].id, destination: "Rumah", ...data },
    });
  const approver = { approvedById: wali.id };

  // Menunggu keputusan
  await mk("22231002", { type: "Pulang", category: "Keluarga sakit", reason: "Nenek sedang dirawat di rumah sakit dan keluarga meminta saya pulang.", destination: "RSUD, Bogor", plannedOut: new Date(now + 2 * H), plannedReturn: new Date(now + 26 * H) });
  await mk("22231003", { type: "Keluar", category: "Berobat", reason: "Kontrol gigi ke dokter sesuai jadwal.", destination: "Klinik Sehat", plannedOut: new Date(now + 3 * H), plannedReturn: new Date(now + 7 * H) });
  await mk("22231004", { type: "Menginap", category: "Acara keluarga", reason: "Pernikahan sepupu di Depok.", destination: "Depok", plannedOut: new Date(now + 20 * H), plannedReturn: new Date(now + 70 * H) });
  // Disetujui, belum keluar
  await mk("22231001", { type: "Pulang", category: "Acara keluarga", reason: "Acara syukuran keluarga.", status: "APPROVED", waliNote: "Silakan, hati-hati di jalan", expectedReturn: new Date(now + 30 * H), decidedAt: new Date(now - H), plannedOut: new Date(now), plannedReturn: new Date(now + 30 * H), ...approver });
  // Sedang di luar (tepat waktu) dan terlambat
  await mk("22231005", { type: "Keluar", category: "Urusan sekolah", reason: "Membeli perlengkapan praktikum.", destination: "Toko komputer", status: "OUT", waliNote: "Silakan", expectedReturn: new Date(now + 2 * H), outAt: new Date(now - 2 * H), decidedAt: new Date(now - 3 * H), ...approver });
  await mk("22231006", { type: "Keluar", category: "Berobat", reason: "Periksa mata.", destination: "Optik", status: "OUT", waliNote: "Silakan", expectedReturn: new Date(now - 1 * H), outAt: new Date(now - 4 * H), decidedAt: new Date(now - 5 * H), ...approver });
  // Selesai / ditolak
  await mk("22231007", { type: "Pulang", category: "Keluarga sakit", reason: "Ayah sakit.", status: "RETURNED", waliNote: "Silakan", expectedReturn: new Date(now - 20 * H), outAt: new Date(now - 48 * H), returnedAt: new Date(now - 21 * H), decidedAt: new Date(now - 49 * H), ...approver });
  await mk("22231008", { type: "Keluar", category: "Lainnya", reason: "Mau jalan-jalan ke mall.", status: "REJECTED", waliNote: "Belum waktunya keluar", decidedAt: new Date(now - 6 * H), ...approver });
  console.log("Data demo dibuat. Login siswa: 22231001 / siswa123 (dst. sampai 22231008)");
}
main().finally(() => db.$disconnect());
