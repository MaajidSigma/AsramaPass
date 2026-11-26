"use client";
import { useEffect, useState } from "react";

export default function Clock({ className = "" }) {
  const [t, setT] = useState("");
  useEffect(() => {
    const f = () =>
      setT(new Date().toLocaleTimeString("id-ID", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit", hour12: false }).replace(".", ":"));
    f();
    const i = setInterval(f, 10000);
    return () => clearInterval(i);
  }, []);
  return <span className={className}>{t || "--:--"}</span>;
}
