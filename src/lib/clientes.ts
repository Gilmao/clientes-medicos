import "server-only";
import { prisma } from "./prisma";
import { calcularEdad } from "./edad";
import type { Prisma } from "@/generated/prisma/client";

const incluirMedico = {
  medico: { select: { NomMed: true, EspecMed: true } },
} satisfies Prisma.ClienteInclude;

export type ClienteConMedico = Prisma.ClienteGetPayload<{ include: typeof incluirMedico }>;

/** Todos los clientes con el médico que los atendió. */
export function listarClientes(): Promise<ClienteConMedico[]> {
  return prisma.cliente.findMany({ include: incluirMedico, orderBy: { CodCli: "asc" } });
}

/** Un cliente por su código (null si no existe). */
export function obtenerCliente(codCli: number) {
  return prisma.cliente.findUnique({ where: { CodCli: codCli } });
}

/** true si otro cliente ya tiene ese carnet (al editar, se excluye al propio cliente). */
export async function carnetEnUso(carnet: string, excluirCodCli?: number): Promise<boolean> {
  const otro = await prisma.cliente.findFirst({
    where: { CarnetCli: carnet, ...(excluirCodCli ? { CodCli: { not: excluirCodCli } } : {}) },
    select: { CodCli: true },
  });
  return otro !== null;
}

/** Clientes con EdadCli > 50, para el reporte de adulto mayor. */
export function listarAdultosMayores(): Promise<ClienteConMedico[]> {
  return prisma.cliente.findMany({
    where: { EdadCli: { gt: 50 } },
    include: incluirMedico,
    orderBy: { CodCli: "asc" },
  });
}

type DatosCliente = Omit<Prisma.ClienteUncheckedCreateInput, "CodCli" | "EdadCli">;

/** Crea un cliente guardando siempre su edad calculada. */
export function crearCliente(datos: DatosCliente) {
  const fecNac = new Date(datos.FecNacCli);
  return prisma.cliente.create({ data: { ...datos, EdadCli: calcularEdad(fecNac) } });
}

/** Actualiza un cliente; si cambia la fecha de nacimiento, recalcula la edad. */
export function actualizarCliente(codCli: number, datos: Partial<DatosCliente>) {
  const data: Prisma.ClienteUncheckedUpdateInput = { ...datos };
  if (datos.FecNacCli) data.EdadCli = calcularEdad(new Date(datos.FecNacCli));
  return prisma.cliente.update({ where: { CodCli: codCli }, data });
}

/**
 * Sincronizar edades: recalcula EdadCli de todos los clientes a partir de
 * FecNacCli y la fecha de hoy, y guarda solo los que cambiaron.
 * Devuelve cuántos clientes se actualizaron.
 */
export async function sincronizarEdades(hoy: Date = new Date()): Promise<number> {
  const clientes = await prisma.cliente.findMany({
    select: { CodCli: true, FecNacCli: true, EdadCli: true },
  });

  const cambios = clientes
    .map((c) => ({ CodCli: c.CodCli, nueva: calcularEdad(c.FecNacCli, hoy), actual: c.EdadCli }))
    .filter((c) => c.nueva !== c.actual);

  if (cambios.length > 0) {
    await prisma.$transaction(
      cambios.map((c) =>
        prisma.cliente.update({ where: { CodCli: c.CodCli }, data: { EdadCli: c.nueva } }),
      ),
    );
  }
  return cambios.length;
}
