"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

export function QrPassCanvas({
  qrToken,
  label = "Scan at Desk",
  size = 160,
}: {
  qrToken: string;
  label?: string;
  size?: number;
}) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const payload = JSON.stringify({ v: 1, ref: qrToken });
    QRCode.toDataURL(payload, {
      width: size * 2,
      margin: 1,
      color: { dark: "#040814", light: "#FFFFFF" },
    }).then((url) => {
      if (active) setDataUrl(url);
    });
    return () => {
      active = false;
    };
  }, [qrToken, size]);

  return (
    <div className="inline-flex flex-col items-center rounded-xl border border-cyan-500/30 bg-white p-3">
      {dataUrl ? (
        <img
          src={dataUrl}
          alt={label}
          width={size}
          height={size}
          className="rounded-md"
        />
      ) : (
        <div
          style={{ width: size, height: size }}
          className="animate-pulse rounded-md bg-slate-200"
        />
      )}
      <span className="mt-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-800">
        {label}
      </span>
    </div>
  );
}
