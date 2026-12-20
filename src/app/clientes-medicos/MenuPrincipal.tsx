"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

type Opcion = { texto: string; href: string; nuevaPestana?: boolean };

const MENUS: { id: string; texto: string; opciones: Opcion[] }[] = [
  {
    id: "altas",
    texto: "Altas",
    opciones: [
      { texto: "Nuevo médico", href: "/clientes-medicos/medicos/nuevo" },
      { texto: "Nuevo cliente", href: "/clientes-medicos/clientes/nuevo" },
    ],
  },
  {
    id: "modificacion",
    texto: "Modificación",
    opciones: [
      { texto: "Médicos", href: "/clientes-medicos/medicos" },
      { texto: "Clientes", href: "/clientes-medicos/clientes" },
    ],
  },
  {
    id: "impresion",
    texto: "Impresión",
    opciones: [{ texto: "Reporte adulto mayor", href: "/clientes-medicos/reporte", nuevaPestana: true }],
  },
];

/** Menú desplegable Altas / Modificación / Impresión. Se usa con mouse o teclado. */
export function MenuPrincipal() {
  const [abierto, setAbierto] = useState<string | null>(null);
  const contenedor = useRef<HTMLElement>(null);

  // Cerrar al hacer clic fuera del menú.
  useEffect(() => {
    if (!abierto) return;
    const alClic = (e: MouseEvent) => {
      if (!contenedor.current?.contains(e.target as Node)) setAbierto(null);
    };
    document.addEventListener("mousedown", alClic);
    return () => document.removeEventListener("mousedown", alClic);
  }, [abierto]);

  const items = (id: string) =>
    Array.from(document.querySelectorAll<HTMLElement>(`#menu-${id} [role="menuitem"]`));

  const enfocarItem = (id: string, indice: number) => {
    // Espera a que el menú se dibuje antes de mover el foco.
    requestAnimationFrame(() => {
      const lista = items(id);
      lista[(indice + lista.length) % lista.length]?.focus();
    });
  };

  const teclaBoton = (e: KeyboardEvent, id: string) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setAbierto(id);
      enfocarItem(id, e.key === "ArrowDown" ? 0 : -1);
    }
  };

  const teclaMenu = (e: KeyboardEvent, id: string) => {
    const lista = items(id);
    const actual = lista.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      enfocarItem(id, actual + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      enfocarItem(id, actual - 1);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setAbierto(null);
      document.getElementById(`boton-${id}`)?.focus();
    } else if (e.key === "Tab") {
      setAbierto(null);
    }
  };

  return (
    <nav ref={contenedor} aria-label="Menú principal" className="flex items-center gap-1">
      {MENUS.map((menu) => {
        const estaAbierto = abierto === menu.id;
        return (
          <div key={menu.id} className="relative">
            <button
              id={`boton-${menu.id}`}
              type="button"
              aria-haspopup="menu"
              aria-expanded={estaAbierto}
              aria-controls={`menu-${menu.id}`}
              onClick={() => setAbierto(estaAbierto ? null : menu.id)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setAbierto(null);
                else teclaBoton(e, menu.id);
              }}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition ${
                estaAbierto ? "bg-teal-50 text-teal-800" : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              {menu.texto}
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                className={`h-4 w-4 transition-transform ${estaAbierto ? "rotate-180" : ""}`}
                fill="currentColor"
              >
                <path d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.17l3.71-3.94a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z" />
              </svg>
            </button>
            {estaAbierto && (
              <div
                id={`menu-${menu.id}`}
                role="menu"
                aria-labelledby={`boton-${menu.id}`}
                onKeyDown={(e) => teclaMenu(e, menu.id)}
                className="absolute left-0 z-20 mt-1 min-w-52 rounded-xl border border-slate-200 bg-white p-1 shadow-lg"
              >
                {menu.opciones.map((o) => (
                  <Link
                    key={o.href}
                    href={o.href}
                    role="menuitem"
                    tabIndex={-1}
                    {...(o.nuevaPestana ? { target: "_blank", prefetch: false } : {})}
                    onClick={() => setAbierto(null)}
                    className="block rounded-lg px-3 py-2 text-sm text-slate-700 outline-none hover:bg-teal-50 hover:text-teal-800 focus:bg-teal-50 focus:text-teal-800"
                  >
                    {o.texto}
                  </Link>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}
