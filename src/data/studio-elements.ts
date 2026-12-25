export interface StudioElementCategory {
  id: string;
  label: string;
  shortLabel: string;
  icon:
    | "bed"
    | "lamp-floor"
    | "archive"
    | "blinds"
    | "layers"
    | "tv"
    | "sofa"
    | "laptop"
    | "bath"
    | "frame"
    | "sparkles"
    | "utensils"
    | "cooking-pot"
    | "baby"
    | "door-open"
    | "trees"
    | "waves";
  promptHint: string;
}

export const STUDIO_ELEMENT_CATEGORIES: StudioElementCategory[] = [
  {
    id: "camas",
    label: "Camas, cabeceiras e colchões",
    shortLabel: "Camas",
    icon: "bed",
    promptHint: "Substituir a cama e cabeceira por modelo de luxo de 5 estrelas com roupa de cama em linho italiano.",
  },
  {
    id: "quartos-infantis",
    label: "Quartos infantis",
    shortLabel: "Infantil",
    icon: "baby",
    promptHint: "Decorar quarto infantil sofisticado com paleta suave, cama segura de design, arrumação organizada e iluminação quente acolhedora.",
  },
  {
    id: "jantar",
    label: "Salas de jantar",
    shortLabel: "Jantar",
    icon: "utensils",
    promptHint: "Renovar sala de jantar com mesa em mármore ou madeira maciça, cadeiras estofadas e lustre escultural central.",
  },
  {
    id: "cozinhas",
    label: "Cozinhas e ilhas",
    shortLabel: "Cozinha",
    icon: "cooking-pot",
    promptHint: "Projetar cozinha de luxo com ilha central em pedra natural, armários mate com latão escovado e iluminação técnica.",
  },
  {
    id: "mesas-cabeceira",
    label: "Mesas de cabeceira e apoio",
    shortLabel: "Apoio",
    icon: "lamp-floor",
    promptHint: "Atualizar as mesas de cabeceira ou apoio em pedra natural e madeira nobre com candeeiros esculturais.",
  },
  {
    id: "roupeiros",
    label: "Roupeiros e armários",
    shortLabel: "Roupeiros",
    icon: "archive",
    promptHint: "Renovar roupeiros e armários com frentes em madeira ripada ou lacado mate e puxadores em latão escovado.",
  },
  {
    id: "cortinas",
    label: "Cortinas e revestimentos",
    shortLabel: "Cortinas",
    icon: "blinds",
    promptHint: "Substituir cortinas por dupla camada do teto ao pavimento em linho translúcido e blackout premium.",
  },
  {
    id: "pavimentos",
    label: "Pavimentos e paredes",
    shortLabel: "Chão/Paredes",
    icon: "layers",
    promptHint: "Requalificar pavimento e paredes preservando as dimensões, portas e janelas originais.",
  },
  {
    id: "tv-paineis",
    label: "Televisores e painéis decorativos",
    shortLabel: "TV/Painéis",
    icon: "tv",
    promptHint: "Integrar a televisão num painel decorativo em madeira escura ou pedra natural com iluminação indireta.",
  },
  {
    id: "sofas",
    label: "Sofás e áreas de descanso",
    shortLabel: "Sofás",
    icon: "sofa",
    promptHint: "Substituir o sofá e área de estar por modelo mais luxuoso em tecido bouclé, veludo ou pele natural.",
  },
  {
    id: "secretarias",
    label: "Secretárias e espaços de trabalho",
    shortLabel: "Secretária",
    icon: "laptop",
    promptHint: "Criar zona de trabalho executiva com secretária em madeira nobre, cadeira ergonómica elegante e candeeiro de mesa.",
  },
  {
    id: "casas-banho",
    label: "Casas de banho e lavatórios",
    shortLabel: "Casa de Banho",
    icon: "bath",
    promptHint: "Transformar a zona de banho com mármore claro, torneiras em latão escovado e espelho retroiluminado.",
  },
  {
    id: "corredores-entradas",
    label: "Corredores, varandas e entradas",
    shortLabel: "Varanda/Hall",
    icon: "door-open",
    promptHint: "Valorizar entrada, corredor ou varanda com passadeira, aparador escultural, espelho e iluminação de destaque.",
  },
  {
    id: "jardins-quintais",
    label: "Quintais e jardins",
    shortLabel: "Jardim",
    icon: "trees",
    promptHint: "Criar paisagismo de luxo para quintal ou jardim com caminhos em pedra, canteiros tropicais e iluminação cénica exterior.",
  },
  {
    id: "piscinas-sombras",
    label: "Piscinas e zonas de sombra",
    shortLabel: "Piscina",
    icon: "waves",
    promptHint: "Projetar piscina de resort com deck em madeira natural, espreguiçadeiras premium, pérgola de sombra e iluminação subaquática.",
  },
  {
    id: "espelhos-quadros",
    label: "Espelhos, quadros e decoração",
    shortLabel: "Decoração",
    icon: "frame",
    promptHint: "Adicionar espelhos biselados, quadros de arte contemporânea e objetos decorativos selecionados.",
  },
  {
    id: "iluminacao",
    label: "Iluminação ambiente e exterior",
    shortLabel: "Iluminação",
    icon: "sparkles",
    promptHint: "Projetar iluminação em camadas: sanca LED quente (2700K), luz arquitetónica, candeeiros de exterior ou lustre central.",
  },
];

export const QUICK_AI_REQUESTS = [
  "Substituir o sofá por um modelo mais luxuoso.",
  "Alterar o chão para mármore branco.",
  "Adicionar um lustre de cristal.",
  "Criar uma decoração clássica palaciana.",
  "Tornar o ambiente mais moderno e minimalista.",
  "Projetar cozinha com ilha em mármore e luz quente.",
  "Renovar piscina com deck, espreguiçadeiras e pérgola de sombra.",
  "Transformar jardim e quintal com paisagismo iluminado.",
  "Decorar quarto infantil sofisticado em tons neutros suaves.",
];
