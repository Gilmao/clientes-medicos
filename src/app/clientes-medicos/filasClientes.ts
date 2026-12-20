import "server-only";
import type { ClienteConMedico } from "@/lib/clientes";
import { formatoFecha } from "@/lib/formato";
import type { FilaCliente } from "./TablaClientes";

/** Convierte los clientes de la base en filas para TablaClientes. */
export function aFilas(clientes: ClienteConMedico[]): FilaCliente[] {
  return clientes.map((c) => ({
    CodCli: c.CodCli,
    NomCli: c.NomCli,
    DirCli: c.DirCli,
    FecNacCli: formatoFecha(c.FecNacCli),
    CarnetCli: c.CarnetCli,
    SexoCli: c.SexoCli,
    EdadCli: c.EdadCli,
    NomMed: c.medico.NomMed,
    EspecMed: c.medico.EspecMed,
  }));
}
