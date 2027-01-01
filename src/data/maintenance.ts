export interface MaintenanceTask {
  id: string;
  frequency: "Semanal" | "Mensal" | "Semestral" | "Segurança";
  title: string;
  detail: string;
}

export function getMaintenancePlanForRoom(roomType: string): MaintenanceTask[] {
  const lower = roomType.toLowerCase();

  if (lower.includes("piscina") || lower.includes("deck") || lower.includes("pérgola") || lower.includes("sombra")) {
    return [
      { id: "p1", frequency: "Semanal", title: "Controlo químico da água (pH e cloro)", detail: "Manter pH entre 7,2 e 7,6 e limpar skimmers." },
      { id: "p2", frequency: "Mensal", title: "Inspeção de bombas, filtros e LED submerso", detail: "Verificar pressão do filtro e estanquidade dos projetores." },
      { id: "p3", frequency: "Semestral", title: "Tratamento do deck em madeira natural", detail: "Aplicar óleo protetor UV para preservar cor e resistência." },
      { id: "p4", frequency: "Segurança", title: "Piso antiderrapante e vedação regulamentar", detail: "Confirmar aderência molhada e normas locais de segurança de piscinas." },
    ];
  }

  if (lower.includes("jardim") || lower.includes("quintal") || lower.includes("varanda") || lower.includes("terraço")) {
    return [
      { id: "g1", frequency: "Semanal", title: "Rega programada e limpeza de caminhos", detail: "Verificar sistema gota-a-gota ao amanhecer/entardecer." },
      { id: "g2", frequency: "Mensal", title: "Poda de manutenção e inspeção de iluminação", detail: "Testar balizadores 2700K e sensores crepusculares." },
      { id: "g3", frequency: "Semestral", title: "Adubação orgânica e revisão de drenagem", detail: "Garantir escoamento pluvial sem empoçamento." },
      { id: "g4", frequency: "Segurança", title: "Fixação de mobiliário exterior e guarda-corpos", detail: "Confirmar altura mínima e resistência ao vento." },
    ];
  }

  if (lower.includes("cozinha")) {
    return [
      { id: "k1", frequency: "Semanal", title: "Limpeza de pedra natural com pH neutro", detail: "Evitar produtos ácidos sobre ilhas em mármore." },
      { id: "k2", frequency: "Mensal", title: "Limpeza de filtros do exaustor", detail: "Preserva eficiência de extração e evita odores." },
      { id: "k3", frequency: "Semestral", title: "Impermeabilização de bancadas e revisão de ferragens", detail: "Renovar selante e afinar dobradiças soft-close." },
      { id: "k4", frequency: "Segurança", title: "Detetor de fumo/gás e ventilação", detail: "Confirmar conformidade elétrica (Zonas húmidas) e exaustão." },
    ];
  }

  if (lower.includes("infantil") || lower.includes("criança")) {
    return [
      { id: "c1", frequency: "Semanal", title: "Higienização de têxteis e tapetes hipoalergénicos", detail: "Aspiração profunda para ambiente saudável." },
      { id: "c2", frequency: "Mensal", title: "Verificação de fixações de prateleiras e cama", detail: "Confirmar estabilidade e ausência de peças soltas." },
      { id: "c3", frequency: "Semestral", title: "Inspeção de tintas laváveis e iluminação", detail: "Validar luz quente confortável (2700K) sem encandeamento." },
      { id: "c4", frequency: "Segurança", title: "Arestas arredondadas, tomadas protegidas e cortinas", detail: "Garantir ausência de cordões soltos e ferragens expostas." },
    ];
  }

  if (lower.includes("banho") || lower.includes("lavatório")) {
    return [
      { id: "b1", frequency: "Semanal", title: "Limpeza de mármore e metais escovados", detail: "Usar pano macio e produto não abrasivo." },
      { id: "b2", frequency: "Mensal", title: "Inspeção de selantes, ralos e ventilação", detail: "Prevenir humidade e bolor em juntas." },
      { id: "b3", frequency: "Semestral", title: "Revisão de torneiras e espelho retroiluminado", detail: "Verificar arejadores e driver LED protegido (IP44+)." },
      { id: "b4", frequency: "Segurança", title: "Superfícies antiderrapantes e proteção elétrica", detail: "Validar distâncias de segurança para tomadas." },
    ];
  }

  return [
    { id: "r1", frequency: "Semanal", title: "Manutenção de têxteis, cortinas e cabeceira", detail: "Aspiração suave de estofos e arejamento diário." },
    { id: "r2", frequency: "Mensal", title: "Inspeção de iluminação LED e tomadas", detail: "Confirmar uniformidade da temperatura de cor (2700K–3000K)." },
    { id: "r3", frequency: "Semestral", title: "Tratamento de madeira e limpeza profunda de tapetes", detail: "Preservar brilho acetinado e fibras naturais." },
    { id: "r4", frequency: "Segurança", title: "Acabamentos ignífugos e circulação desimpedida", detail: "Manter largura confortável de passagem (≥ 80 cm)." },
  ];
}
