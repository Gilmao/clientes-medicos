"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export type FilaCliente = {
  CodCli: number;
  NomCli: string;
  DirCli: string;
  FecNacCli: string; // dd/mm/aaaa
  CarnetCli: string;
  SexoCli: "M" | "F";
  EdadCli: number;
  NomMed: string;
  EspecMed: string;
};

const FILTROS = [
  { valor: "TODOS", texto: "Todos" },
  { valor: "M", texto: "Masculino" },
  { valor: "F", texto: "Femenino" },
] as const;

type Filtro = (typeof FILTROS)[number]["valor"];

/** conEditar agrega a cada fila un enlace a su pantalla de modificación. */
export function TablaClientes({ filas, conEditar = false }: { filas: FilaCliente[]; conEditar?: boolean }) {
  const [filtro, setFiltro] = useState<Filtro>("TODOS");

  const visibles = useMemo(
    () => (filtro === "TODOS" ? filas : filas.filter((f) => f.SexoCli === filtro)),
    [filas, filtro],
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
        <div role="group" aria-label="Filtrar por sexo" className="inline-flex rounded-lg bg-slate-100 p-1">
          {FILTROS.map((f) => (
            <button
              key={f.valor}
              type="button"
              aria-pressed={filtro === f.valor}
              onClick={() => setFiltro(f.valor)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                filtro === f.valor ? "bg-white text-teal-800 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {f.texto}
            </button>
          ))}
        </div>
        <span className="text-sm text-slate-500">
          {visibles.length} de {filas.length} clientes
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Cód.</th>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">Dirección</th>
              <th className="px-4 py-3">Fecha nac.</th>
              <th className="px-4 py-3 text-right">Edad</th>
              <th className="px-4 py-3">Carnet</th>
              <th className="px-4 py-3">Sexo</th>
              <th className="px-4 py-3">Médico</th>
              <th className="px-4 py-3">Especialidad</th>
              {conEditar && (
                <th className="px-4 py-3">
                  <span className="sr-only">Acciones</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visibles.map((f) => (
              <tr key={f.CodCli} className="hover:bg-slate-50">
                <td className="px-4 py-3 tabular-nums text-slate-500">{f.CodCli}</td>
                <td className="px-4 py-3 font-medium text-slate-900">{f.NomCli}</td>
                <td className="px-4 py-3">{f.DirCli}</td>
                <td className="px-4 py-3 tabular-nums">{f.FecNacCli}</td>
                <td className="px-4 py-3 text-right tabular-nums">{f.EdadCli}</td>
                <td className="px-4 py-3 tabular-nums">{f.CarnetCli}</td>
                <td className="px-4 py-3">{f.SexoCli === "M" ? "Masculino" : "Femenino"}</td>
                <td className="px-4 py-3">{f.NomMed}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-800">
                    {f.EspecMed}
                  </span>
                </td>
                {conEditar && (
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/clientes-medicos/clientes/${f.CodCli}/editar`}
                      className="font-medium text-teal-700 hover:underline"
                      aria-label={`Editar ${f.NomCli}`}
                    >
                      Editar
                    </Link>
                  </td>
                )}
              </tr>
            ))}
            {visibles.length === 0 && (
              <tr>
                <td colSpan={conEditar ? 10 : 9} className="px-4 py-10 text-center text-slate-500">
                  No hay clientes para este filtro.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
