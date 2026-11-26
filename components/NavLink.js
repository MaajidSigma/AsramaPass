"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLink({ href, exact = false, className = "", children }) {
  const p = usePathname();
  const on = exact ? p === href : p === href || p.startsWith(href + "/");
  return (
    <Link href={href} className={`${className}${on ? " active" : ""}`}>
      {children}
    </Link>
  );
}
