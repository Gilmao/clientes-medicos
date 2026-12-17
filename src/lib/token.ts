// Firma y verificación de la cookie de sesión (sin dependencias de Next, se usa también en proxy.ts).
import { SignJWT, jwtVerify } from "jose";

export const NOMBRE_COOKIE = "sesion";
export const DURACION_SEG = 60 * 60 * 8; // 8 horas

export type Sesion = { codUser: number; nomUser: string };

function clave() {
  const secreto = process.env.SESSION_SECRET;
  if (!secreto || secreto.length < 32) {
    throw new Error("SESSION_SECRET debe tener al menos 32 caracteres (revisa .env)");
  }
  return new TextEncoder().encode(secreto);
}

export async function firmarSesion(sesion: Sesion): Promise<string> {
  return new SignJWT(sesion)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${DURACION_SEG}s`)
    .sign(clave());
}

export async function verificarSesion(token: string | undefined): Promise<Sesion | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, clave());
    return { codUser: payload.codUser as number, nomUser: payload.nomUser as string };
  } catch {
    return null;
  }
}
