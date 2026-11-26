import { requireUser } from "@/lib/auth";
import SiswaHeader from "@/components/SiswaHeader";

export default async function SiswaLayout({ children }) {
  const user = await requireUser("SISWA");
  return (
    <>
      <SiswaHeader user={user} />
      <main className="container">{children}</main>
    </>
  );
}
