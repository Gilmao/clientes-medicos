/**
 * Reglas de validación de médicos y clientes.
 * No dependen de Next ni de la base: las usa el formulario (mientras se escribe)
 * y las vuelve a aplicar el servidor antes de guardar, que es el que decide.
 */
import { calcularEdad } from "./edad";

/** Palabras que pueden ir en minúscula dentro de nombres y direcciones (nunca al inicio). */
export const CONECTORES = ["de", "del", "los"] as const;

export const CAMPOS_MEDICO = ["NomMed", "DirMed", "EspecMed"] as const;
export const CAMPOS_CLIENTE = ["NomCli", "DirCli", "FecNacCli", "CarnetCli", "SexoCli", "CodMed"] as const;

export type CampoMedico = (typeof CAMPOS_MEDICO)[number];
export type CampoCliente = (typeof CAMPOS_CLIENTE)[number];
export type Errores<C extends string> = Partial<Record<C, string>>;
export type Valores<C extends string> = Record<C, string>;

/** Quita espacios de las puntas y deja uno solo entre palabras. */
export function limpiarEspacios(texto: string): string {
  return texto.replace(/\s+/g, " ").trim();
}

const esLetra = (c: string) => /\p{L}/u.test(c);
const esMinuscula = (c: string) => c !== c.toLocaleUpperCase("es") && c === c.toLocaleLowerCase("es");

/**
 * Devuelve la primera palabra que empieza con minúscula, o null si todas están bien.
 * Las palabras que empiezan con número o signo (ej. "123", "#5") no se revisan.
 * "de", "del" y "los" pueden ir en minúscula si no son la primera palabra.
 */
export function palabraSinMayuscula(texto: string): string | null {
  const palabras = limpiarEspacios(texto).split(" ");
  for (let i = 0; i < palabras.length; i++) {
    const palabra = palabras[i];
    if (i > 0 && (CONECTORES as readonly string[]).includes(palabra)) continue;
    const primera = palabra.charAt(0);
    if (esLetra(primera) && esMinuscula(primera)) return palabra;
  }
  return null;
}

function mensajeMayuscula(texto: string): string | null {
  const palabra = palabraSinMayuscula(texto);
  return palabra ? `Cada palabra debe comenzar con mayúscula: «${palabra}»` : null;
}

function largo(valor: string, min: number, max: number, que: string): string | null {
  if (valor.length < min) return `${que} debe tener al menos ${min} caracteres`;
  if (valor.length > max) return `${que} puede tener como máximo ${max} caracteres`;
  return null;
}

/** Nombre de persona (médico o cliente). Acepta puntos para títulos como "Dr." o "Dra.". */
export function validarNombre(valor: string): string | null {
  const v = limpiarEspacios(valor);
  if (!v) return "Ingrese el nombre";
  if (!/^[\p{L}. ]+$/u.test(v)) return "El nombre solo puede tener letras, espacios y puntos";
  if (v.split(" ").some((p) => !esLetra(p.charAt(0)))) return "Cada palabra del nombre debe comenzar con una letra";
  return largo(v, 3, 100, "El nombre") ?? mensajeMayuscula(v);
}

/** Dirección: letras, números y . , # - / (ej. "Avenida Republica 123"). */
export function validarDireccion(valor: string): string | null {
  const v = limpiarEspacios(valor);
  if (!v) return "Ingrese la dirección";
  if (!/^[\p{L}\d.,#\-/ ]+$/u.test(v)) return "La dirección solo puede tener letras, números, espacios y . , # - /";
  if (!/\p{L}/u.test(v)) return "La dirección debe tener al menos una palabra";
  return largo(v, 5, 150, "La dirección") ?? mensajeMayuscula(v);
}

/** Especialidad: solo letras y espacios, y empieza con mayúscula (ej. "Medicina General"). */
export function validarEspecialidad(valor: string): string | null {
  const v = limpiarEspacios(valor);
  if (!v) return "Ingrese la especialidad";
  if (!/^[\p{L} ]+$/u.test(v)) return "La especialidad solo puede tener letras y espacios";
  const error = largo(v, 3, 80, "La especialidad");
  if (error) return error;
  return esMinuscula(v.charAt(0)) ? "La especialidad debe comenzar con mayúscula" : null;
}

/** Convierte "aaaa-mm-dd" (lo que manda un <input type="date">) en una fecha a medianoche UTC. */
export function fechaDesdeTexto(valor: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor.trim());
  if (!m) return null;
  const [a, mes, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const fecha = new Date(Date.UTC(a, mes - 1, d));
  // Descarta fechas que no existen, como 2025-02-30.
  if (fecha.getUTCFullYear() !== a || fecha.getUTCMonth() !== mes - 1 || fecha.getUTCDate() !== d) return null;
  return fecha;
}

/** "aaaa-mm-dd" de una columna DATE (llega a medianoche UTC), para llenar un <input type="date">. */
export function textoDesdeFecha(fecha: Date): string {
  return fecha.toISOString().slice(0, 10);
}

export const EDAD_MAXIMA = 120;

export function validarFechaNacimiento(valor: string, hoy: Date = new Date()): string | null {
  if (!valor.trim()) return "Ingrese la fecha de nacimiento";
  const fecha = fechaDesdeTexto(valor);
  if (!fecha) return "La fecha de nacimiento no es válida";
  const hoyUtc = Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  if (fecha.getTime() > hoyUtc) return "La fecha de nacimiento no puede ser futura";
  if (calcularEdad(fecha, hoy) > EDAD_MAXIMA) return `La fecha de nacimiento no puede ser de hace más de ${EDAD_MAXIMA} años`;
  return null;
}

/** Carnet: deja solo mayúsculas y sin espacios (ej. " 4567890-1a " → "4567890-1A"). */
export function normalizarCarnet(valor: string): string {
  return valor.replace(/\s+/g, "").toUpperCase();
}

export function validarCarnet(valor: string): string | null {
  const v = normalizarCarnet(valor);
  if (!v) return "Ingrese el carnet";
  if (!/^\d{5,10}(-[0-9A-Z]{1,2})?$/.test(v)) {
    return "El carnet debe tener de 5 a 10 dígitos y, si tiene complemento, un guion y 1 o 2 letras o números (ej. 4567890-1A)";
  }
  return null;
}

export function validarSexo(valor: string): string | null {
  return valor === "M" || valor === "F" ? null : "Seleccione el sexo";
}

export function validarCodMed(valor: string): string | null {
  return /^[1-9]\d*$/.test(valor.trim()) ? null : "Seleccione el médico";
}

export const reglasMedico: Record<CampoMedico, (v: string) => string | null> = {
  NomMed: validarNombre,
  DirMed: validarDireccion,
  EspecMed: validarEspecialidad,
};

export const reglasCliente: Record<CampoCliente, (v: string) => string | null> = {
  NomCli: validarNombre,
  DirCli: validarDireccion,
  FecNacCli: (v) => validarFechaNacimiento(v),
  CarnetCli: validarCarnet,
  SexoCli: validarSexo,
  CodMed: validarCodMed,
};

function aplicarReglas<C extends string>(reglas: Record<C, (v: string) => string | null>, valores: Valores<C>) {
  const errores: Errores<C> = {};
  for (const campo of Object.keys(reglas) as C[]) {
    const error = reglas[campo](valores[campo] ?? "");
    if (error) errores[campo] = error;
  }
  return errores;
}

export type DatosMedico = { NomMed: string; DirMed: string; EspecMed: string };
export type DatosCliente = {
  NomCli: string;
  DirCli: string;
  FecNacCli: Date;
  CarnetCli: string;
  SexoCli: "M" | "F";
  CodMed: number;
};

type Resultado<D, C extends string> = { ok: true; datos: D } | { ok: false; errores: Errores<C> };

export function validarMedico(valores: Valores<CampoMedico>): Resultado<DatosMedico, CampoMedico> {
  const errores = aplicarReglas(reglasMedico, valores);
  if (Object.keys(errores).length > 0) return { ok: false, errores };
  return {
    ok: true,
    datos: {
      NomMed: limpiarEspacios(valores.NomMed),
      DirMed: limpiarEspacios(valores.DirMed),
      EspecMed: limpiarEspacios(valores.EspecMed),
    },
  };
}

export function validarCliente(valores: Valores<CampoCliente>): Resultado<DatosCliente, CampoCliente> {
  const errores = aplicarReglas(reglasCliente, valores);
  if (Object.keys(errores).length > 0) return { ok: false, errores };
  return {
    ok: true,
    datos: {
      NomCli: limpiarEspacios(valores.NomCli),
      DirCli: limpiarEspacios(valores.DirCli),
      FecNacCli: fechaDesdeTexto(valores.FecNacCli)!,
      CarnetCli: normalizarCarnet(valores.CarnetCli),
      SexoCli: valores.SexoCli as "M" | "F",
      CodMed: Number(valores.CodMed),
    },
  };
}

/** Lo que devuelve la Server Action de un formulario cuando no puede guardar. */
export type EstadoFormulario<C extends string> = {
  errores?: Errores<C>;
  /** Error general, que no es de un campo (ej. "El médico ya no existe"). */
  error?: string;
};

/** Fecha de hoy (hora local) como "aaaa-mm-dd", para el máximo del calendario. */
export function hoyComoTexto(hoy: Date = new Date()): string {
  const dos = (n: number) => String(n).padStart(2, "0");
  return `${hoy.getFullYear()}-${dos(hoy.getMonth() + 1)}-${dos(hoy.getDate())}`;
}
