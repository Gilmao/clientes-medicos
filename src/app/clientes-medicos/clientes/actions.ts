"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { actualizarCliente, carnetEnUso, crearCliente, obtenerCliente } from "@/lib/clientes";
import { existeMedico } from "@/lib/medicos";
import { leerSesion } from "@/lib/session";
import { CAMPOS_CLIENTE, validarCliente, type CampoCliente, type EstadoFormulario, type Valores } from "@/lib/validaciones";

/**
 * Alta (codCli = null) o modificación de un cliente.
 * La edad la calculan crearCliente / actualizarCliente; nunca llega del formulario.
 */
export async function guardarCliente(
  codCli: number | null,
  _previo: EstadoFormulario<CampoCliente>,
  formData: FormData,
): Promise<EstadoFormulario<CampoCliente>> {
  if (!(await leerSesion())) redirect("/login");

  const valores = Object.fromEntries(
    CAMPOS_CLIENTE.map((c) => [c, String(formData.get(c) ?? "")]),
  ) as Valores<CampoCliente>;
  const resultado = validarCliente(valores);
  if (!resultado.ok) return { errores: resultado.errores };
  const datos = resultado.datos;

  if (codCli !== null && !(await obtenerCliente(codCli))) return { error: "Este cliente ya no existe" };
  if (!(await existeMedico(datos.CodMed))) return { errores: { CodMed: "El médico seleccionado ya no existe" } };
  if (await carnetEnUso(datos.CarnetCli, codCli ?? undefined)) {
    return { errores: { CarnetCli: "Ya hay otro cliente con este carnet" } };
  }

  if (codCli === null) {
    await crearCliente(datos);
  } else {
    await actualizarCliente(codCli, datos);
  }

  revalidatePath("/clientes-medicos", "layout");
  redirect(`/clientes-medicos/clientes?guardado=${codCli === null ? "alta" : "edicion"}`);
}
