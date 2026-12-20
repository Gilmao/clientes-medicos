"use client";

import { useActionState } from "react";
import { calcularEdad } from "@/lib/edad";
import {
  fechaDesdeTexto,
  reglasCliente,
  validarFechaNacimiento,
  type CampoCliente,
  type EstadoFormulario,
  type Valores,
} from "@/lib/validaciones";
import { Campo, PieFormulario, claseInput, propsError, useFormulario } from "../formulario";

type Accion = (previo: EstadoFormulario<CampoCliente>, formData: FormData) => Promise<EstadoFormulario<CampoCliente>>;
export type OpcionMedico = { CodMed: number; NomMed: string; EspecMed: string };

export function FormularioCliente({
  accion,
  iniciales,
  medicos,
  hoy,
}: {
  accion: Accion;
  iniciales: Valores<CampoCliente>;
  medicos: OpcionMedico[];
  /** Fecha de hoy "aaaa-mm-dd", para el máximo del calendario. */
  hoy: string;
}) {
  const [estado, enviar, enviando] = useActionState(accion, {});
  const f = useFormulario(reglasCliente, iniciales, estado);

  // La edad no se escribe: se calcula de la fecha de nacimiento, igual que al guardar.
  const fecha = fechaDesdeTexto(f.valores.FecNacCli);
  const edad = fecha && !validarFechaNacimiento(f.valores.FecNacCli) ? calcularEdad(fecha) : null;

  const props = (campo: CampoCliente) => ({
    ...propsError(campo, f.error(campo)),
    value: f.valores[campo],
    onChange: (e: { target: { value: string } }) => f.cambiar(campo, e.target.value),
    onBlur: () => f.tocar(campo),
    className: claseInput,
  });

  return (
    <form action={enviar} onSubmit={f.alEnviar} noValidate className="space-y-5">
      <Campo id="NomCli" etiqueta="Nombre y apellidos" error={f.error("NomCli")} ayuda="Cada palabra con mayúscula (de, del y los pueden ir en minúscula). Ej. Carlos Terceros">
        <input {...props("NomCli")} maxLength={100} />
      </Campo>
      <Campo id="DirCli" etiqueta="Dirección" error={f.error("DirCli")} ayuda="Cada palabra con mayúscula. Ej. Avenida Republica 123">
        <input {...props("DirCli")} maxLength={150} />
      </Campo>

      <div className="grid gap-5 sm:grid-cols-2">
        <Campo id="FecNacCli" etiqueta="Fecha de nacimiento" error={f.error("FecNacCli")}>
          <input {...props("FecNacCli")} type="date" max={hoy} />
        </Campo>
        <div>
          <span className="mb-1 block text-sm font-medium text-slate-700">Edad</span>
          <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 tabular-nums text-slate-700" aria-live="polite">
            {edad === null ? "Se calcula de la fecha" : `${edad} ${edad === 1 ? "año" : "años"}`}
          </p>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Campo id="CarnetCli" etiqueta="Carnet" error={f.error("CarnetCli")} ayuda="5 a 10 dígitos, complemento opcional. Ej. 4567890-1A">
          <input {...props("CarnetCli")} maxLength={20} inputMode="text" autoComplete="off" />
        </Campo>
        <fieldset>
          <legend className="mb-1 block text-sm font-medium text-slate-700">Sexo</legend>
          <div className="flex gap-4 py-2" aria-describedby={f.error("SexoCli") ? "SexoCli-error" : undefined}>
            {[
              { valor: "M", texto: "Masculino" },
              { valor: "F", texto: "Femenino" },
            ].map((o) => (
              <label key={o.valor} className="inline-flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="SexoCli"
                  id={o.valor === "M" ? "SexoCli" : undefined}
                  value={o.valor}
                  checked={f.valores.SexoCli === o.valor}
                  onChange={() => {
                    f.cambiar("SexoCli", o.valor);
                    f.tocar("SexoCli");
                  }}
                  className="accent-teal-700"
                />
                {o.texto}
              </label>
            ))}
          </div>
          {f.error("SexoCli") && (
            <p id="SexoCli-error" className="mt-1 text-sm text-red-700">
              {f.error("SexoCli")}
            </p>
          )}
        </fieldset>
      </div>

      <Campo id="CodMed" etiqueta="Médico" error={f.error("CodMed")}>
        <select {...props("CodMed")}>
          <option value="">Seleccione…</option>
          {medicos.map((m) => (
            <option key={m.CodMed} value={m.CodMed}>
              {m.NomMed} ({m.EspecMed})
            </option>
          ))}
        </select>
      </Campo>

      <PieFormulario enviando={enviando} volverA="/clientes-medicos/clientes" error={estado.error} />
    </form>
  );
}
