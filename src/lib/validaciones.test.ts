import { describe, expect, it } from "vitest";
import {
  normalizarCarnet,
  palabraSinMayuscula,
  validarCarnet,
  validarCliente,
  validarCodMed,
  validarDireccion,
  validarEspecialidad,
  validarFechaNacimiento,
  validarMedico,
  validarNombre,
  validarSexo,
} from "./validaciones";

const hoy = new Date(2026, 11, 20, 12); // 20/12/2026, hora local

describe("mayúscula al inicio de cada palabra", () => {
  it("acepta palabras con mayúscula", () => {
    expect(palabraSinMayuscula("Carlos Terceros")).toBeNull();
    expect(palabraSinMayuscula("Avenida Republica")).toBeNull();
  });
  it("señala la primera palabra en minúscula", () => {
    expect(palabraSinMayuscula("Avenida republica")).toBe("republica");
    expect(palabraSinMayuscula("carlos Terceros")).toBe("carlos");
  });
  it("permite de, del y los en minúscula, pero no al inicio", () => {
    expect(palabraSinMayuscula("María de los Ángeles")).toBeNull();
    expect(palabraSinMayuscula("Calle del Carmen")).toBeNull();
    expect(palabraSinMayuscula("de la Fuente")).toBe("de");
    expect(palabraSinMayuscula("Juan de la Cruz")).toBe("la");
  });
  it("también acepta los conectores en mayúscula", () => {
    expect(palabraSinMayuscula("María De Los Ángeles")).toBeNull();
  });
  it("revisa letras con tilde y ñ", () => {
    expect(palabraSinMayuscula("Ñuflo Ávila")).toBeNull();
    expect(palabraSinMayuscula("Juan ñuflo")).toBe("ñuflo");
    expect(palabraSinMayuscula("Juan álvarez")).toBe("álvarez");
  });
});

describe("validarNombre", () => {
  it("acepta nombres válidos y títulos con punto", () => {
    expect(validarNombre("Carlos Terceros")).toBeNull();
    expect(validarNombre("Dra. Ana Rojas")).toBeNull();
    expect(validarNombre("  Carlos   Terceros ")).toBeNull();
  });
  it("rechaza vacío, números, signos y minúsculas", () => {
    expect(validarNombre("   ")).toBe("Ingrese el nombre");
    expect(validarNombre("Carlos 2")).toMatch(/solo puede tener letras/);
    expect(validarNombre("Carlos@")).toMatch(/solo puede tener letras/);
    expect(validarNombre("Carlos terceros")).toBe("Cada palabra debe comenzar con mayúscula: «terceros»");
    expect(validarNombre("Al")).toMatch(/al menos 3/);
    expect(validarNombre("A" + "a".repeat(100))).toMatch(/máximo 100/);
  });
});

describe("validarDireccion", () => {
  it("acepta direcciones con números y signos", () => {
    expect(validarDireccion("Avenida Republica 123")).toBeNull();
    expect(validarDireccion("Av. 6 de Agosto 1500")).toBeNull();
    expect(validarDireccion("Calle Sucre #455, Piso 2-B")).toBeNull();
  });
  it("rechaza minúsculas, signos raros y direcciones sin palabras", () => {
    expect(validarDireccion("Avenida republica")).toBe("Cada palabra debe comenzar con mayúscula: «republica»");
    expect(validarDireccion("Calle Sucre * 4")).toMatch(/solo puede tener/);
    expect(validarDireccion("12345")).toMatch(/al menos una palabra/);
    expect(validarDireccion("")).toBe("Ingrese la dirección");
  });
});

describe("validarEspecialidad", () => {
  it("acepta y rechaza", () => {
    expect(validarEspecialidad("Medicina General")).toBeNull();
    expect(validarEspecialidad("cardiología")).toBe("La especialidad debe comenzar con mayúscula");
    expect(validarEspecialidad("Cardio 2")).toMatch(/solo puede tener letras/);
    expect(validarEspecialidad("")).toBe("Ingrese la especialidad");
  });
});

describe("validarFechaNacimiento", () => {
  it("acepta fechas pasadas y hoy", () => {
    expect(validarFechaNacimiento("1974-03-10", hoy)).toBeNull();
    expect(validarFechaNacimiento("2026-12-20", hoy)).toBeNull();
  });
  it("rechaza vacía, inexistente, futura y de hace más de 120 años", () => {
    expect(validarFechaNacimiento("", hoy)).toBe("Ingrese la fecha de nacimiento");
    expect(validarFechaNacimiento("2025-02-30", hoy)).toBe("La fecha de nacimiento no es válida");
    expect(validarFechaNacimiento("2026-12-21", hoy)).toBe("La fecha de nacimiento no puede ser futura");
    expect(validarFechaNacimiento("1905-12-20", hoy)).toMatch(/más de 120 años/);
    expect(validarFechaNacimiento("1906-12-19", hoy)).toBeNull();
  });
});

describe("validarCarnet", () => {
  it("acepta dígitos con complemento opcional", () => {
    expect(validarCarnet("4567890")).toBeNull();
    expect(validarCarnet("4567890-1A")).toBeNull();
    expect(normalizarCarnet(" 4567890-1a ")).toBe("4567890-1A");
    expect(validarCarnet(" 4567890-1a ")).toBeNull();
  });
  it("rechaza vacío, muy corto, letras y complemento mal formado", () => {
    expect(validarCarnet("")).toBe("Ingrese el carnet");
    expect(validarCarnet("1234")).toMatch(/de 5 a 10 dígitos/);
    expect(validarCarnet("12345678901")).toMatch(/de 5 a 10 dígitos/);
    expect(validarCarnet("ABC12345")).toMatch(/de 5 a 10 dígitos/);
    expect(validarCarnet("4567890-ABC")).toMatch(/de 5 a 10 dígitos/);
  });
});

describe("sexo y médico", () => {
  it("valida", () => {
    expect(validarSexo("M")).toBeNull();
    expect(validarSexo("F")).toBeNull();
    expect(validarSexo("X")).toBe("Seleccione el sexo");
    expect(validarCodMed("3")).toBeNull();
    expect(validarCodMed("")).toBe("Seleccione el médico");
    expect(validarCodMed("0")).toBe("Seleccione el médico");
    expect(validarCodMed("abc")).toBe("Seleccione el médico");
  });
});

describe("validarMedico y validarCliente", () => {
  it("devuelve los datos limpios si todo está bien", () => {
    expect(validarMedico({ NomMed: " Dr.  Luis Paredes ", DirMed: "Calle Sucre 455", EspecMed: "Pediatría" })).toEqual({
      ok: true,
      datos: { NomMed: "Dr. Luis Paredes", DirMed: "Calle Sucre 455", EspecMed: "Pediatría" },
    });
    const r = validarCliente({
      NomCli: "Carlos Terceros",
      DirCli: "Avenida Republica 12",
      FecNacCli: "1970-05-14",
      CarnetCli: "4567890-1a",
      SexoCli: "M",
      CodMed: "2",
    });
    expect(r).toEqual({
      ok: true,
      datos: {
        NomCli: "Carlos Terceros",
        DirCli: "Avenida Republica 12",
        FecNacCli: new Date("1970-05-14T00:00:00Z"),
        CarnetCli: "4567890-1A",
        SexoCli: "M",
        CodMed: 2,
      },
    });
  });
  it("devuelve un error por cada campo inválido", () => {
    const r = validarCliente({ NomCli: "carlos", DirCli: "", FecNacCli: "", CarnetCli: "x", SexoCli: "", CodMed: "" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errores).sort()).toEqual(["CarnetCli", "CodMed", "DirCli", "FecNacCli", "NomCli", "SexoCli"]);
  });
});
