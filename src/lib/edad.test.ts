import { describe, expect, it } from "vitest";
import { calcularEdad } from "./edad";

const fecha = (iso: string) => new Date(`${iso}T00:00:00Z`); // como llega un DATE desde Prisma
const hoyLocal = (a: number, m: number, d: number) => new Date(a, m - 1, d, 12);

describe("calcularEdad", () => {
  it("cumple años hoy", () => {
    expect(calcularEdad(fecha("1970-12-17"), hoyLocal(2026, 12, 17))).toBe(56);
  });
  it("cumple años mañana", () => {
    expect(calcularEdad(fecha("1970-12-18"), hoyLocal(2026, 12, 17))).toBe(55);
  });
  it("cumplió ayer", () => {
    expect(calcularEdad(fecha("1970-12-16"), hoyLocal(2026, 12, 17))).toBe(56);
  });
  it("mes de nacimiento posterior", () => {
    expect(calcularEdad(fecha("1976-01-01"), hoyLocal(2026, 12, 17))).toBe(50);
  });
  it("nacido un 29 de febrero, año no bisiesto", () => {
    expect(calcularEdad(fecha("1960-02-29"), hoyLocal(2027, 2, 28))).toBe(66);
    expect(calcularEdad(fecha("1960-02-29"), hoyLocal(2027, 3, 1))).toBe(67);
  });
});
