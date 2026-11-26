import { STATUS_LABEL } from "@/lib/format";

export default function Badge({ status, late, label }) {
  if (late) return <span className="badge LATE">Terlambat</span>;
  return <span className={`badge ${status}`}>{label || STATUS_LABEL[status] || status}</span>;
}
