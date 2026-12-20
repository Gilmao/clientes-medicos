import { redirect } from "next/navigation";
import { leerSesion } from "@/lib/session";
import { Encabezado } from "../../Encabezado";
import { guardarMedico } from "../actions";
import { FormularioMedico } from "../FormularioMedico";

export const instant = false;

export const metadata = { title: "Nuevo médico" };

export default async function PaginaNuevoMedico() {
  if (!(await leerSesion())) redirect("/login");

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Encabezado titulo="Nuevo médico" />
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <FormularioMedico accion={guardarMedico.bind(null, null)} iniciales={{ NomMed: "", DirMed: "", EspecMed: "" }} />
      </section>
    </main>
  );
}
