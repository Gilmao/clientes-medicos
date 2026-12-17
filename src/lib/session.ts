import "server-only";
import { cookies } from "next/headers";
import { DURACION_SEG, NOMBRE_COOKIE, firmarSesion, verificarSesion, type Sesion } from "./token";

export async function crearSesion(sesion: Sesion) {
  const token = await firmarSesion(sesion);
  (await cookies()).set(NOMBRE_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DURACION_SEG,
  });
}

export async function leerSesion(): Promise<Sesion | null> {
  return verificarSesion((await cookies()).get(NOMBRE_COOKIE)?.value);
}

export async function borrarSesion() {
  (await cookies()).delete(NOMBRE_COOKIE);
}
