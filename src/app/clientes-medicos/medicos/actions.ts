"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { actualizarMedico, crearMedico, existeMedico } from "@/lib/medicos";
import { leerSesion } from "@/lib/session";
import { CAMPOS_MEDICO, validarMedico, type CampoMedico, type EstadoFormulario, type Valores } from "@/lib/validaciones";

/**
 * Alta (codMed = null) o modificación de un médico.
 * Vuelve a validar todo aquí aunque el formulario ya lo haya hecho.
 */
export async function guardarMedico(
  codMed: number | null,
  _previo: EstadoFormulario<CampoMedico>,
  formData: FormData,
): Promise<EstadoFormulario<CampoMedico>> {
  if (!(await leerSesion())) redirect("/login");

  const valores = Object.fromEntries(
    CAMPOS_MEDICO.map((c) => [c, String(formData.get(c) ?? "")]),
  ) as Valores<CampoMedico>;
  const resultado = validarMedico(valores);
  if (!resultado.ok) return { errores: resultado.errores };

  if (codMed === null) {
    await crearMedico(resultado.datos);
  } else {
    if (!(await existeMedico(codMed))) return { error: "Este médico ya no existe" };
    await actualizarMedico(codMed, resultado.datos);
  }

  revalidatePath("/clientes-medicos", "layout");
  redirect(`/clientes-medicos/medicos?guardado=${codMed === null ? "alta" : "edicion"}`);
}
