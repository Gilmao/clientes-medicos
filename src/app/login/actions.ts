"use server";

import { redirect } from "next/navigation";
import { crearSesion } from "@/lib/session";
import { validarCredenciales } from "@/lib/usuarios";

export type EstadoLogin = { error?: string; nomUser?: string };

export async function iniciarSesion(_previo: EstadoLogin, formData: FormData): Promise<EstadoLogin> {
  const nomUser = String(formData.get("NomUser") ?? "").trim();
  const clave = String(formData.get("ClaveUser") ?? "");

  if (!nomUser || !clave) {
    return { error: "Ingrese usuario y clave", nomUser };
  }

  const resultado = await validarCredenciales(nomUser, clave);
  if (!resultado.ok) {
    return { error: resultado.error, nomUser };
  }

  await crearSesion({ codUser: resultado.codUser, nomUser: resultado.nomUser });
  redirect("/clientes-medicos");
}
