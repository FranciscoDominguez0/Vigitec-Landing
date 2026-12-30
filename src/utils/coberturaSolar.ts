export const PROVINCIAS_COBERTURA_SOLAR = ["Coclé"] as const;

export type ProvinciaCoberturaSolar = (typeof PROVINCIAS_COBERTURA_SOLAR)[number];

export const MENSAJE_FUERA_DE_COBERTURA_SOLAR =
  "Por el momento, nuestros proyectos solares están disponibles únicamente en la provincia de Coclé.";

export function esProvinciaConCoberturaSolar(provincia: string): boolean {
  const normalizada = provincia.trim();
  return (PROVINCIAS_COBERTURA_SOLAR as readonly string[]).includes(normalizada);
}
