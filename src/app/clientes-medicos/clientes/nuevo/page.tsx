import { redirect } from "next/navigation";
import { opcionesMedicos } from "@/lib/medicos";
import { leerSesion } from "@/lib/session";
import { hoyComoTexto } from "@/lib/validaciones";
import { Encabezado } from "../../Encabezado";
import { guardarCliente } from "../actions";
import { FormularioCliente } from "../FormularioCliente";

export const instant = false;

export const metadata = { title: "Nuevo cliente" };

export default async function PaginaNuevoCliente() {
  if (!(await leerSesion())) redirect("/login");
  const medicos = await opcionesMedicos();

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Encabezado titulo="Nuevo cliente" />
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <FormularioCliente
          accion={guardarCliente.bind(null, null)}
          iniciales={{ NomCli: "", DirCli: "", FecNacCli: "", CarnetCli: "", SexoCli: "", CodMed: "" }}
          medicos={medicos}
          hoy={hoyComoTexto()}
        />
      </section>
    </main>
  );
}
