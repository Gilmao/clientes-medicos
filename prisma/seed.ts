import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Sexo } from "../src/generated/prisma/client";
import { calcularEdad } from "../src/lib/edad";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const fecha = (iso: string) => new Date(`${iso}T00:00:00Z`);

async function main() {
  // Deja las tablas limpias y reinicia los códigos para que el seed se pueda repetir.
  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE "cliente", "medico", "usuario" RESTART IDENTITY CASCADE',
  );

  await prisma.usuario.create({
    data: { NomUser: "admin", ClaveUser: await bcrypt.hash("admin123", 10) },
  });

  const [cardio, pedia, general] = await Promise.all([
    prisma.medico.create({
      data: { NomMed: "Dra. Ana Rojas", DirMed: "Av. Arce 2140", EspecMed: "Cardiología" },
    }),
    prisma.medico.create({
      data: { NomMed: "Dr. Luis Paredes", DirMed: "Calle Sucre 455", EspecMed: "Pediatría" },
    }),
    prisma.medico.create({
      data: { NomMed: "Dr. Jorge Vargas", DirMed: "Av. Busch 1010", EspecMed: "Medicina General" },
    }),
  ]);

  // Elena Flores tiene exactamente 50 años: sirve para comprobar que NO sale en el reporte (> 50).
  const clientes = [
    { NomCli: "María Quispe", DirCli: "Calle Comercio 120", FecNacCli: "1974-03-10", CarnetCli: "4512367", SexoCli: Sexo.F, CodMed: cardio.CodMed },
    { NomCli: "Carlos Mamani", DirCli: "Av. Ballivián 880", FecNacCli: "1965-06-21", CarnetCli: "3321456", SexoCli: Sexo.M, CodMed: cardio.CodMed },
    { NomCli: "Rosa Choque", DirCli: "Calle Junín 45", FecNacCli: "1956-09-02", CarnetCli: "2214567", SexoCli: Sexo.F, CodMed: general.CodMed },
    { NomCli: "Pedro Gutiérrez", DirCli: "Av. América 302", FecNacCli: "1941-11-30", CarnetCli: "1102345", SexoCli: Sexo.M, CodMed: general.CodMed },
    { NomCli: "Elena Flores", DirCli: "Calle Potosí 77", FecNacCli: "1976-05-14", CarnetCli: "5678123", SexoCli: Sexo.F, CodMed: cardio.CodMed },
    { NomCli: "Jorge Limachi", DirCli: "Av. 6 de Agosto 1500", FecNacCli: "1990-08-08", CarnetCli: "7345612", SexoCli: Sexo.M, CodMed: general.CodMed },
    { NomCli: "Lucía Torrez", DirCli: "Calle Bolívar 9", FecNacCli: "2015-02-03", CarnetCli: "12893456", SexoCli: Sexo.F, CodMed: pedia.CodMed },
    { NomCli: "Diego Villca", DirCli: "Av. Perú 640", FecNacCli: "1998-12-25", CarnetCli: "9012345", SexoCli: Sexo.M, CodMed: pedia.CodMed },
  ];

  for (const c of clientes) {
    const fecNac = fecha(c.FecNacCli);
    await prisma.cliente.create({ data: { ...c, FecNacCli: fecNac, EdadCli: calcularEdad(fecNac) } });
  }

  console.log(`Seed listo: 1 usuario (admin / admin123), 3 médicos, ${clientes.length} clientes.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
