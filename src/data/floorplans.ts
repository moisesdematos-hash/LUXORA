import type { ConceptId } from "@/lib/types";

export type RoomKind =
  | "bedroom"
  | "kids"
  | "living"
  | "dining"
  | "kitchen"
  | "bathroom"
  | "office"
  | "hall"
  | "corridor"
  | "balcony"
  | "garden"
  | "pool";

export interface FloorplanRoom {
  id: string;
  name: string;
  type: RoomKind;
  x: number; // meters (center X)
  z: number; // meters (center Z)
  width: number; // meters along X
  depth: number; // meters along Z
}

export interface FloorplanModel {
  id: string;
  name: string;
  description: string;
  areaSqm: number;
  rooms: FloorplanRoom[];
}

export interface ConceptMaterialTheme {
  floorPrimary: string;
  floorBath: string;
  wallColor: string;
  wallTrim: string;
  accentMetal: string;
  bedding: string;
  headboard: string;
  sofa: string;
  wood: string;
  rug: string;
  curtain: string;
}

export const CONCEPT_3D_THEMES: Record<ConceptId, ConceptMaterialTheme> = {
  "champagne-elegance": {
    floorPrimary: "#d8c3a5",
    floorBath: "#ece6dc",
    wallColor: "#f4efe6",
    wallTrim: "#c5a46d",
    accentMetal: "#c5a46d",
    bedding: "#faf7f2",
    headboard: "#e5dac8",
    sofa: "#dfd3c0",
    wood: "#8f6f4c",
    rug: "#e9e0d1",
    curtain: "#f0e8da",
  },
  "modern-prestige": {
    floorPrimary: "#5e5044",
    floorBath: "#c9c4bc",
    wallColor: "#e6e1d9",
    wallTrim: "#2e2a26",
    accentMetal: "#a68b5e",
    bedding: "#f2efe9",
    headboard: "#3f362e",
    sofa: "#8a7f74",
    wood: "#3d3128",
    rug: "#b8aea1",
    curtain: "#9c9186",
  },
  "organic-luxury": {
    floorPrimary: "#d5bc98",
    floorBath: "#e8e0d3",
    wallColor: "#f5f1e8",
    wallTrim: "#b9a286",
    accentMetal: "#9e8560",
    bedding: "#fcfaf5",
    headboard: "#dfd4c3",
    sofa: "#e3d9c9",
    wood: "#b59268",
    rug: "#d7cab4",
    curtain: "#f7f3eb",
  },
  "african-prestige": {
    floorPrimary: "#755941",
    floorBath: "#d8cbb8",
    wallColor: "#eadcc9",
    wallTrim: "#3e2b1d",
    accentMetal: "#c5a46d",
    bedding: "#f6efe4",
    headboard: "#4e3422",
    sofa: "#a86d48",
    wood: "#3b271a",
    rug: "#c79f78",
    curtain: "#e2cfb4",
  },
};

export const FLOORPLAN_PRESETS: FloorplanModel[] = [
  {
    id: "suite-master",
    name: "Suíte Master 5★",
    description: "Quarto amplo, sala de estar privada e casa de banho em mármore.",
    areaSqm: 58,
    rooms: [
      { id: "r1", name: "Quarto Master", type: "bedroom", x: -2.2, z: -0.5, width: 5.2, depth: 5.0 },
      { id: "r2", name: "Sala de Estar", type: "living", x: 2.9, z: -0.5, width: 5.0, depth: 5.0 },
      { id: "r3", name: "Casa de Banho", type: "bathroom", x: -2.2, z: 3.4, width: 5.2, depth: 2.8 },
      { id: "r4", name: "Escritório", type: "office", x: 2.9, z: 3.4, width: 5.0, depth: 2.8 },
    ],
  },
  {
    id: "casa-boutique-t2",
    name: "Casa Boutique T2",
    description: "Sala de estar, sala de jantar, cozinha, 2 quartos e casa de banho.",
    areaSqm: 96,
    rooms: [
      { id: "r1", name: "Sala de Estar", type: "living", x: -3.2, z: -2.0, width: 5.6, depth: 4.8 },
      { id: "r2", name: "Sala de Jantar", type: "dining", x: 2.6, z: -2.0, width: 6.0, depth: 4.8 },
      { id: "r3", name: "Suíte Principal", type: "bedroom", x: -3.2, z: 2.6, width: 5.6, depth: 4.4 },
      { id: "r4", name: "Quarto Hóspedes", type: "bedroom", x: 1.6, z: 2.6, width: 4.0, depth: 4.4 },
      { id: "r5", name: "Casa de Banho", type: "bathroom", x: 4.6, z: 2.6, width: 2.0, depth: 4.4 },
    ],
  },
  {
    id: "villa-prestige-t3",
    name: "Villa Prestige T3",
    description: "Residência completa com salão social, jantar, cozinha, escritório e 2 suites.",
    areaSqm: 132,
    rooms: [
      { id: "r1", name: "Salão Social", type: "living", x: -3.6, z: -2.8, width: 6.4, depth: 5.0 },
      { id: "r2", name: "Jantar", type: "dining", x: 2.2, z: -2.8, width: 5.2, depth: 5.0 },
      { id: "r3", name: "Cozinha", type: "kitchen", x: 6.6, z: -2.8, width: 3.6, depth: 5.0 },
      { id: "r4", name: "Suíte Master", type: "bedroom", x: -3.6, z: 2.2, width: 6.4, depth: 5.0 },
      { id: "r5", name: "Banho Master", type: "bathroom", x: 1.1, z: 2.2, width: 3.0, depth: 5.0 },
      { id: "r6", name: "Suíte Júnior", type: "bedroom", x: 4.6, z: 2.2, width: 4.0, depth: 5.0 },
      { id: "r7", name: "Escritório", type: "office", x: 7.5, z: 2.2, width: 1.8, depth: 5.0 },
    ],
  },
  {
    id: "villa-completa-exterior",
    name: "Villa Completa · Piscina & Jardim",
    description:
      "Entrada, corredor, sala de estar, jantar, cozinha, suíte master, quarto infantil, varanda, jardim, piscina e pérgola de sombra.",
    areaSqm: 210,
    rooms: [
      { id: "v1", name: "Entrada / Hall", type: "hall", x: -5.8, z: -4.2, width: 3.4, depth: 3.6 },
      { id: "v2", name: "Sala de Estar", type: "living", x: -1.6, z: -4.2, width: 5.0, depth: 3.6 },
      { id: "v3", name: "Sala de Jantar", type: "dining", x: 3.4, z: -4.2, width: 4.8, depth: 3.6 },
      { id: "v4", name: "Cozinha", type: "kitchen", x: 7.6, z: -4.2, width: 3.6, depth: 3.6 },
      { id: "v5", name: "Corredor", type: "corridor", x: -0.4, z: -1.5, width: 14.0, depth: 1.8 },
      { id: "v6", name: "Suíte Master", type: "bedroom", x: -5.0, z: 1.4, width: 5.0, depth: 4.0 },
      { id: "v7", name: "Quarto Infantil", type: "kids", x: 0.2, z: 1.4, width: 4.4, depth: 4.0 },
      { id: "v8", name: "Casa de Banho", type: "bathroom", x: 4.4, z: 1.4, width: 3.2, depth: 4.0 },
      { id: "v9", name: "Varanda & Sombras", type: "balcony", x: -4.6, z: 5.6, width: 6.0, depth: 3.8 },
      { id: "v10", name: "Piscina & Deck", type: "pool", x: 2.2, z: 5.6, width: 7.2, depth: 3.8 },
      { id: "v11", name: "Jardim & Quintal", type: "garden", x: 7.8, z: 3.5, width: 3.8, depth: 8.0 },
    ],
  },
];
