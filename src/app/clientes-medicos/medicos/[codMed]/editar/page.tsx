import { notFound, redirect } from "next/navigation";
import { obtenerMedico } from "@/lib/medicos";
import { leerSesion } from "@/lib/session";
import { Encabezado } from "../../../Encabezado";
import { guardarMedico } from "../../actions";
import { FormularioMedico } from "../../FormularioMedico";

export const instant = false;

export const metadata = { title: "Modificar médico" };

export default async function PaginaEditarMedico(props: PageProps<"/clientes-medicos/medicos/[codMed]/editar">) {
  if (!(await leerSesion())) redirect("/login");
  const { codMed } = await props.params;
  if (!/^[1-9]\d*$/.test(codMed)) notFound();
  const medico = await obtenerMedico(Number(codMed));
  if (!medico) notFound();

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Encabezado titulo="Modificar médico" detalle={`Código ${medico.CodMed}`} />
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <FormularioMedico
          accion={guardarMedico.bind(null, medico.CodMed)}
          iniciales={{ NomMed: medico.NomMed, DirMed: medico.DirMed, EspecMed: medico.EspecMed }}
        />
      </section>
    </main>
  );
}
