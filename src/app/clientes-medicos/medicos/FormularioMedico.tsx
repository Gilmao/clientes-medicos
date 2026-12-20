"use client";

import { useActionState } from "react";
import { reglasMedico, type CampoMedico, type EstadoFormulario, type Valores } from "@/lib/validaciones";
import { Campo, PieFormulario, claseInput, propsError, useFormulario } from "../formulario";

type Accion = (previo: EstadoFormulario<CampoMedico>, formData: FormData) => Promise<EstadoFormulario<CampoMedico>>;

export function FormularioMedico({ accion, iniciales }: { accion: Accion; iniciales: Valores<CampoMedico> }) {
  const [estado, enviar, enviando] = useActionState(accion, {});
  const f = useFormulario(reglasMedico, iniciales, estado);

  const texto = (campo: CampoMedico, etiqueta: string, ayuda: string, maxLength: number) => (
    <Campo id={campo} etiqueta={etiqueta} error={f.error(campo)} ayuda={ayuda}>
      <input
        {...propsError(campo, f.error(campo))}
        value={f.valores[campo]}
        maxLength={maxLength}
        onChange={(e) => f.cambiar(campo, e.target.value)}
        onBlur={() => f.tocar(campo)}
        className={claseInput}
      />
    </Campo>
  );

  return (
    <form action={enviar} onSubmit={f.alEnviar} noValidate className="space-y-5">
      {texto("NomMed", "Nombre", "Cada palabra con mayúscula (de, del y los pueden ir en minúscula). Ej. Dr. Carlos Terceros", 100)}
      {texto("DirMed", "Dirección", "Cada palabra con mayúscula. Ej. Avenida Republica 123", 150)}
      {texto("EspecMed", "Especialidad", "Ej. Medicina General", 80)}
      <PieFormulario enviando={enviando} volverA="/clientes-medicos/medicos" error={estado.error} />
    </form>
  );
}
