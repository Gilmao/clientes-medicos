import "server-only";
import { prisma } from "./prisma";
import type { DatosMedico } from "./validaciones";

/** Médicos con la cantidad de clientes que atienden. */
export function listarMedicos() {
  return prisma.medico.findMany({
    include: { _count: { select: { clientes: true } } },
    orderBy: { CodMed: "asc" },
  });
}

/** Lista corta para elegir el médico en el formulario de clientes. */
export function opcionesMedicos() {
  return prisma.medico.findMany({
    select: { CodMed: true, NomMed: true, EspecMed: true },
    orderBy: { NomMed: "asc" },
  });
}

export function obtenerMedico(codMed: number) {
  return prisma.medico.findUnique({ where: { CodMed: codMed } });
}

export async function existeMedico(codMed: number): Promise<boolean> {
  return (await prisma.medico.count({ where: { CodMed: codMed } })) > 0;
}

export function crearMedico(datos: DatosMedico) {
  return prisma.medico.create({ data: datos });
}

export function actualizarMedico(codMed: number, datos: DatosMedico) {
  return prisma.medico.update({ where: { CodMed: codMed }, data: datos });
}
