import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Allow the GitHub Pages frontend (a different origin) to call this API.
const ALLOWED_ORIGINS = ["https://itsbravos.github.io"];

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  }
  if (req.method === "OPTIONS") {
    res.sendStatus(204);
    return;
  }
  next();
});

app.use(express.json({ limit: "10mb" }));

// Lazy GoogleGenAI initialization
function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY não configurada no ambiente.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// API Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Exchange Rates API
app.get("/api/exchange-rates", async (req, res) => {
  const baseCurrency = ((req.query.base as string) || "BRL").toUpperCase();
  try {
    const response = await fetch(`https://open.er-api.com/v6/latest/${baseCurrency}`);
    if (!response.ok) throw new Error("Failed to fetch exchange rates");
    const data = await response.json();
    res.json({
      success: true,
      base: baseCurrency,
      rates: data.rates || {},
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.warn("Using fallback exchange rates:", error);
    // Standard fallback rates relative to BRL/USD/EUR
    const fallbackBaseUsd: Record<string, number> = {
      USD: 1,
      BRL: 5.65,
      EUR: 0.92,
      GBP: 0.78,
      CAD: 1.38,
      JPY: 155.0,
      ARS: 920.0,
      CLP: 940.0,
      MXN: 18.2,
    };

    const baseInUsd = fallbackBaseUsd[baseCurrency] || 1;
    const computedRates: Record<string, number> = {};
    Object.keys(fallbackBaseUsd).forEach((curr) => {
      computedRates[curr] = parseFloat((fallbackBaseUsd[curr] / baseInUsd).toFixed(6));
    });

    res.json({
      success: true,
      base: baseCurrency,
      rates: computedRates,
      updatedAt: new Date().toISOString(),
      isFallback: true,
    });
  }
});

// AI Financial Advisor Analysis
app.post("/api/ai/analyze", async (req, res) => {
  try {
    const { transactions, budgets, accounts, goals, month } = req.body;

    const ai = getGenAI();

    const prompt = `Você é um consultor financeiro pessoal especialista, empático e pragmático.
Análise os dados de finanças pessoais do usuário para o mês de ${month || "mês atual"}:

CONTAS E SALDOS:
${JSON.stringify(accounts, null, 2)}

ORÇAMENTOS MENSANIS DEFINIDOS:
${JSON.stringify(budgets, null, 2)}

TRANSAÇÕES DO MÊS:
${JSON.stringify(transactions, null, 2)}

METAS DE ECONOMIA:
${JSON.stringify(goals, null, 2)}

Forneça uma resposta estritamente no formato JSON com o seguinte schema:
{
  "score": number (0 a 100 de saúde financeira),
  "summary": string (resumo em 2 frases da situação),
  "highlights": Array<string> (3 destaques positivos ou alerta de gastos),
  "recommendations": Array<string> (3 conselhos práticos e acionáveis),
  "categoryAdvice": Array<{ "category": string, "advice": string }> (dicas específicas para categorias que excederam ou estão perto do limite)
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text || "{}";
    const data = JSON.parse(text);
    res.json({ success: true, analysis: data });
  } catch (error: any) {
    console.error("Erro na análise IA:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Falha ao gerar análise financeira pela IA.",
    });
  }
});

// AI Receipt / Bill OCR Scanning
app.post("/api/ai/scan-receipt", async (req, res) => {
  try {
    const { imageBase64, mimeType } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ success: false, error: "Imagem não fornecida." });
    }

    const ai = getGenAI();

    // Clean base64 header if present
    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: {
        parts: [
          {
            inlineData: {
              data: cleanBase64,
              mimeType: mimeType || "image/jpeg",
            },
          },
          {
            text: `Analise este comprovante ou nota fiscal e extraia os dados da transação em formato JSON estrito:
{
  "description": string (nome do estabelecimento/serviço),
  "amount": number (valor total numérico positivo ex 45.90),
  "date": string (data YYYY-MM-DD se visível, ou data atual),
  "category": string (sugira uma das categorias: "Alimentação", "Transporte", "Moradia", "Lazer", "Saúde", "Educação", "Compras", "Outros"),
  "notes": string (detalhes ou itens observados)
}`,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text || "{}";
    const parsed = JSON.parse(text);
    res.json({ success: true, data: parsed });
  } catch (error: any) {
    console.error("Erro ao escanear comprovante:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Não foi possível extrair dados do comprovante.",
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
  });
}

startServer();
