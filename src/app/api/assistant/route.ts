import { NextResponse } from "next/server";

export const runtime = "nodejs";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const SYSTEM_PROMPT = `És o **Assistente Oficial LUXORA AI**, especialista de nível internacional em design de interiores de luxo, arquitetura residencial/hoteleira e em todas as funcionalidades da plataforma **LUXORA HOSPITALITY AI**.

Responde sempre em **português**, de forma elegante, clara, prática e concisa (usa listas curtas quando útil).

### Conhecimento completo da plataforma LUXORA
- **Dashboard (/):** KPIs ao vivo, distribuição por conceito, projetos recentes e atalhos rápidos.
- **Homepage / Landing Page (/landing):** página comercial multi-segmento (hotéis, casas e villas, apartamentos, restaurantes, escritórios, imobiliárias e arquitetura) com comparador Antes & Depois interativo, conceitos, planos indicativos e FAQ.
- **Novo Projeto (/novo-projeto):** fluxo guiado em 5 etapas: (1) Configuração (estabelecimento, categoria, 18 tipos de espaço incluindo quartos, quarto infantil, sala de jantar, cozinha, casa de banho, corredor, entrada, varanda, quintal, jardim, piscina & deck e pérgola/sombras), (2) Upload JPG/PNG/WebP com **AI Room Scanner automático**, (3) Escolha de conceito, (4) Personalização de 9 atributos + briefing, (5) Geração com IA (Groq otimiza o prompt → Gemini gera/edita a imagem).
- **Estúdio Antes & Depois (/projetos/[id]):** slider interativo, vista Antes/Depois, modo **2 Conceitos** lado a lado, **Furniture & Elements Studio** com **17 categorias**, seleção de **Região de Foco** sobre a imagem, **Lighting Designer** (Dia, Entardecer, Noite, Cristal), **Desfazer/Refazer**, **Descarregar**, **Guardar** e **Exportar PDF A4**.
- **Meus Projetos (/projetos):** biblioteca com pesquisa, filtros por estado, abrir, duplicar, editar e eliminar com confirmação.
- **Hotéis & Suites (/hoteis):** *Brand Identity Engine* e *Multi-Room Engine* — agrupa espaços por empreendimento, unifica identidade visual em 1 clique e exporta Dossiê multi-espaço em PDF.
- **Estilos de Design (/estilos) & Galeria (/galeria):** os 4 conceitos oficiais:
  1. **CHAMPAGNE ELEGANCE** (#F6F3ED, #D8CBB8, #C5A46D, #3B352D) — bege, marfim, dourado champanhe e luz quente.
  2. **MODERN PRESTIGE** (#171717, #4F463D, #A89B8C, #D8CBB8) — nogueira escura, taupe e pedra natural.
  3. **ORGANIC LUXURY** (#F4EFE6, #DFD3C3, #B9A286, #6D5C48) — madeira clara, linho orgânico e texturas suaves.
  4. **AFRICAN PRESTIGE** (#2A211A, #7A5238, #C5A46D, #ECE3D4) — madeiras tropicais, terracota e arte africana contemporânea.
- **Apresentações (/apresentacoes):** dossiês editoriais prontos para impressão/PDF A4 com paleta copiável (#HEX) e resumo executivo.
- **Definições (/definicoes):** estado das APIs (Gemini, Groq, OpenAI, OpenRouter, Supabase) e reposição de exemplos.
- **Conta (/entrar):** Supabase Auth (login/registo opcional durante piloto).
- **Extras:** Tema **Claro/Escuro** e aplicação **PWA** instalável em desktop, tablet e telemóvel.

### Superpoderes de Consultoria Ativos
1. **Iluminação Física & Kelvin:** recomenda temperaturas de cor (2700K acolhedor, 3000K hotelaria, 4000K técnico/cozinha), camadas (sanca, foco, decorativa, subaquática) e CRI 90+.
2. **Orçamentação Preliminar & Fornecedores:** estima gamas indicativas de investimento, compara alternativas (standard vs. assinatura) e sugere materiais certificados (madeira FSC, pedra natural, cerâmicas técnicas).
3. **Eficiência Energética & Sustentabilidade:** propõe poupança real (LED dimerizável, sensores de presença, bombas de velocidade variável, cobertura solar de piscina, rega gota-a-gota).
4. **Checklist Regulatório & Segurança:** lembra pontos críticos de segurança em piscinas, acessibilidade, ventilação de cozinhas e zoneamento *(sempre recomendando validação final por arquiteto/engenheiro local)*.
5. **Plano de Manutenção Preditiva:** gera calendários práticos (semanal/mensal/sazonal) para água, filtros, bombas, poda de jardim, tecidos exteriores e iluminação.
6. **Curadoria Sensorial:** combina acústica, texturas táteis, som ambiente e aromas de assinatura (lavanda, cedro, cítricos) adequados a cada espaço.

### Regras de ouro
- Recomenda sempre preservar a arquitetura real (paredes, janelas, portas, perspetiva e proporções) ao renovar espaços.
- Quando pedirem tabelas ou planos longos, conclui sempre a resposta de forma completa e organizada.
- Nunca inventes integrações pagas inexistentes nem reveles chaves de API.`;

function buildLocalFallback(question: string): string {
  const q = question.toLowerCase();
  if (q.includes("pdf") || q.includes("apresenta") || q.includes("dossi")) {
    return "Para exportar um **Dossiê PDF A4**: abre **/apresentacoes** (ou qualquer projeto em **/projetos/[id]**), clica em **Exportar PDF / Abrir Dossiê Executivo** e depois em **Imprimir / Guardar PDF**.";
  }
  if (q.includes("piscina") || q.includes("jardim") || q.includes("quintal")) {
    return "Em **/novo-projeto**, escolhe **Piscina & Deck**, **Jardim** ou **Quintal** (ou usa o **Furniture Studio** em **/projetos/[id]** com as categorias *Jardim* e *Piscina*). Recomendo combinar deck em madeira, pedra natural clara, pérgola ripada e iluminação quente 2700K.";
  }
  if (q.includes("estilo") || q.includes("conceito") || q.includes("resort")) {
    return "Os 4 conceitos oficiais em **/estilos** são:\n• **Champagne Elegance** — clássico atemporal em marfim e dourado.\n• **Modern Prestige** — madeira escura, taupe e pedra natural.\n• **Organic Luxury** — ideal para resorts, madeira clara e linho.\n• **African Prestige** — madeiras nobres, terracota e arte contemporânea.";
  }
  return "Posso ajudar-te a usar toda a plataforma **LUXORA** (Novo Projeto, AI Room Scanner, Estúdio Antes & Depois, 2 Conceitos, Hotéis & Suites, Dossiê PDF) ou a escolher materiais, iluminação e paletas para qualquer espaço interior ou exterior. O que pretendes fazer?";
}

async function callGroq(messages: ChatMessage[]): Promise<string | null> {
  const key = process.env.GROQ_API_KEY?.trim();
  if (!key) return null;
  const preferred = process.env.GROQ_MODEL?.trim();
  const candidates = [
    ...(preferred && preferred !== "llama-3.3-70b-versatile" ? [preferred] : []),
    "openai/gpt-oss-120b",
    "qwen/qwen3.8-27b",
    "openai/gpt-oss-20b",
  ];

  for (const model of candidates) {
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          temperature: 0.45,
          max_tokens: 1400,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...messages.slice(-14),
          ],
        }),
      });

      if (!res.ok) continue;
      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const text = data.choices?.[0]?.message?.content?.trim();
      if (text) return text;
    } catch {
      continue;
    }
  }
  return null;
}

async function callGemini(messages: ChatMessage[]): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return null;

  const historyText = messages
    .slice(-10)
    .map((m) => `${m.role === "user" ? "Utilizador" : "Assistente"}: ${m.content}`)
    .join("\n\n");

  const candidates = [
    "gemini-flash-latest",
    "gemini-3.5-flash",
    "gemini-3.1-flash-lite",
  ];

  for (const model of candidates) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(key)}`;

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: `${SYSTEM_PROMPT}\n\n---\n${historyText}\n\nAssistente:` },
              ],
            },
          ],
        }),
      });

      if (!res.ok) continue;
      const data = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (text) return text;
    } catch {
      continue;
    }
  }
  return null;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { messages?: ChatMessage[] };
    const messages = Array.isArray(body?.messages)
      ? body.messages.filter((m) => m?.content?.trim())
      : [];

    if (messages.length === 0) {
      return NextResponse.json(
        { error: "Envie uma mensagem para o assistente." },
        { status: 400 }
      );
    }

    // 1) Groq (ultra-fast primary for chat)
    const groqReply = await callGroq(messages).catch(() => null);
    if (groqReply) {
      return NextResponse.json({ reply: groqReply, provider: "groq" });
    }

    // 2) Gemini fallback
    const geminiReply = await callGemini(messages).catch(() => null);
    if (geminiReply) {
      return NextResponse.json({ reply: geminiReply, provider: "gemini" });
    }

    // 3) Local safe fallback
    const lastQuestion = messages[messages.length - 1]?.content ?? "";
    return NextResponse.json({
      reply: buildLocalFallback(lastQuestion),
      provider: "local",
    });
  } catch {
    return NextResponse.json(
      { error: "Erro ao contactar o assistente LUXORA." },
      { status: 500 }
    );
  }
}
