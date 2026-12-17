import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Clientes y Médicos",
  description: "Consulta de clientes atendidos por médicos",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
