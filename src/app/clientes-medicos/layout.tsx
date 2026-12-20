import Link from "next/link";
import { Suspense } from "react";
import { leerSesion } from "@/lib/session";
import { cerrarSesion } from "./actions";
import { MenuPrincipal } from "./MenuPrincipal";

// El encabezado muestra el usuario de la sesión (se lee en cada visita).
export const instant = false;

async function UsuarioSesion() {
  const sesion = await leerSesion();
  return sesion ? <span className="hidden text-sm text-slate-500 sm:inline">Sesión: {sesion.nomUser}</span> : null;
}

/** Encabezado con el menú, común a todas las pantallas internas. No se imprime. */
export default function LayoutClientesMedicos({ children }: LayoutProps<"/clientes-medicos">) {
  return (
    <>
      <header className="no-print border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Link href="/clientes-medicos" className="font-bold text-teal-800">
            Clientes y Médicos
          </Link>
          <MenuPrincipal />
          <div className="ml-auto flex items-center gap-3">
            <Suspense fallback={null}>
              <UsuarioSesion />
            </Suspense>
            <form action={cerrarSesion}>
              <button
                type="submit"
                className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50"
              >
                Salir
              </button>
            </form>
          </div>
        </div>
      </header>
      {children}
    </>
  );
}
