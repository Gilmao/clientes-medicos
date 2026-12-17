"use client";

import { useState, useTransition } from "react";
import { sincronizarEdadesAction } from "./actions";

export function BotonSincronizar() {
  const [pendiente, iniciar] = useTransition();
  const [mensaje, setMensaje] = useState<string | null>(null);

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        disabled={pendiente}
        onClick={() =>
          iniciar(async () => {
            const { actualizados } = await sincronizarEdadesAction();
            setMensaje(
              actualizados === 0
                ? "Las edades ya estaban al día"
                : `${actualizados} ${actualizados === 1 ? "edad actualizada" : "edades actualizadas"}`,
            );
          })
        }
        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
      >
        {pendiente ? "Sincronizando…" : "Sincronizar edades"}
      </button>
      {mensaje && (
        <span role="status" className="text-sm text-slate-500">
          {mensaje}
        </span>
      )}
    </div>
  );
}
