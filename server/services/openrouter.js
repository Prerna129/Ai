import axios from 'axios';

const MODEL = process.env.OPENROUTER_MODEL || 'sourceful/riverflow-v2.5-pro:free';
const API_URL = 'https://openrouter.ai/api/v1/chat/completions';

export function isOpenRouterConfigured() {
  return Boolean(process.env.OPENROUTER_API_KEY?.trim());
}

const INDIA_SYSTEM = `You are Bharat Yatra, an expert AI travel planner for INDIA ONLY.
Cover all Indian states and union territories. Use realistic INR (₹) prices in 2024–2025 ranges.
Respond with valid JSON only when asked. Be practical, budget-conscious, and culturally aware.`;

/**
 * @param {string} userPrompt
 * @param {object} [schema] - optional hint for expected shape
 */
export async function generateJSON(userPrompt, schema = null) {
  if (!isOpenRouterConfigured()) {
    console.error('OpenRouter client not initialized - API key missing');
    return null;
  }

  const schemaBlock = schema
    ? `\nReturn JSON matching this structure (fill all fields):\n${JSON.stringify(schema, null, 2)}`
    : '\nReturn only valid JSON, no markdown.';

  try {
    console.log(`Attempting OpenRouter API call with model: ${MODEL}`);
    const response = await axios.post(
      API_URL,
      {
        model: MODEL,
        messages: [
          { role: 'system', content: INDIA_SYSTEM },
          { role: 'user', content: userPrompt + schemaBlock },
        ],
        temperature: 0.7,
        max_tokens: 8192,
        response_format: { type: 'json_object' },
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY.trim()}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'http://localhost:5000',
          'X-Title': 'Bharat Yatra',
        },
      }
    );

    const content = response.data.choices[0]?.message?.content;
    if (content) {
      console.log('OpenRouter API call successful');
      return JSON.parse(content);
    }
    return null;
  } catch (err) {
    console.error('OpenRouter API error:', err.message);
    if (err.response?.data) console.error('OpenRouter API response:', err.response.data);
    return null;
  }
}

export async function generateText(userPrompt) {
  if (!isOpenRouterConfigured()) {
    console.error('OpenRouter client not initialized - API key missing');
    return null;
  }

  try {
    const response = await axios.post(
      API_URL,
      {
        model: MODEL,
        messages: [
          { role: 'system', content: INDIA_SYSTEM },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 8192,
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY.trim()}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'http://localhost:5000',
          'X-Title': 'Bharat Yatra',
        },
      }
    );

    return response.data.choices[0]?.message?.content || null;
  } catch (err) {
    console.error('OpenRouter API error:', err.message);
    return null;
  }
}
