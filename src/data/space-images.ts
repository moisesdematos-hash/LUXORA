import type { ConceptId } from "@/lib/types";
import { getConceptById } from "./concepts";

export const SPACE_DEMO_IMAGES: Record<string, string> = {
  kitchen: "/images/spaces/kitchen-luxury.jpg",
  dining: "/images/spaces/dining-luxury.jpg",
  kids: "/images/spaces/kids-room-luxury.jpg",
  bathroom: "/images/spaces/bathroom-luxury.jpg",
  pool: "/images/spaces/pool-pergola-luxury.jpg",
  garden: "/images/spaces/garden-terrace-luxury.jpg",
};

/**
 * Returns the best matching photorealistic reference image for any roomType,
 * ensuring great visuals even in 100% offline / no-AI demo mode.
 */
export function getBestSpaceImage(roomType: string, conceptId: ConceptId): string {
  const lower = roomType.toLowerCase();

  if (lower.includes("cozinha")) return SPACE_DEMO_IMAGES.kitchen;
  if (lower.includes("jantar")) return SPACE_DEMO_IMAGES.dining;
  if (lower.includes("infantil") || lower.includes("criança")) return SPACE_DEMO_IMAGES.kids;
  if (lower.includes("banho") || lower.includes("lavatório")) return SPACE_DEMO_IMAGES.bathroom;
  if (lower.includes("piscina") || lower.includes("deck") || lower.includes("pérgola") || lower.includes("sombra")) {
    return SPACE_DEMO_IMAGES.pool;
  }
  if (lower.includes("jardim") || lower.includes("quintal") || lower.includes("varanda") || lower.includes("terraço")) {
    return SPACE_DEMO_IMAGES.garden;
  }

  return getConceptById(conceptId).image;
}
