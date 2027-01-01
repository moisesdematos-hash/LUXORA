import type { ConceptId } from "@/lib/types";
import { getConceptById } from "./concepts";

export const SPACE_DEMO_IMAGES: Record<string, string> = {
  living: "/images/spaces/living-luxury.jpg",
  dining: "/images/spaces/dining-luxury.jpg",
  kitchen: "/images/spaces/kitchen-luxury.jpg",
  kids: "/images/spaces/kids-room-luxury.jpg",
  bathroom: "/images/spaces/bathroom-luxury.jpg",
  corridor: "/images/spaces/corridor-luxury.jpg",
  entrance: "/images/spaces/entrance-luxury.jpg",
  office: "/images/spaces/office-luxury.jpg",
  balcony: "/images/spaces/balcony-luxury.jpg",
  backyard: "/images/spaces/backyard-luxury.jpg",
  garden: "/images/spaces/garden-terrace-luxury.jpg",
  pool: "/images/spaces/pool-pergola-luxury.jpg",
};

export interface SpaceGalleryEntry {
  id: string;
  title: string;
  group: "interiores" | "exteriores";
  subtitle: string;
  image: string;
  idealFor: string;
}

export const SPACE_GALLERY_ENTRIES: SpaceGalleryEntry[] = [
  { id: "sp-living", title: "Sala de Estar", group: "interiores", subtitle: "Sofá bouclé em L, painel ripado e travertino", image: SPACE_DEMO_IMAGES.living, idealFor: "Residências & Suites" },
  { id: "sp-dining", title: "Sala de Jantar", group: "interiores", subtitle: "Mesa em travertino, cadeiras bouclé e lustre linear", image: SPACE_DEMO_IMAGES.dining, idealFor: "Interiores" },
  { id: "sp-kitchen", title: "Cozinha de Autor", group: "interiores", subtitle: "Ilha em mármore branco, latão escovado e luz 2700K", image: SPACE_DEMO_IMAGES.kitchen, idealFor: "Interiores" },
  { id: "sp-kids", title: "Quarto Infantil", group: "interiores", subtitle: "Paleta suave, carvalho claro e segurança acolhedora", image: SPACE_DEMO_IMAGES.kids, idealFor: "Interiores" },
  { id: "sp-bathroom", title: "Casa de Banho Spa", group: "interiores", subtitle: "Mármore creme, banheira escultural e espelho LED", image: SPACE_DEMO_IMAGES.bathroom, idealFor: "Interiores" },
  { id: "sp-corridor", title: "Corredor / Galeria", group: "interiores", subtitle: "Painel ripado, passadeira em taupe e arandelas quentes", image: SPACE_DEMO_IMAGES.corridor, idealFor: "Interiores" },
  { id: "sp-entrance", title: "Entrada / Hall", group: "interiores", subtitle: "Consola em travertino, espelho retroiluminado e lustre", image: SPACE_DEMO_IMAGES.entrance, idealFor: "Interiores" },
  { id: "sp-office", title: "Escritório Executivo", group: "interiores", subtitle: "Nogueira escura, pele conhaque e estante iluminada", image: SPACE_DEMO_IMAGES.office, idealFor: "Interiores" },
  { id: "sp-balcony", title: "Varanda / Terraço", group: "exteriores", subtitle: "Lounge em teca ao entardecer com vista panorâmica", image: SPACE_DEMO_IMAGES.balcony, idealFor: "Exteriores" },
  { id: "sp-backyard", title: "Quintal & Área Gourmet", group: "exteriores", subtitle: "Pérgola ripada de sombra, mesa exterior e fire pit", image: SPACE_DEMO_IMAGES.backyard, idealFor: "Exteriores" },
  { id: "sp-garden", title: "Jardim Iluminado", group: "exteriores", subtitle: "Caminho em pedra, oliveiras e balizadores 2700K", image: SPACE_DEMO_IMAGES.garden, idealFor: "Exteriores" },
  { id: "sp-pool", title: "Piscina & Pérgola", group: "exteriores", subtitle: "Borda infinita turquesa, deck em teca e sombra", image: SPACE_DEMO_IMAGES.pool, idealFor: "Exteriores" },
];

/**
 * Returns the best matching photorealistic reference image for any roomType,
 * ensuring great visuals even in 100% offline / no-AI demo mode.
 */
export function getBestSpaceImage(roomType: string, conceptId: ConceptId): string {
  const lower = roomType.toLowerCase();

  if (lower.includes("cozinha")) return SPACE_DEMO_IMAGES.kitchen;
  if (lower.includes("jantar")) return SPACE_DEMO_IMAGES.dining;
  if (lower.includes("estar")) return SPACE_DEMO_IMAGES.living;
  if (lower.includes("infantil") || lower.includes("criança")) return SPACE_DEMO_IMAGES.kids;
  if (lower.includes("banho") || lower.includes("lavatório")) return SPACE_DEMO_IMAGES.bathroom;
  if (lower.includes("corredor") || lower.includes("galeria")) return SPACE_DEMO_IMAGES.corridor;
  if (lower.includes("entrada") || lower.includes("hall") || lower.includes("receção")) return SPACE_DEMO_IMAGES.entrance;
  if (lower.includes("escritório")) return SPACE_DEMO_IMAGES.office;
  if (lower.includes("varanda") || lower.includes("terraço")) return SPACE_DEMO_IMAGES.balcony;
  if (lower.includes("quintal")) return SPACE_DEMO_IMAGES.backyard;
  if (lower.includes("piscina") || lower.includes("deck") || lower.includes("pérgola") || lower.includes("sombra")) {
    return SPACE_DEMO_IMAGES.pool;
  }
  if (lower.includes("jardim")) return SPACE_DEMO_IMAGES.garden;

  return getConceptById(conceptId).image;
}
