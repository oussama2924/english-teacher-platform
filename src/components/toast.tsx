"use client";

import { CheckCircle2, X, AlertCircle } from "lucide-react";
import { useEffect, useState } from "react";

export function Toast({
  message,
  tone = "success",
}: {
  message: string;
  tone?: "success" | "error";
}) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setVisible(false), 5000);
    return () => window.clearTimeout(timer);
  }, [message]);

  if (!visible) return null;
  const Icon = tone === "success" ? CheckCircle2 : AlertCircle;

  return (
    <div
      role="status"
      className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 border bg-white px-4 py-3 shadow-lg ${tone === "success" ? "border-teal-200" : "border-red-200"}`}
    >
      <Icon
        size={18}
        className={tone === "success" ? "text-teal-700" : "text-red-700"}
      />
      <p className="text-sm leading-6 text-stone-800">{message}</p>
      <button
        type="button"
        onClick={() => setVisible(false)}
        className="ml-1 text-stone-400 hover:text-stone-700"
        aria-label="Dismiss"
      >
        <X size={16} />
      </button>
    </div>
  );
}
