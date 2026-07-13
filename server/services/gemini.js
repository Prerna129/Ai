import { GoogleGenAI } from '@google/genai';

const DEFAULT_MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.5-flash-lite'];
const MODELS = [
  ...DEFAULT_MODELS,
  ...(process.env.GEMINI_MODEL || '').split(','),
]
  .map((model) => model.trim())
  .filter(Boolean)
  .filter((model, index, list) => list.indexOf(model) === index);

let client = null;

export function isGeminiConfigured() {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

function getClient() {
  if (!isGeminiConfigured()) return null;
  if (!client) client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY.trim() });
  return client;
}

const INDIA_SYSTEM = `You are Bharat Yatra, an expert AI travel planner for INDIA ONLY.
Cover all Indian states and union territories. Use realistic INR prices in current ranges.
Respond with valid JSON only when asked. Be practical, budget-conscious, and culturally aware.`;

function parseJSON(text) {
  if (!text) return null;
  const clean = text
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
  return JSON.parse(clean);
}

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
    ? `\nReturn JSON matching this structure. Fill all fields with useful real-world travel guidance:\n${JSON.stringify(schema, null, 2)}`
    : '\nReturn only valid JSON, no markdown.';

  for (const modelName of MODELS) {
    try {
      console.log(`Attempting Gemini API call with model: ${modelName}`);
      const result = await ai.models.generateContent({
        model: modelName,
        contents: userPrompt + schemaBlock,
        config: {
          systemInstruction: INDIA_SYSTEM,
          responseMimeType: 'application/json',
          temperature: 0.55,
          maxOutputTokens: 8192,
        },
      });
      console.log(`Gemini API call successful with model: ${modelName}`);
      return parseJSON(result.text);
    } catch (err) {
      console.error(`Gemini API error (${modelName}):`, err.message);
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
      const result = await ai.models.generateContent({
        model: modelName,
        contents: userPrompt,
        config: {
          systemInstruction: INDIA_SYSTEM,
          temperature: 0.65,
          maxOutputTokens: 8192,
        },
      });
      return result.text || null;
    } catch (err) {
      console.warn(`Gemini (${modelName}):`, err.message?.slice(0, 160));
    }
  }
  return null;
}

export async function generateGroundedText(userPrompt) {
  const ai = getClient();
  if (!ai) return null;

  for (const modelName of MODELS) {
    try {
      const interaction = await ai.interactions.create({
        model: modelName,
        input: `${INDIA_SYSTEM}\n\n${userPrompt}`,
        tools: [{ type: 'google_search' }],
      });
      return interaction.output_text || interaction.outputText || null;
    } catch (err) {
      console.warn(`Gemini grounded (${modelName}):`, err.message?.slice(0, 160));
    }
  }
  return null;
}
