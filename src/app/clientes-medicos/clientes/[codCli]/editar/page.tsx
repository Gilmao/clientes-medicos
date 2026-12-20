import { notFound, redirect } from "next/navigation";
import { obtenerCliente } from "@/lib/clientes";
import { opcionesMedicos } from "@/lib/medicos";
import { leerSesion } from "@/lib/session";
import { hoyComoTexto, textoDesdeFecha } from "@/lib/validaciones";
import { Encabezado } from "../../../Encabezado";
import { guardarCliente } from "../../actions";
import { FormularioCliente } from "../../FormularioCliente";

export const instant = false;

export const metadata = { title: "Modificar cliente" };

export default async function PaginaEditarCliente(props: PageProps<"/clientes-medicos/clientes/[codCli]/editar">) {
  if (!(await leerSesion())) redirect("/login");
  const { codCli } = await props.params;
  if (!/^[1-9]\d*$/.test(codCli)) notFound();
  const [cliente, medicos] = await Promise.all([obtenerCliente(Number(codCli)), opcionesMedicos()]);
  if (!cliente) notFound();

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Encabezado titulo="Modificar cliente" detalle={`Código ${cliente.CodCli}`} />
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <FormularioCliente
          accion={guardarCliente.bind(null, cliente.CodCli)}
          iniciales={{
            NomCli: cliente.NomCli,
            DirCli: cliente.DirCli,
            FecNacCli: textoDesdeFecha(cliente.FecNacCli),
            CarnetCli: cliente.CarnetCli,
            SexoCli: cliente.SexoCli,
            CodMed: String(cliente.CodMed),
          }}
          medicos={medicos}
          hoy={hoyComoTexto()}
        />
      </section>
    </main>
  );
}
