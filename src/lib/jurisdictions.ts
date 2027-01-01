export const DEFAULT_JURISDICTION = "LPA";

export type SharedJurisdiction = { id: string; name: string; scheme: "6+6" | "7+5" };

// Única lista de jurisdicciones para el catálogo y los formularios. La Pampa va primera.
export const JURISDICTIONS: SharedJurisdiction[] = [
  { id: "LPA", name: "La Pampa", scheme: "6+6" },
  { id: "CABA", name: "Ciudad Autónoma de Buenos Aires", scheme: "7+5" },
  { id: "BA", name: "Buenos Aires", scheme: "6+6" },
  { id: "CAT", name: "Catamarca", scheme: "6+6" },
  { id: "CHA", name: "Chaco", scheme: "7+5" },
  { id: "CHU", name: "Chubut", scheme: "6+6" },
  { id: "CBA", name: "Córdoba", scheme: "6+6" },
  { id: "COR", name: "Corrientes", scheme: "6+6" },
  { id: "ER", name: "Entre Ríos", scheme: "6+6" },
  { id: "FOR", name: "Formosa", scheme: "6+6" },
  { id: "JUJ", name: "Jujuy", scheme: "7+5" },
  { id: "LRI", name: "La Rioja", scheme: "7+5" },
  { id: "MZA", name: "Mendoza", scheme: "7+5" },
  { id: "MIS", name: "Misiones", scheme: "7+5" },
  { id: "NEU", name: "Neuquén", scheme: "7+5" },
  { id: "RNE", name: "Río Negro", scheme: "7+5" },
  { id: "SAL", name: "Salta", scheme: "7+5" },
  { id: "SJU", name: "San Juan", scheme: "6+6" },
  { id: "SLU", name: "San Luis", scheme: "6+6" },
  { id: "SCR", name: "Santa Cruz", scheme: "7+5" },
  { id: "SFE", name: "Santa Fe", scheme: "7+5" },
  { id: "SDE", name: "Santiago del Estero", scheme: "7+5" },
  { id: "TDF", name: "Tierra del Fuego", scheme: "6+6" },
  { id: "TUC", name: "Tucumán", scheme: "6+6" },
];

export function jurisdictionName(id: string) {
  return JURISDICTIONS.find((item) => item.id === id)?.name ?? "";
}
