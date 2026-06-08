import { GoogleGenerativeAI } from '@google/generative-ai';

const MODELS = (process.env.GEMINI_MODEL || 'gemini-1.5-flash')
  .split(',')
  .map((m) => m.trim())
  .filter(Boolean);

let client = null;

export function isGeminiConfigured() {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

function getClient() {
  if (!isGeminiConfigured()) return null;
  if (!client) client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY.trim());
  return client;
}

const INDIA_SYSTEM = `You are Bharat Yatra, an expert AI travel planner for INDIA ONLY.
Cover all Indian states and union territories. Use realistic INR (₹) prices in 2024–2025 ranges.
Respond with valid JSON only when asked. Be practical, budget-conscious, and culturally aware.`;

/**
 * @param {string} userPrompt
 * @param {object} [schema] - optional hint for expected shape
 */
export async function generateJSON(userPrompt, schema = null) {
  const ai = getClient();
  if (!ai) {
    console.error('Gemini client not initialized - API key missing or invalid');
    return null;
  }

  const schemaBlock = schema
    ? `\nReturn JSON matching this structure (fill all fields):\n${JSON.stringify(schema, null, 2)}`
    : '\nReturn only valid JSON, no markdown.';

  for (const modelName of MODELS) {
    try {
      console.log(`Attempting Gemini API call with model: ${modelName}`);
      const model = ai.getGenerativeModel({
        model: modelName,
        systemInstruction: INDIA_SYSTEM,
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.7,
          maxOutputTokens: 8192,
        },
      });
      const result = await model.generateContent(userPrompt + schemaBlock);
      const text = result.response.text();
      console.log(`Gemini API call successful with model: ${modelName}`);
      return JSON.parse(text);
    } catch (err) {
      console.error(`Gemini API error (${modelName}):`, err.message);
      console.error('Full error:', err);
    }
  }
  console.error('All Gemini models failed, returning null');
  return null;
}

export async function generateText(userPrompt) {
  const ai = getClient();
  if (!ai) return null;

  for (const modelName of MODELS) {
    try {
      const model = ai.getGenerativeModel({
        model: modelName,
        systemInstruction: INDIA_SYSTEM,
      });
      const result = await model.generateContent(userPrompt);
      return result.response.text();
    } catch (err) {
      console.warn(`Gemini (${modelName}):`, err.message?.slice(0, 120));
    }
  }
  return null;
}
