import Link from "next/link";
import { redirect } from "next/navigation";
import { listarClientes } from "@/lib/clientes";
import { leerSesion } from "@/lib/session";
import { BotonSincronizar } from "./BotonSincronizar";
import { Encabezado } from "./Encabezado";
import { aFilas } from "./filasClientes";
import { TablaClientes } from "./TablaClientes";

// Página con datos de sesión y de la base en cada visita (no se prerenderiza).
export const instant = false;

export const metadata = { title: "Clientes y Médicos" };

export default async function PaginaClientesMedicos() {
  if (!(await leerSesion())) redirect("/login");
  const filas = aFilas(await listarClientes());

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <Encabezado titulo="Clientes atendidos por Médicos">
        <BotonSincronizar />
        <Link
          href="/clientes-medicos/reporte"
          prefetch={false}
          target="_blank"
          className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800"
        >
          Imprimir Reporte
        </Link>
      </Encabezado>

      <TablaClientes filas={filas} />
    </main>
  );
}
