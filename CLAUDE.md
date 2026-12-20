# CLAUDE.md

Sistema web para registrar y consultar los clientes (pacientes) atendidos por cada médico, con login, menú Altas / Modificación / Impresión, pantallas de alta y edición de médicos y clientes con validación de datos, filtro por sexo, cálculo automático de edad y un reporte imprimible de pacientes mayores de 50 años.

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
- **Acceso a datos**: pasa por módulos `server-only` de `src/lib/` (`clientes.ts`, `medicos.ts`, `usuarios.ts`); las páginas y los archivos `actions.ts` (`"use server"`) llaman a esos módulos, no a Prisma directamente.
- **`EdadCli` se guarda en la base y se deriva de `FecNacCli`.** Toda escritura debe asignarla con `calcularEdad` (`crearCliente`/`actualizarCliente` en `src/lib/clientes.ts`, y el seed). `sincronizarEdades()` recalcula todas las edades y actualiza solo las filas que cambiaron; se ejecuta cada vez que se abre el reporte y con el botón "Sincronizar edades". `calcularEdad` lee las partes de la fecha de nacimiento en **UTC** (Prisma entrega las columnas `DATE` a medianoche UTC), pero "hoy" en hora local; esa asimetría es intencional y la cubre `src/lib/edad.test.ts`.
- **Renderizado**: `next.config.ts` activa `cacheComponents` y `partialPrefetching`. Las páginas que leen la sesión o la base en cada visita exportan `export const instant = false;` para no prerenderizarse; sigue ese patrón en las páginas dinámicas nuevas y consulta `node_modules/next/dist/docs/` para estas APIs en lugar de suponer el comportamiento de versiones anteriores de Next.js.
- **Rutas**: `/login` (formulario + acción `iniciarSesion` con `useActionState`), `/clientes-medicos` (la página del servidor arma las filas `FilaCliente[]`; `TablaClientes.tsx` es un componente cliente que aplica el filtro por sexo), `/clientes-medicos/reporte` ("LISTADO DE PACIENTES ADULTO MAYOR" imprimible, `EdadCli > 50`, se abre en otra pestaña; los estilos de impresión usan las variantes `print:` de Tailwind).
- **Menú y formularios**: `src/app/clientes-medicos/layout.tsx` pone en todas las pantallas internas el encabezado con `MenuPrincipal.tsx` (Altas, Modificación, Impresión) y Salir; lleva la clase `no-print` para que no salga en el reporte impreso. `/clientes-medicos/medicos` y `/clientes-medicos/clientes` son las listas con *Editar*; cada una tiene `nuevo/` y `[cod]/editar/`, que comparten `FormularioMedico.tsx` / `FormularioCliente.tsx` y la Server Action `guardarMedico` / `guardarCliente` (en `actions.ts`, ligada con `.bind(null, cod | null)`). `formulario.tsx` tiene `useFormulario` (validación en vivo, errores del servidor), `Campo` y `PieFormulario`. Al guardar se redirige a la lista con `?guardado=alta|edicion`.
- **Validaciones**: `src/lib/validaciones.ts` no depende de Next ni de la base, así que lo usan tanto el formulario como la Server Action, que vuelve a validar todo y es la que decide. Lo que necesita la base (carnet repetido, médico inexistente) se revisa solo en la Server Action. Pruebas en `src/lib/validaciones.test.ts`.
- Tailwind 4 se carga con una regla de loader de Turbopack (`@tailwindcss/turbopack`) en `next.config.ts`, no con PostCSS.

## Reglas de negocio (no cambiar sin pedirlo)

- **Nombres de campos fijos:** `CodUser`, `NomUser`, `ClaveUser`; `CodMed`, `NomMed`, `DirMed`, `EspecMed`; `CodCli`, `NomCli`, `DirCli`, `FecNacCli`, `CarnetCli`, `SexoCli`, `EdadCli`, `CodMed` (FK a Medico). `SexoCli` es el enum `M` / `F` y se muestra como Masculino / Femenino.
- **Login:** si `NomUser` no existe, el mensaje es exactamente `Usuario inexistente`; si la clave no coincide, exactamente `Clave incorrecta`. Si todo está bien, se crea la cookie y se redirige a `/clientes-medicos`. `ClaveUser` se guarda siempre como hash bcrypt, nunca en texto plano.
- **Edad:** `EdadCli` se calcula siempre con `calcularEdad` y nunca se escribe a mano. Se guarda al crear o actualizar un cliente (usa `crearCliente` / `actualizarCliente` de `src/lib/clientes.ts`). `FecNacCli` es una columna DATE que llega a medianoche UTC, así que se leen sus partes en UTC.
- **Sincronizar edades:** `sincronizarEdades()` recalcula la edad de todos y guarda solo las que cambiaron. Se ejecuta al abrir el reporte y con el botón de la grilla.
- **Menú:** Altas (Nuevo médico, Nuevo cliente), Modificación (Médicos, Clientes) e Impresión (Reporte adulto mayor, en otra pestaña). No hay opción de borrar.
- **Validaciones** (cliente y servidor; los espacios de más se limpian al guardar):
  - Nombres (`NomMed`, `NomCli`): 3 a 100 caracteres, solo letras, espacios y puntos (para "Dr." / "Dra."), y cada palabra empieza con mayúscula.
  - Direcciones (`DirMed`, `DirCli`): 5 a 150 caracteres, letras, números y `. , # - /`; cada palabra que empieza con letra va con mayúscula (ej. `Avenida Republica 123`).
  - Excepción: `de`, `del` y `los` pueden ir en minúscula, salvo como primera palabra (ej. `María de los Ángeles`, `Av. 6 de Agosto`).
  - `EspecMed`: 3 a 80 caracteres, solo letras y espacios, empieza con mayúscula.
  - `FecNacCli`: fecha real, no futura y de hace 120 años o menos.
  - `CarnetCli`: 5 a 10 dígitos con complemento opcional (`4567890-1A`), se guarda en mayúsculas y no puede repetirse entre clientes (se revisa en la Server Action; no hay índice único en la base).
  - `SexoCli` M/F obligatorio; `CodMed` obligatorio y debe existir.
- **Reporte:** título centrado exacto `LISTADO DE PACIENTES ADULTO MAYOR`, fecha de emisión y total de registros. Lista solo `EdadCli > 50` (los de 50 exactos no salen). Columnas exactas: `CodCli`, `NomCli`, `DirCli`, `NomMed`, `EspecMed`. Los estilos de impresión están en `globals.css` (`@media print`, clase `.no-print`).

## Notas para trabajar en el código

- Antes de usar una API de Next.js, revisa `node_modules/next/dist/docs/` (ver AGENTS.md): esta versión cambia convenciones.
- Las páginas que leen cookies o la base llevan `export const instant = false;` porque `cacheComponents` está activo.
- El enlace a `/clientes-medicos/reporte` lleva `prefetch={false}`: el reporte sincroniza edades al renderizarse y un prefetch lo ejecutaría sin que nadie lo abra.
- Las consultas traen el médico con `include` (`NomMed`, `EspecMed`).
- Con `cacheComponents`, Next deja ocultas en el DOM las pantallas visitadas antes: en pruebas de navegador, filtra con `:visible` o por rol y nombre.
- Textos de la interfaz y comentarios en español.

