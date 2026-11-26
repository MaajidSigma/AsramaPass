import "./globals.css";
import Ripple from "@/components/Ripple";
import GridBackground from "@/components/GridBackground";
import FX from "@/components/FX";
import NavFX from "@/components/NavFX";

export const metadata = { title: "AsramaPass", description: "E-perizinan asrama" };

// Pasang tema sebelum halaman tampil, supaya tidak berkedip.
const themeScript = `(function(){try{var t=localStorage.getItem('ap-theme');if(!t){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='light'}})()`;

export default function RootLayout({ children }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>
        <GridBackground />
        <FX />
        <NavFX />
        {children}
        <Ripple />
      </body>
    </html>
  );
}
