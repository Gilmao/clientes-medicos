"use client";

import { useEffect } from "react";

export function BotonesReporte() {
  // Abre el diálogo de impresión apenas carga el reporte.
  useEffect(() => {
    const t = setTimeout(() => window.print(), 300);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="no-print mb-4 flex justify-end gap-2">
      <button
        type="button"
        onClick={() => window.close()}
        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        Cerrar
      </button>
      <button
        type="button"
        onClick={() => window.print()}
        className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
      >
        Imprimir / Guardar PDF
      </button>
    </div>
  );
}
