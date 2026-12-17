import { FormularioLogin } from "./FormularioLogin";

export const metadata = { title: "Iniciar sesión" };

export default function PaginaLogin() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-center text-2xl font-bold text-slate-900">Clientes y Médicos</h1>
        <p className="mb-6 mt-1 text-center text-sm text-slate-500">Ingrese sus credenciales</p>
        <FormularioLogin />
      </div>
    </main>
  );
}
