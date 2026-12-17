import { redirect } from "next/navigation";

// La raíz lleva al login; si ya hay sesión, proxy.ts redirige directo a la grilla.
export default function Inicio() {
  redirect("/login");
}
