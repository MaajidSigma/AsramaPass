import { initials } from "@/lib/format";

const COLORS = ["#2563EB", "#10B981", "#F59E0B", "#8B5CF6", "#F43F5E", "#0EA5E9"];

export default function Avatar({ name, size = 40 }) {
  let h = 0;
  for (const c of String(name)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return (
    <span className="avatar" style={{ width: size, height: size, background: COLORS[h % COLORS.length], fontSize: Math.round(size * 0.38) }}>
      {initials(name)}
    </span>
  );
}
