import type { DesignConcept } from "@/lib/types";

export const DESIGN_CONCEPTS: DesignConcept[] = [
  {
    id: "champagne-elegance",
    name: "CHAMPAGNE ELEGANCE",
    subtitle: "Bege, marfim e dourado champanhe",
    description:
      "Elegância discreta de hotelaria internacional, combinando tecidos luminosos, metais escovados e iluminação quente indireta para uma atmosfera serena e atemporal.",
    highlights: [
      "Bege, marfim e dourado champanhe",
      "Iluminação quente e sanca LED indireta",
      "Elegância discreta e intemporal",
    ],
    palette: ["#F6F3ED", "#D8CBB8", "#C5A46D", "#3B352D"],
    image: "/images/champagne-elegance.jpg",
    images: ["/images/champagne-elegance.jpg", "/images/champagne-elegance-2.jpg"],
    idealFor: "Hotéis de 5 estrelas clássicos e palácios urbanos",
  },
  {
    id: "modern-prestige",
    name: "MODERN PRESTIGE",
    subtitle: "Madeira escura, taupe e pedra natural",
    description:
      "Arquitetura interior contemporânea com painéis ripados em nogueira fumada, pedra natural amaciada e contrastes precisos em bronze escuro.",
    highlights: [
      "Madeira escura em painel arquitetónico",
      "Tons taupe e carvão equilibrados",
      "Pedra natural e linhas contemporâneas",
    ],
    palette: ["#171717", "#4F463D", "#A89B8C", "#D8CBB8"],
    image: "/images/modern-prestige.jpg",
    images: ["/images/modern-prestige.jpg", "/images/modern-prestige-2.jpg"],
    idealFor: "Hotéis urbanos executivos e suites contemporâneas",
  },
  {
    id: "organic-luxury",
    name: "ORGANIC LUXURY",
    subtitle: "Madeira natural, texturas suaves e linho",
    description:
      "Refúgio tátil e acolhedor onde carvalho claro, paredes com textura mineral, tecidos orgânicos e luz natural filtrada criam bem-estar absoluto.",
    highlights: [
      "Madeira natural de tom quente",
      "Tecidos orgânicos e linho lavado",
      "Texturas suaves e ambiente acolhedor",
    ],
    palette: ["#F4EFE6", "#DFD3C3", "#B9A286", "#6D5C48"],
    image: "/images/organic-luxury.jpg",
    images: ["/images/organic-luxury.jpg", "/images/organic-luxury-2.jpg"],
    idealFor: "Resorts, retiros costeiras e hotéis de bem-estar",
  },
  {
    id: "african-prestige",
    name: "AFRICAN PRESTIGE",
    subtitle: "Materiais naturais e arte contemporânea",
    description:
      "Identidade visual exclusiva que celebra madeiras tropicais sofisticadas, artesanato de excelência, tons terracota suaves e curadoria de arte africana contemporânea.",
    highlights: [
      "Materiais naturais nobres",
      "Arte africana contemporânea curada",
      "Madeira sofisticada e identidade única",
    ],
    palette: ["#2A211A", "#7A5238", "#C5A46D", "#ECE3D4"],
    image: "/images/african-prestige.jpg",
    images: ["/images/african-prestige.jpg", "/images/african-prestige-2.jpg"],
    idealFor: "Hotéis boutique de autor e resorts de assinatura",
  },
];

export function getConceptById(id: string): DesignConcept {
  return DESIGN_CONCEPTS.find((c) => c.id === id) ?? DESIGN_CONCEPTS[0];
}
