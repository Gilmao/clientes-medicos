import { NextResponse, type NextRequest } from "next/server";
import { NOMBRE_COOKIE, verificarSesion } from "@/lib/token";

export async function proxy(request: NextRequest) {
  const sesion = await verificarSesion(request.cookies.get(NOMBRE_COOKIE)?.value);
  const { pathname } = request.nextUrl;

  // Sin sesión válida no se entra a la grilla ni al reporte.
  if (pathname.startsWith("/clientes-medicos") && !sesion) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  // Con sesión activa, la raíz y el login llevan directo a la grilla.
  if ((pathname === "/" || pathname === "/login") && sesion) {
    return NextResponse.redirect(new URL("/clientes-medicos", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/login", "/clientes-medicos/:path*"],
};
