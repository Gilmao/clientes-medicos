# Clientes y Médicos

Next.js 16 (App Router) · TypeScript · Prisma 7 · PostgreSQL · Tailwind CSS 4

- **Login** (`/login`) contra la tabla `usuario`, con los mensajes "Usuario inexistente" y "Clave incorrecta". La sesión es una cookie httpOnly firmada (8 horas).
- **Grilla** (`/clientes-medicos`): clientes con su médico, filtro por sexo, botones *Sincronizar edades*, *Imprimir Reporte* y *Salir*.
- **Menú** Altas / Modificación / Impresión en todas las pantallas internas.
- **Médicos** (`/clientes-medicos/medicos`) y **Clientes** (`/clientes-medicos/clientes`): listas con *Editar*, y pantallas de alta y modificación. Todos los campos se validan; nombres y direcciones deben empezar cada palabra con mayúscula (de, del y los pueden ir en minúscula).
- **Reporte** (`/clientes-medicos/reporte`): "LISTADO DE PACIENTES ADULTO MAYOR", solo `EdadCli > 50`, listo para imprimir o guardar como PDF.

## Puesta en marcha (Windows)

Necesitas Node.js 20.9 o superior y PostgreSQL.

1. Crea la base de datos (en pgAdmin o en `psql`):
   ```sql
   CREATE DATABASE clientes_medicos;
   ```
2. Copia `.env.example` a `.env` y pon tu usuario y clave de PostgreSQL en `DATABASE_URL`. Cambia `SESSION_SECRET` por un texto largo cualquiera (32 caracteres o más).
   ```powershell
   copy .env.example .env
   ```
3. Instala, crea las tablas y carga los datos de prueba:
   ```powershell
   npm install
   npx prisma migrate deploy
   npm run db:seed
   ```
4. Arranca:
   ```powershell
   npm run dev
   ```
   Abre http://localhost:3000 e ingresa con **admin / admin123**.

## Comandos útiles

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` y `npm start` | Versión de producción |
| `npm run db:migrate` | Crea una migración nueva tras cambiar `prisma/schema.prisma` |
| `npm run db:seed` | Borra los datos y vuelve a cargar los de prueba |
| `npm test` | Pruebas del cálculo de edad y de las validaciones |
| `npm run typecheck` | Revisión de tipos |

## Edad (`EdadCli`)

`src/lib/edad.ts` calcula la edad exacta desde `FecNacCli`. Se guarda al crear o actualizar un cliente (`src/lib/clientes.ts`) y en el seed. Como la edad cambia con los cumpleaños, `sincronizarEdades()` la recalcula para todos y guarda solo las que cambiaron. Se ejecuta sola al abrir el reporte y con el botón *Sincronizar edades* de la grilla.

## Estructura

```
prisma/schema.prisma        modelos Usuario, Medico, Cliente
prisma/seed.ts              admin, 3 médicos, 8 clientes
prisma/migrations/          migración inicial
src/proxy.ts                protege /clientes-medicos
src/lib/                    prisma, edad, sesión, usuarios, clientes, médicos, validaciones
src/app/login/              pantalla y Server Action de login
src/app/clientes-medicos/   menú, grilla, filtro, sincronizar, salir
src/app/clientes-medicos/medicos/    lista, alta y modificación de médicos
src/app/clientes-medicos/clientes/   lista, alta y modificación de clientes
src/app/clientes-medicos/reporte/   reporte imprimible
```
