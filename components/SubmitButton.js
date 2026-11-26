"use client";
import { useFormStatus } from "react-dom";

export default function SubmitButton({ children, className = "btn primary", disabled = false, name, value }) {
  const { pending } = useFormStatus();
  return (
    <button className={className} disabled={pending || disabled} name={name} value={value}>
      {pending ? (<><span className="spin" />Memproses...</>) : children}
    </button>
  );
}
