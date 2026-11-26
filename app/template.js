// template.js dibuat ulang tiap pindah halaman, jadi animasi masuk berjalan setiap navigasi.
export default function Template({ children }) {
  return <div className="page-enter">{children}</div>;
}
