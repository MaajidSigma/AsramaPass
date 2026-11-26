"use client";
import { useEffect, useState } from "react";
import { getTheme, toggleTheme } from "@/lib/theme";
import Icon from "./Icon";

export default function ThemeToggle({ className = "" }) {
  const [t, setT] = useState("light");
  useEffect(() => {
    const sync = () => setT(getTheme());
    sync();
    window.addEventListener("ap-theme", sync);
    return () => window.removeEventListener("ap-theme", sync);
  }, []);
  return (
    <button type="button" className={"icon-btn theme-btn " + className} onClick={toggleTheme} aria-label="Ganti tema terang atau gelap" title={t === "dark" ? "Mode terang" : "Mode gelap"}>
      <span className={"ti sun" + (t === "dark" ? " on" : "")}><Icon name="sun" /></span>
      <span className={"ti moon" + (t === "light" ? " on" : "")}><Icon name="moon" /></span>
    </button>
  );
}
