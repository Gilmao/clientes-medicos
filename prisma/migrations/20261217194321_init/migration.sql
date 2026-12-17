-- CreateEnum
CREATE TYPE "Sexo" AS ENUM ('M', 'F');

-- CreateTable
CREATE TABLE "usuario" (
    "CodUser" SERIAL NOT NULL,
    "NomUser" VARCHAR(50) NOT NULL,
    "ClaveUser" VARCHAR(100) NOT NULL,

    CONSTRAINT "usuario_pkey" PRIMARY KEY ("CodUser")
);

-- CreateTable
CREATE TABLE "medico" (
    "CodMed" SERIAL NOT NULL,
    "NomMed" VARCHAR(100) NOT NULL,
    "DirMed" VARCHAR(150) NOT NULL,
    "EspecMed" VARCHAR(80) NOT NULL,

    CONSTRAINT "medico_pkey" PRIMARY KEY ("CodMed")
);

-- CreateTable
CREATE TABLE "cliente" (
    "CodCli" SERIAL NOT NULL,
    "NomCli" VARCHAR(100) NOT NULL,
    "DirCli" VARCHAR(150) NOT NULL,
    "FecNacCli" DATE NOT NULL,
    "CarnetCli" VARCHAR(20) NOT NULL,
    "SexoCli" "Sexo" NOT NULL,
    "EdadCli" INTEGER NOT NULL,
    "CodMed" INTEGER NOT NULL,

    CONSTRAINT "cliente_pkey" PRIMARY KEY ("CodCli")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuario_NomUser_key" ON "usuario"("NomUser");

-- CreateIndex
CREATE INDEX "cliente_CodMed_idx" ON "cliente"("CodMed");

-- CreateIndex
CREATE INDEX "cliente_EdadCli_idx" ON "cliente"("EdadCli");

-- AddForeignKey
ALTER TABLE "cliente" ADD CONSTRAINT "cliente_CodMed_fkey" FOREIGN KEY ("CodMed") REFERENCES "medico"("CodMed") ON DELETE RESTRICT ON UPDATE CASCADE;
