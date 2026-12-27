"use client";
import { useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      className="press rounded-full bg-raised px-5 py-2.5 text-[15px] font-semibold"
      onClick={async () => {
        await navigator.clipboard.writeText(email);
        setDone(true);
        setTimeout(() => setDone(false), 2000);
      }}
    >
      <span aria-live="polite">{done ? "Copied" : "Copy email"}</span>
    </button>
  );
}
