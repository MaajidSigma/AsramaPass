"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import jsQR from "jsqr";

export default function Scanner() {
  const router = useRouter();
  const video = useRef(null);
  const canvas = useRef(null);
  const [msg, setMsg] = useState("Mengaktifkan kamera...");
  const [live, setLive] = useState(false);

  useEffect(() => {
    let stream;
    let timer;
    let stop = false;

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setMsg("Kamera tidak tersedia. Buka lewat localhost atau HTTPS, atau pakai input NIS manual.");
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (stop) { stream.getTracks().forEach((t) => t.stop()); return; }
        video.current.srcObject = stream;
        await video.current.play();
        setLive(true);
        setMsg("Arahkan QR ke dalam bingkai");
        const tick = () => {
          if (stop) return;
          const v = video.current;
          const c = canvas.current;
          if (v && c && v.videoWidth) {
            c.width = v.videoWidth;
            c.height = v.videoHeight;
            const ctx = c.getContext("2d", { willReadFrequently: true });
            ctx.drawImage(v, 0, 0, c.width, c.height);
            const img = ctx.getImageData(0, 0, c.width, c.height);
            const code = jsQR(img.data, img.width, img.height, { inversionAttempts: "dontInvert" });
            if (code?.data) {
              stop = true;
              setMsg("QR terbaca...");
              try {
                const ac = new (window.AudioContext || window.webkitAudioContext)();
                const o = ac.createOscillator(); const g = ac.createGain();
                o.frequency.value = 880; g.gain.value = 0.08; o.connect(g); g.connect(ac.destination);
                o.start(); o.stop(ac.currentTime + 0.12);
                navigator.vibrate?.(80);
              } catch {}
              router.push(`/satpam/cek?q=${encodeURIComponent(code.data)}`);
              return;
            }
          }
          timer = setTimeout(tick, 200);
        };
        tick();
      } catch {
        setMsg("Izin kamera ditolak atau kamera tidak ditemukan. Pakai input NIS manual.");
      }
    }
    start();
    return () => {
      stop = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [router]);

  return (
    <div className="scanner">
      <video ref={video} playsInline muted className={live ? "on" : ""} />
      <canvas ref={canvas} hidden />
      <div className="frame"><i className="c tl" /><i className="c tr" /><i className="c bl" /><i className="c br" />{live && <b className="scanline" />}</div>
      <p className="scan-msg">{msg}</p>
    </div>
  );
}
