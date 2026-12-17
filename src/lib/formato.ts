/** dd/mm/aaaa de una columna DATE (llega a medianoche UTC). */
export function formatoFecha(fecha: Date): string {
  return fecha.toLocaleDateString("es-BO", { timeZone: "UTC" });
}
