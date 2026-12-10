"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useT } from "@/i18n/client";

export function SettingsForm(initial: { dailyHours: number }) {
  const router = useRouter();
  const t = useT();
  const [v, setV] = useState(initial);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="card space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const res = await fetch("/api/settings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
        const data = await res.json();
        setBusy(false);
        setMsg(res.ok ? { ok: true, text: data.summary?.message ?? t("Guardado. Plano atualizado.", "Saved. Plan updated.") } : { ok: false, text: data.error });
        router.refresh();
      }}
    >
      <div>
        <label className="label" htmlFor="dh">{t("Máximo de horas de estudo por dia", "Maximum study hours per day")}</label>
        <input id="dh" type="number" min={0.5} max={16} step={0.5} className="input" value={v.dailyHours} onChange={(e) => setV({ ...v, dailyHours: Number(e.target.value) })} />
      </div>
      <p className="text-xs text-slate-500">
        {t(
          "O plano usa até este número de horas em cada dia. Nos dias de exame desconta-se o tempo do próprio exame.",
          "The plan uses up to this many hours each day. On exam days, the exam itself is subtracted.",
        )}
      </p>
      {msg && <p className={`text-sm ${msg.ok ? "text-green-700" : "text-red-700"}`}>{msg.text}</p>}
      <button className="btn" disabled={busy}>{busy ? t("A guardar…", "Saving…") : t("Guardar", "Save")}</button>
    </form>
  );
}
