const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const db = new PrismaClient();

async function main() {
  const sub = process.env.DEFAULT_TENANT || "demo";
  const tenant = await db.tenant.upsert({
    where: { subdomain: sub },
    update: {},
    create: { name: "Sekolah Demo", subdomain: sub, curfewTime: "22:00", monthlyQuota: 2 },
  });

  const staff = [
    { loginId: "wali", name: "Ust. Fauzi", role: "WALI", password: "wali123", phone: "081200009999" },
    { loginId: "satpam", name: "Pak Ade", role: "SATPAM", password: "satpam123" },
  ];
  for (const s of staff) {
    await db.user.upsert({
      where: { tenantId_loginId: { tenantId: tenant.id, loginId: s.loginId } },
      update: {},
      create: {
        tenantId: tenant.id, loginId: s.loginId, name: s.name, role: s.role, phone: s.phone || null,
        passwordHash: await bcrypt.hash(s.password, 10),
      },
    });
  }

  // Contoh data siswa (GANTI dengan data asli lewat data/siswa.csv + npm run import:siswa)
  const roster = [
    ["22231001", "Maajid Pratama", "XI SIJA 1", "A-12", "081200000001"],
    ["22231002", "Bagas Saputra", "XI SIJA 1", "A-13", "081200000002"],
    ["22231003", "Rafli Hidayat", "XI SIJA 2", "B-04", "081200000003"],
    ["22231004", "Dimas Anggara", "XI SIJA 2", "B-05", "081200000004"],
    ["22231005", "Fikri Ramadhan", "X SIJA 1", "C-01", "081200000005"],
    ["22231006", "Naufal Hakim", "X SIJA 1", "C-02", "081200000006"],
    ["22231007", "Zidan Maulana", "XII SIJA 1", "A-03", "081200000007"],
    ["22231008", "Hanif Abdillah", "XII SIJA 2", "A-04", "081200000008"],
  ];
  for (const [nis, fullName, kelas, kamar, parentPhone] of roster) {
    await db.roster.upsert({
      where: { tenantId_nis: { tenantId: tenant.id, nis } },
      update: { fullName, kelas, kamar, parentPhone },
      create: { tenantId: tenant.id, nis, fullName, kelas, kamar, parentPhone },
    });
  }
  console.log("Seed selesai. Wali: wali / wali123 | Satpam: satpam / satpam123");
}

main().finally(() => db.$disconnect());
