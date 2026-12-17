import { redirect } from "next/navigation";
import { listarAdultosMayores, sincronizarEdades } from "@/lib/clientes";
import { leerSesion } from "@/lib/session";
import { BotonesReporte } from "./BotonesReporte";

// Página con datos de sesión y de la base en cada visita (no se prerenderiza).
export const instant = false;

export const metadata = { title: "Listado de pacientes adulto mayor" };

export default async function PaginaReporte() {
  if (!(await leerSesion())) redirect("/login");

  // Recalcula las edades antes de filtrar, para que "> 50" use la edad de hoy.
  await sincronizarEdades();
  const pacientes = await listarAdultosMayores();
  const emision = new Date().toLocaleString("es-BO", {
    dateStyle: "long",
    timeStyle: "short",
  });

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 print:p-0">
      <BotonesReporte />

      <article className="reporte rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <header className="mb-6 border-b-2 border-slate-800 pb-4 text-center">
          <h1 className="text-xl font-bold tracking-wide text-slate-900">
            LISTADO DE PACIENTES ADULTO MAYOR
          </h1>
          <p className="mt-2 text-sm text-slate-600">Fecha de emisión: {emision}</p>
          <p className="text-sm text-slate-600">Total de registros: {pacientes.length}</p>
        </header>

        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-400">
              <th className="px-2 py-2">CodCli</th>
              <th className="px-2 py-2">NomCli</th>
              <th className="px-2 py-2">DirCli</th>
              <th className="px-2 py-2">NomMed</th>
              <th className="px-2 py-2">EspecMed</th>
            </tr>
          </thead>
          <tbody>
            {pacientes.map((p) => (
              <tr key={p.CodCli} className="border-b border-slate-200">
                <td className="px-2 py-2 tabular-nums">{p.CodCli}</td>
                <td className="px-2 py-2">{p.NomCli}</td>
                <td className="px-2 py-2">{p.DirCli}</td>
                <td className="px-2 py-2">{p.medico.NomMed}</td>
                <td className="px-2 py-2">{p.medico.EspecMed}</td>
              </tr>
            ))}
            {pacientes.length === 0 && (
              <tr>
                <td colSpan={5} className="px-2 py-8 text-center text-slate-500">
                  No hay pacientes mayores de 50 años.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </article>
    </main>
  );
}
