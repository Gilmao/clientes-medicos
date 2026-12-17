# CLAUDE.md

Este archivo orienta a Claude Code (claude.ai/code) al trabajar con el código de este repositorio.

@AGENTS.md

## Proyecto

Next.js 16.5 (App Router, Turbopack) · React 19 · TypeScript · Prisma 7 (PostgreSQL con `@prisma/adapter-pg`) · Tailwind CSS 4 · Vitest. El código, los identificadores, los comentarios y los textos de la interfaz están en español; mantenlo así. Los nombres de columna siguen la nomenclatura original del enunciado (`CodCli`, `NomCli`, `FecNacCli`, `EdadCli`, `CodMed`, `NomUser`, `ClaveUser`…) y se mapean a tablas en minúsculas (`cliente`, `medico`, `usuario`) con `@@map`; no los renombres.

## Comandos

| Comando | Para qué sirve |
| --- | --- |
| `npm run dev` | Servidor de desarrollo (http://localhost:3000, usuario `admin` / `admin123` después del seed) |
| `npm run build` / `npm start` | Compilar / servir la versión de producción |
| `npm run lint` | ESLint (configuración plana, `eslint-config-next`) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest, todas las pruebas (`vitest run`) |
| `npx vitest run src/lib/edad.test.ts -t "cumple años hoy"` | Un solo archivo / una sola prueba |
| `npm run db:migrate` | Nueva migración tras editar `prisma/schema.prisma` |
| `npx prisma migrate deploy` | Aplicar las migraciones existentes (primera instalación) |
| `npm run db:seed` | Borrar y recargar los datos de prueba (`prisma/seed.ts`, se ejecuta con `tsx`) |
| `npm run db:reset` | Borrar la base, volver a migrar y recargar los datos |

`.env` necesita `DATABASE_URL` (PostgreSQL) y `SESSION_SECRET` (32 caracteres o más; si no, `src/lib/token.ts` lanza un error). El README menciona `.env.example`, pero ese archivo no está en el repositorio.

## Arquitectura

- **El cliente de Prisma se genera** en `src/generated/prisma` (ignorado por git, lo crea `postinstall` → `prisma generate`). Importa desde `@/generated/prisma/client`, no desde `@prisma/client`. Vuelve a ejecutar `npx prisma generate` tras cambiar el esquema. La configuración de Prisma (URL de la base, comando del seed) está en `prisma.config.ts`, no en `schema.prisma`. `src/lib/prisma.ts` contiene el cliente único.
- **Autenticación**: JWT propio (HS256, `jose`) en una cookie httpOnly `sesion`, de 8 horas:
  - `src/lib/token.ts`: firma y verificación, sin importar nada de Next.js, para poder usarse en el proxy.
  - `src/lib/session.ts`: funciones de cookie `server-only` (`crearSesion`, `leerSesion`, `borrarSesion`).
  - `src/proxy.ts`: el reemplazo de `middleware.ts` en Next 16; sin sesión, redirige `/clientes-medicos/*` a `/login`; con sesión, redirige `/` y `/login` a la grilla.
  - Las páginas y Server Actions también llaman a `leerSesion()` por su cuenta; mantén esa doble verificación en las páginas y acciones protegidas nuevas.
  - `src/lib/usuarios.ts` valida contra `usuario` con bcrypt; los mensajes exactos "Usuario inexistente" / "Clave incorrecta" son un requisito.
- **Acceso a datos**: pasa por módulos `server-only` de `src/lib/` (`clientes.ts`, `usuarios.ts`); las páginas y los archivos `actions.ts` (`"use server"`) llaman a esos módulos, no a Prisma directamente.
- **`EdadCli` se guarda en la base y se deriva de `FecNacCli`.** Toda escritura debe asignarla con `calcularEdad` (`crearCliente`/`actualizarCliente` en `src/lib/clientes.ts`, y el seed). `sincronizarEdades()` recalcula todas las edades y actualiza solo las filas que cambiaron; se ejecuta cada vez que se abre el reporte y con el botón "Sincronizar edades". `calcularEdad` lee las partes de la fecha de nacimiento en **UTC** (Prisma entrega las columnas `DATE` a medianoche UTC), pero "hoy" en hora local; esa asimetría es intencional y la cubre `src/lib/edad.test.ts`.
- **Renderizado**: `next.config.ts` activa `cacheComponents` y `partialPrefetching`. Las páginas que leen la sesión o la base en cada visita exportan `export const instant = false;` para no prerenderizarse; sigue ese patrón en las páginas dinámicas nuevas y consulta `node_modules/next/dist/docs/` para estas APIs en lugar de suponer el comportamiento de versiones anteriores de Next.js.
- **Rutas**: `/login` (formulario + acción `iniciarSesion` con `useActionState`), `/clientes-medicos` (la página del servidor arma las filas `FilaCliente[]`; `TablaClientes.tsx` es un componente cliente que aplica el filtro por sexo), `/clientes-medicos/reporte` ("LISTADO DE PACIENTES ADULTO MAYOR" imprimible, `EdadCli > 50`, se abre en otra pestaña; los estilos de impresión usan las variantes `print:` de Tailwind).
- Tailwind 4 se carga con una regla de loader de Turbopack (`@tailwindcss/turbopack`) en `next.config.ts`, no con PostCSS.
