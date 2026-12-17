/**
 * Edad exacta en años cumplidos.
 * FecNacCli es una columna DATE: Prisma la entrega a medianoche UTC,
 * por eso se leen sus partes en UTC (si no, en zonas horarias negativas
 * la fecha se correría un día hacia atrás).
 */
export function calcularEdad(fecNac: Date, hoy: Date = new Date()): number {
  let edad = hoy.getFullYear() - fecNac.getUTCFullYear();
  const mes = hoy.getMonth() - fecNac.getUTCMonth();
  if (mes < 0 || (mes === 0 && hoy.getDate() < fecNac.getUTCDate())) {
    edad--;
  }
  return edad;
}
