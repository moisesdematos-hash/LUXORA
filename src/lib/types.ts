export type ConceptId =
  | "champagne-elegance"
  | "modern-prestige"
  | "organic-luxury"
  | "african-prestige";

export type ProjectStatus = "rascunho" | "concluido" | "em_revisao" | "apresentado";

export interface DesignConcept {
  id: ConceptId;
  name: string;
  subtitle: string;
  description: string;
  highlights: string[];
  palette: string[];
  image: string;
  images: string[];
  idealFor: string;
}

export interface CustomizationConfig {
  bedType: string;
  headboard: string;
  colorPalette: string;
  flooring: string;
  walls: string;
  curtains: string;
  lighting: string;
  furniture: string;
  decor: string;
  additionalNotes: string;
}

export interface RefinementEntry {
  id: string;
  instruction: string;
  timestamp: string;
  note: string;
}

export interface Project {
  id: string;
  name: string;
  hotelName: string;
  establishmentType: string;
  category: string;
  roomType: string;
  desiredStyle: string;
  conceptId: ConceptId;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
  originalImage: string;
  proposedImage: string;
  summary: string;
  customization: CustomizationConfig;
  refinements: RefinementEntry[];
  variationIndex: number;
  isDemo?: boolean;
}

export interface UserProfile {
  name: string;
  role: string;
  hotelName: string;
  plan: string;
  status: "Ativo" | "Piloto";
  initials: string;
}
