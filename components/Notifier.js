"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Icon from "./Icon";

export default function Notifier({ dark = false }) {
  const router = useRouter();
  const [data, setData] = useState({ items: [], unread: 0 });
  const [open, setOpen] = useState(false);
  const newest = useRef(null);
  const box = useRef(null);

  useEffect(() => {
    let stop = false;
    async function poll() {
      try {
        const r = await fetch("/api/notifications", { cache: "no-store" });
        const j = await r.json();
        if (stop) return;
        setData(j);
        const top = j.items[0]?.id ?? "none";
        if (newest.current !== null && top !== newest.current) router.refresh();
        newest.current = top;
      } catch {}
    }
    poll();
    const a = setInterval(poll, 8000);
    const b = setInterval(() => router.refresh(), 30000);
    return () => { stop = true; clearInterval(a); clearInterval(b); };
  }, [router]);

  useEffect(() => {
    const close = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  async function toggle() {
    const next = !open;
    setOpen(next);
    if (next && data.unread > 0) {
      await fetch("/api/notifications", { method: "POST" });
      setData((d) => ({ ...d, unread: 0 }));
    }
  }

  return (
    <div className="bell" ref={box}>
      <button className={"icon-btn" + (dark ? " dark" : "")} onClick={toggle} aria-label="Notifikasi">
        <Icon name="bell" />
        {data.unread > 0 && <span className="dot pop" key={data.unread}>{data.unread}</span>}
      </button>
      {open && (
        <div className="bell-menu">
          <div className="bell-head">Notifikasi</div>
          {data.items.length === 0 && <p className="muted pad">Belum ada notifikasi.</p>}
          {data.items.map((n) => (
            <Link key={n.id} href={n.href || "#"} onClick={() => setOpen(false)} className={"bell-item" + (n.read ? "" : " unread")}>
              {n.message}
              <small>{new Date(n.createdAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta", hour12: false, day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</small>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
