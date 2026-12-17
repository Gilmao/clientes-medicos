import Link from "next/link";
import { redirect } from "next/navigation";
import { listarClientes } from "@/lib/clientes";
import { formatoFecha } from "@/lib/formato";
import { leerSesion } from "@/lib/session";
import { cerrarSesion } from "./actions";
import { BotonSincronizar } from "./BotonSincronizar";
import { TablaClientes, type FilaCliente } from "./TablaClientes";

// Página con datos de sesión y de la base en cada visita (no se prerenderiza).
export const instant = false;

export const metadata = { title: "Clientes y Médicos" };

export default async function PaginaClientesMedicos() {
  const sesion = await leerSesion();
  if (!sesion) redirect("/login");

  const clientes = await listarClientes();
  const filas: FilaCliente[] = clientes.map((c) => ({
    CodCli: c.CodCli,
    NomCli: c.NomCli,
    DirCli: c.DirCli,
    FecNacCli: formatoFecha(c.FecNacCli),
    CarnetCli: c.CarnetCli,
    SexoCli: c.SexoCli,
    EdadCli: c.EdadCli,
    NomMed: c.medico.NomMed,
    EspecMed: c.medico.EspecMed,
  }));

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Clientes atendidos por Médicos</h1>
          <p className="text-sm text-slate-500">Sesión: {sesion.nomUser}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <BotonSincronizar />
          <Link
            href="/clientes-medicos/reporte"
            prefetch={false}
            target="_blank"
            className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800"
          >
            Imprimir Reporte
          </Link>
          <form action={cerrarSesion}>
            <button
              type="submit"
              className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50"
            >
              Salir
            </button>
          </form>
        </div>
      </header>

      <TablaClientes filas={filas} />
    </main>
  );
}
