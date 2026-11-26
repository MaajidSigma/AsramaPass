// Impor data dasar siswa dari data/siswa.csv
// Format: nis,nama,kelas,kamar,wa_ortu  (baris pertama = header)
const fs = require("fs");
const path = require("path");
const { PrismaClient } = require("@prisma/client");
const db = new PrismaClient();

async function main() {
  const tenant = await db.tenant.findUnique({ where: { subdomain: process.env.DEFAULT_TENANT || "demo" } });
  if (!tenant) throw new Error("Tenant belum ada. Jalankan: npm run setup");
  const file = path.join(__dirname, "..", "data", "siswa.csv");
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/).filter((l) => l.trim());
  let n = 0;
  for (const line of lines.slice(1)) {
    const [nis, fullName, kelas, kamar, parentPhone] = line.split(",").map((s) => s.trim());
    if (!nis || !fullName || !parentPhone) { console.log("Lewati baris tidak lengkap:", line); continue; }
    await db.roster.upsert({
      where: { tenantId_nis: { tenantId: tenant.id, nis } },
      update: { fullName, kelas, kamar, parentPhone },
      create: { tenantId: tenant.id, nis, fullName, kelas, kamar, parentPhone },
    });
    n++;
  }
  console.log(`${n} siswa diimpor.`);
}
main().finally(() => db.$disconnect());
