"use client";
import { useState } from "react";
import Badge from "./Badge";
import Icon from "./Icon";

const TABS = [["ALL", "Semua"], ["PENDING", "Menunggu"], ["ACTIVE", "Berjalan"], ["RETURNED", "Selesai"], ["REJECTED", "Ditolak"]];
const match = (tab, s) => tab === "ALL" || (tab === "ACTIVE" ? ["APPROVED", "OUT"].includes(s) : s === tab);

export default function HistoryList({ items }) {
  const [tab, setTab] = useState("ALL");
  const [q, setQ] = useState("");
  const list = items.filter((it) => match(tab, it.status) && it.text.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="stack">
      <div className="between wrap">
        <div className="seg-tabs">
          {TABS.map(([k, l]) => (
            <button key={k} type="button" className={tab === k ? "on" : ""} onClick={() => setTab(k)}>
              {l}<em>{items.filter((it) => match(k, it.status)).length}</em>
            </button>
          ))}
        </div>
        <div className="search"><Icon name="search" size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari riwayat" /></div>
      </div>
      <div className="card">
        {list.length === 0 && <p className="muted center pad">Tidak ada izin untuk filter ini.</p>}
        <div className="stagger" key={tab + q}>
          {list.map((p) => (
            <div className="row" key={p.id}>
              <div><strong>{p.type} · {p.category}</strong><small>{p.when} · {p.destination}{p.note ? ` · "${p.note}"` : ""}</small></div>
              <Badge status={p.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
