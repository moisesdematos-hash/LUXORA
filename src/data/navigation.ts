export interface NavItem {
  label: string;
  href: string;
  icon:
    | "dashboard"
    | "new-project"
    | "projects"
    | "hotels"
    | "styles"
    | "gallery"
    | "presentations"
    | "settings";
  badge?: string;
}

export const SIDEBAR_NAV: NavItem[] = [
  { label: "Dashboard", href: "/", icon: "dashboard" },
  { label: "Novo Projeto", href: "/novo-projeto", icon: "new-project", badge: "IA" },
  { label: "Meus Projetos", href: "/projetos", icon: "projects" },
  { label: "Hotéis & Suites", href: "/hoteis", icon: "hotels" },
  { label: "Estilos de Design", href: "/estilos", icon: "styles" },
  { label: "Galeria de Inspiração", href: "/galeria", icon: "gallery" },
  { label: "Apresentações", href: "/apresentacoes", icon: "presentations" },
  { label: "Definições", href: "/definicoes", icon: "settings" },
];
