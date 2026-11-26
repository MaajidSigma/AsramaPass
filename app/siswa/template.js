import PageTransition from "@/components/PageTransition";

// Dibuat ulang tiap pindah halaman di area ini, jadi konten baru selalu masuk dengan animasi.
export default function Template({ children }) {
  return <PageTransition>{children}</PageTransition>;
}
