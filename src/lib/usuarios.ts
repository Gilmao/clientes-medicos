import "server-only";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

export type ResultadoLogin =
  | { ok: true; codUser: number; nomUser: string }
  | { ok: false; error: "Usuario inexistente" | "Clave incorrecta" };

export async function validarCredenciales(nomUser: string, clave: string): Promise<ResultadoLogin> {
  const usuario = await prisma.usuario.findUnique({ where: { NomUser: nomUser } });
  if (!usuario) return { ok: false, error: "Usuario inexistente" };

  const coincide = await bcrypt.compare(clave, usuario.ClaveUser);
  if (!coincide) return { ok: false, error: "Clave incorrecta" };

  return { ok: true, codUser: usuario.CodUser, nomUser: usuario.NomUser };
}
