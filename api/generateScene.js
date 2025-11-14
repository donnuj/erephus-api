// api/generateScene.js

import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Aqui entra um resumo da sua lore. Depois você pode ampliar.
const EREPHUS_LORE = `
Erephus é um mundo dividido em três camadas: Céu (Celestiais),
Superfície (humanos e Givers) e Subsolo (Arruaceiros).

Givers usam Itens Personalíssimos, ligados a memórias, emoções fortes
e ao Desejo. Desejo (PD) é um recurso que alimenta poderes; quanto mais
intenso, mais forte o Eco do Item. Corrupção é o risco de distorcer esse
Desejo, marcando o personagem por dentro e por fora.

Feras de lixo nascem dos resíduos jogados do Céu, carregados com o
sentimento negativo de descarte. Esses restos se unem em criaturas
movidas por raiva, culpa, inveja ou apatia.

Use sempre esse tom de cenário: melancólico, urbano-fantástico, com
conflito entre camadas (Céu, Superfície, Subsolo) e o peso das escolhas
emocionais dos personagens.
`;

export default async function handler(req, res) {
  // CORS simples para o browser conseguir chamar direto
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ ok: false, error: "Method not allowed" });
    return;
  }

  try {
    const { gameState, playerMessage } = req.body || {};

    const prompt = `
Você é o narrador oficial do RPG Erephus: O Desejo e a Corrupção.
Siga rigorosamente a lore abaixo, sem contradizer o cenário.

LORE:
${EREPHUS_LORE}

ESTADO DO JOGO (JSON):
${JSON.stringify(gameState, null, 2)}

PEDIDO DO JOGADOR:
${playerMessage}

TAREFA:
- Narre a próxima parte da cena em 2 a 6 parágrafos curtos.
- Leve em conta atributos, Desejo, Corrupção, facção e Item.
- Se fizer sentido, proponha de 2 a 4 opções de ação numeradas (1), (2), etc.
- Não use regras de outros sistemas, apenas o conceito de Desejo e Corrupção.
- Responda sempre em português do Brasil.
`;

    const response = await client.responses.create({
      model: "gpt-5.1",     // ou "gpt-5.1-mini" se quiser economizar
      input: prompt,
      temperature: 0.9
    });

    const text = response.output_text;

    res.status(200).json({ ok: true, text });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: String(err) });
  }
}
