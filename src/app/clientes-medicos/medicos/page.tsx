import Link from "next/link";
import { redirect } from "next/navigation";
import { listarMedicos } from "@/lib/medicos";
import { leerSesion } from "@/lib/session";
import { BotonEnlace, Encabezado } from "../Encabezado";
import { AvisoGuardado } from "../formulario";

// Página con datos de sesión y de la base en cada visita (no se prerenderiza).
export const instant = false;

export const metadata = { title: "Médicos" };

export default async function PaginaMedicos(props: PageProps<"/clientes-medicos/medicos">) {
  if (!(await leerSesion())) redirect("/login");
  const { guardado } = await props.searchParams;
  const medicos = await listarMedicos();

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <Encabezado titulo="Médicos" detalle="Elija un médico para modificar sus datos.">
        <BotonEnlace href="/clientes-medicos/medicos/nuevo">Nuevo médico</BotonEnlace>
      </Encabezado>
      {guardado === "alta" && <AvisoGuardado texto="Médico guardado." />}
      {guardado === "edicion" && <AvisoGuardado texto="Cambios del médico guardados." />}

      <section className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Cód.</th>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">Dirección</th>
              <th className="px-4 py-3">Especialidad</th>
              <th className="px-4 py-3 text-right">Clientes</th>
              <th className="px-4 py-3">
                <span className="sr-only">Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {medicos.map((m) => (
              <tr key={m.CodMed} className="hover:bg-slate-50">
                <td className="px-4 py-3 tabular-nums text-slate-500">{m.CodMed}</td>
                <td className="px-4 py-3 font-medium text-slate-900">{m.NomMed}</td>
                <td className="px-4 py-3">{m.DirMed}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-800">{m.EspecMed}</span>
                </td>
                <td className="px-4 py-3 text-right tabular-nums">{m._count.clientes}</td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/clientes-medicos/medicos/${m.CodMed}/editar`}
                    className="font-medium text-teal-700 hover:underline"
                    aria-label={`Editar ${m.NomMed}`}
                  >
                    Editar
                  </Link>
                </td>
              </tr>
            ))}
            {medicos.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                  Todavía no hay médicos.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </main>
  );
}
