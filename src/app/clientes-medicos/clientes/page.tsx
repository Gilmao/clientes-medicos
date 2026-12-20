import { redirect } from "next/navigation";
import { listarClientes } from "@/lib/clientes";
import { leerSesion } from "@/lib/session";
import { BotonEnlace, Encabezado } from "../Encabezado";
import { aFilas } from "../filasClientes";
import { AvisoGuardado } from "../formulario";
import { TablaClientes } from "../TablaClientes";

// Página con datos de sesión y de la base en cada visita (no se prerenderiza).
export const instant = false;

export const metadata = { title: "Clientes" };

export default async function PaginaClientes(props: PageProps<"/clientes-medicos/clientes">) {
  if (!(await leerSesion())) redirect("/login");
  const { guardado } = await props.searchParams;
  const filas = aFilas(await listarClientes());

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <Encabezado titulo="Clientes" detalle="Elija un cliente para modificar sus datos.">
        <BotonEnlace href="/clientes-medicos/clientes/nuevo">Nuevo cliente</BotonEnlace>
      </Encabezado>
      {guardado === "alta" && <AvisoGuardado texto="Cliente guardado." />}
      {guardado === "edicion" && <AvisoGuardado texto="Cambios del cliente guardados." />}
      <TablaClientes filas={filas} conEditar />
    </main>
  );
}
