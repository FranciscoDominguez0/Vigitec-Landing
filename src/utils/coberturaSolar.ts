export const PROVINCIAS_COBERTURA_SOLAR = [
  "Coclé",
  "Herrera",
  "Los Santos",
  "Veraguas",
  "Chiriquí",
] as const;

export type ProvinciaCoberturaSolar = (typeof PROVINCIAS_COBERTURA_SOLAR)[number];

export const MENSAJE_FUERA_DE_COBERTURA_SOLAR =
  "Por el momento, nuestros proyectos solares están disponibles únicamente en Provincias Centrales (Coclé, Herrera, Los Santos y Veraguas) y Chiriquí.";

export function esProvinciaConCoberturaSolar(provincia: string): boolean {
  const normalizada = provincia.trim();
  return (PROVINCIAS_COBERTURA_SOLAR as readonly string[]).includes(normalizada);
}
