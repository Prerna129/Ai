import axios from 'axios';

const MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-v4-flash';
const API_URL = process.env.DEEPSEEK_API_URL || 'https://api.deepseek.com/chat/completions';

export function isDeepSeekConfigured() {
  return Boolean(process.env.DEEPSEEK_API_KEY?.trim());
}

const INDIA_SYSTEM = `You are Bharat Yatra, an expert AI travel planner for INDIA ONLY.
Cover all Indian states and union territories. Use realistic INR prices.
Respond with valid JSON only when asked. Be practical, budget-conscious, and culturally aware.`;

export async function generateJSON(userPrompt, schema = null) {
  if (!isDeepSeekConfigured()) {
    console.error('DeepSeek client not initialized - API key missing');
    return null;
  }

  const schemaBlock = schema
    ? `\nReturn JSON matching this structure (fill all fields):\n${JSON.stringify(schema, null, 2)}`
    : '\nReturn only valid JSON, no markdown.';

  try {
    console.log(`Attempting DeepSeek API call with model: ${MODEL}`);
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
          Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY.trim()}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const content = response.data.choices[0]?.message?.content;
    if (!content) return null;
    console.log('DeepSeek API call successful');
    return JSON.parse(content);
  } catch (err) {
    console.error('DeepSeek API error:', err.message);
    if (err.response?.data) console.error('DeepSeek API response:', err.response.data);
    return null;
  }
}

export async function generateText(userPrompt) {
  if (!isDeepSeekConfigured()) {
    console.error('DeepSeek client not initialized - API key missing');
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
          Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY.trim()}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data.choices[0]?.message?.content || null;
  } catch (err) {
    console.error('DeepSeek API error:', err.message);
    return null;
  }
}
