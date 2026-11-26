"use client";
import { useEffect, useState } from "react";
import Icon from "./Icon";

export default function Toast({ message }) {
  const [show, setShow] = useState(Boolean(message));
  useEffect(() => {
    if (!message) return;
    setShow(true);
    window.history.replaceState(null, "", window.location.pathname);
    const t = setTimeout(() => setShow(false), 3800);
    return () => clearTimeout(t);
  }, [message]);
  if (!message) return null;
  return (
    <div className={"toast " + (show ? "in" : "out")} role="status">
      <span className="toast-ico"><Icon name="check" size={14} /></span>
      {message}
    </div>
  );
}
