"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sincronizarEdades } from "@/lib/clientes";
import { borrarSesion, leerSesion } from "@/lib/session";

export async function cerrarSesion() {
  await borrarSesion();
  redirect("/login");
}

export async function sincronizarEdadesAction(): Promise<{ actualizados: number }> {
  if (!(await leerSesion())) redirect("/login");
  const actualizados = await sincronizarEdades();
  revalidatePath("/clientes-medicos");
  return { actualizados };
}
