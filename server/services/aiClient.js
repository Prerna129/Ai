import axios from 'axios';

const AI_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

export async function getAgentPlan(payload) {
  try {
    const { data } = await axios.post(`${AI_URL}/agents/plan`, payload, { timeout: 30000 });
    return data;
  } catch (err) {
    console.warn('AI service unavailable:', err.message);
    return null;
  }
}

export async function getRecommendations(userProfile) {
  try {
    const { data } = await axios.post(`${AI_URL}/agents/recommend`, userProfile, { timeout: 15000 });
    return data;
  } catch (err) {
    return null;
  }
}
