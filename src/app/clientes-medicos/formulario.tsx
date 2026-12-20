"use client";

import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import type { Errores, EstadoFormulario, Valores } from "@/lib/validaciones";

/**
 * Estado y validación en vivo de un formulario de alta/edición.
 * Cada campo se valida al salir de él y mientras se corrige; al enviar se validan todos.
 * Los errores del servidor (ej. carnet repetido) se muestran hasta que se edita ese campo.
 */
export function useFormulario<C extends string>(
  reglas: Record<C, (v: string) => string | null>,
  iniciales: Valores<C>,
  estado: EstadoFormulario<C>,
) {
  const campos = Object.keys(reglas) as C[];
  const [valores, setValores] = useState<Valores<C>>(iniciales);
  const [tocados, setTocados] = useState<Set<C>>(new Set());
  const [editados, setEditados] = useState<Set<C>>(new Set());

  const error = (campo: C): string | undefined => {
    if (tocados.has(campo)) {
      const local = reglas[campo](valores[campo]);
      if (local) return local;
    }
    return editados.has(campo) ? undefined : estado.errores?.[campo];
  };

  return {
    valores,
    error,
    cambiar(campo: C, valor: string) {
      setValores((v) => ({ ...v, [campo]: valor }));
      setEditados((e) => new Set(e).add(campo));
    },
    tocar(campo: C) {
      setTocados((t) => new Set(t).add(campo));
    },
    alEnviar(e: FormEvent<HTMLFormElement>) {
      setTocados(new Set(campos));
      setEditados(new Set());
      const errores: Errores<C> = {};
      for (const c of campos) {
        const err = reglas[c](valores[c]);
        if (err) errores[c] = err;
      }
      const primero = campos.find((c) => errores[c]);
      if (primero) {
        e.preventDefault();
        document.getElementById(primero)?.focus();
      }
    },
  };
}

export const claseInput =
  "w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 aria-[invalid=true]:border-red-400 aria-[invalid=true]:focus:ring-red-500/20 border-slate-300 focus:border-teal-600 focus:ring-teal-600/20";

export function Campo({
  id,
  etiqueta,
  error,
  ayuda,
  children,
}: {
  id: string;
  etiqueta: string;
  error?: string;
  ayuda?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">
        {etiqueta}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      ) : (
        ayuda && <p className="mt-1 text-xs text-slate-500">{ayuda}</p>
      )}
    </div>
  );
}

/** Props de accesibilidad comunes para un input con su mensaje de error. */
export function propsError(id: string, error?: string) {
  return { id, name: id, "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-error` : undefined };
}

export function PieFormulario({ enviando, volverA, error }: { enviando: boolean; volverA: string; error?: string }) {
  return (
    <>
      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2 border-t border-slate-200 pt-5">
        <Link
          href={volverA}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancelar
        </Link>
        <button
          type="submit"
          disabled={enviando}
          className="rounded-lg bg-teal-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
        >
          {enviando ? "Guardando…" : "Guardar"}
        </button>
      </div>
    </>
  );
}

/** Aviso verde que muestran las listas después de guardar. */
export function AvisoGuardado({ texto }: { texto: string }) {
  return (
    <p role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">
      {texto}
    </p>
  );
}
