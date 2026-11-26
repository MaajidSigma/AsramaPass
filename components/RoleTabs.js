"use client";

export const ROLES = [["SISWA", "Siswa"], ["WALI", "Wali Asrama"], ["SATPAM", "Satpam"]];

export default function RoleTabs({ value, onChange }) {
  const i = ROLES.findIndex((r) => r[0] === value);
  return (
    <div className="tabs" role="tablist">
      <span className="thumb" style={{ transform: `translateX(${i * 100}%)` }} />
      {ROLES.map(([k, l]) => (
        <button type="button" role="tab" aria-selected={k === value} key={k} className={k === value ? "on" : ""} onClick={() => onChange(k)}>
          {l}
        </button>
      ))}
    </div>
  );
}
