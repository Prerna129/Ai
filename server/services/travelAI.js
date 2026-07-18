import { generateJSON, isGeminiConfigured } from './gemini.js';
import {
  generateJSON as generateJSONDeepSeek,
  isDeepSeekConfigured,
} from './deepseek.js';
import {
  generateJSON as generateJSONOpenRouter,
  isOpenRouterConfigured,
} from './openrouter.js';
import {
  getAgentPlan,
  getRecommendations as getAgentRecommendations,
} from './aiClient.js';

const withSource = (data, source) => ({ ...data, source });
const unavailable = (data) => withSource(data, 'unavailable');

function tripDays(startDate, endDate) {
  if (!startDate || !endDate) return 7;
  const days = Math.ceil((new Date(endDate) - new Date(startDate)) / 86400000);
  return Number.isFinite(days) && days > 0 ? days : 7;
}

async function generateFeature(prompt, schema) {
  let data = await generateJSONDeepSeek(prompt, schema);
  if (data) return withSource(data, 'deepseek');

  data = await generateJSON(prompt, schema);
  if (data) return withSource(data, 'gemini');

  if (isOpenRouterConfigured()) {
    data = await generateJSONOpenRouter(prompt, schema);
    if (data) return withSource(data, 'openrouter');
  }

  return null;
}

function normalizeAgentPlan(plan, context) {
  if (!plan?.itinerary) return null;

  const {
    name,
    destination,
    totalBudget,
    from,
    startDate,
    endDate,
  } = context;
  const itinerary = plan.itinerary;

  return {
    traveler: plan.traveler || name,
    destination: plan.destination || destination,
    totalBudget: plan.totalBudget ?? plan.total_budget ?? totalBudget,
    startDate,
    endDate,
    from,
    summary: plan.summary || `Trip plan for ${destination}`,
    itinerary: {
      transport: itinerary.transport || null,
      transportOptions: itinerary.transportOptions || plan.agents?.transport?.all_options || [],
      stay: itinerary.stay || itinerary.stays || null,
      stayOptions: itinerary.stayOptions || plan.agents?.stays?.stays || [],
      attractions: itinerary.attractions || [],
      weather: itinerary.weather || null,
      budget_split: itinerary.budget_split || {},
      daily_budget: itinerary.daily_budget || Math.round(Number(totalBudget) / tripDays(startDate, endDate)),
      dining: itinerary.dining || [],
      guides: itinerary.guides || [],
      trip_tips: itinerary.trip_tips || [],
    },
  };
}

export function unavailablePlan({ name, destination, totalBudget, from, startDate, endDate }) {
  const budget = Number(totalBudget);
  return unavailable({
    traveler: name,
    destination,
    totalBudget: budget,
    startDate,
    endDate,
    from,
    summary: 'Trip planning is unavailable because no AI provider or agent service is configured.',
    itinerary: {
      transport: null,
      transportOptions: [],
      stay: null,
      stayOptions: [],
      attractions: [],
      weather: null,
      budget_split: {},
      daily_budget: Math.round(budget / tripDays(startDate, endDate)),
      dining: [],
      guides: [],
      trip_tips: [],
    },
  });
}

export async function planTrip({ name, destination, totalBudget, from, startDate, endDate }) {
  const budget = Number(totalBudget);
  const context = { name, destination, totalBudget: budget, from, startDate, endDate };
  const days = tripDays(startDate, endDate);

  // Attempt multi-agent plan first
  const agentPlan = await getAgentPlan(context);
  const normalizedAgentPlan = normalizeAgentPlan(agentPlan, context);
  if (normalizedAgentPlan) return withSource(normalizedAgentPlan, 'ai-service');

  const schema = {
    traveler: name,
    destination,
    totalBudget: budget,
    startDate,
    endDate,
    summary: 'A detailed 3-sentence summary of the trip highlights.',
    itinerary: {
      transport: { mode: 'train|bus|flight', name: 'Specific train/bus name', from, to: destination, price: 0, duration: 'e.g. 4h 30m', provider: 'e.g. IndiGo/IRCTC' },
      transportOptions: [
        { mode: 'train|bus|flight', name: 'Option name', price: 0, duration: 'string', provider: 'string', tip: 'Why choose this?' }
      ],
      stay: { type: 'hostel|hotel|homestay', name: 'Real hotel name', pricePerNight: 0, rating: 4.5, area: 'Specific neighborhood' },
      stayOptions: [
        { type: 'hostel|hotel|homestay', name: 'Option name', pricePerNight: 0, rating: 0, area: 'string', amenities: ['wifi', 'AC'] }
      ],
      attractions: [
        { name: 'string', category: 'Culture|Nature|Adventure', rating: 4.8, entryFee: 0, description: 'Detailed description', area: 'Neighborhood' }
      ],
      weather: { bestMonths: ['October', 'November'], avoidMonths: ['May'], avgTempC: { min: 15, max: 28 }, summary: 'Detailed seasonal advice' },
      budget_split: { transport: 0, stay: 0, food: 0, activities: 0, buffer: 0 },
      daily_budget: 0,
      dining: [{ name: 'string', type: 'cafe|restaurant', cuisine: 'string', rating: 4.5, mustTry: 'Dish name', location: 'Area' }],
      guides: [{ name: 'Company/Service name', languages: ['English', 'Hindi'], rating: 4.5, pricePerDay: 0, specialty: 'History/Food', verification: 'How to verify' }],
      trip_tips: ['Practical safety/culture tip 1', 'Tip 2', 'Tip 3', 'Tip 4', 'Tip 5'],
    },
  };

  const prompt = `### ROLE
You are "Bharat Yatra", the world's leading expert on Indian travel. Your goal is to create a 100% dynamic, realistic, and budget-optimized trip plan for ${destination}, India.

### CONSTRAINTS
1. ONLY INDIA: All locations, transport, and dining must be within India.
2. CURRENCY: Use Indian Rupees (INR/₹) exclusively. All prices must be realistic for 2024-2025.
3. BUDGET: The total budget is INR ${budget}. The sum of transport, stay, food (estimate), and activities MUST NOT exceed this.
4. REALISM: Use real train names (e.g., Shatabdi, Rajdhani), real airlines (e.g., IndiGo, Air India), and real hotel/hostel names.
5. NO PLACEHOLDERS: Do not use "Hotel X" or "Train Y". Use specific, searchable names.

### TRIP DETAILS
- Traveler: ${name}
- Origin: ${from}
- Destination: ${destination}
- Duration: ${days} days (from ${startDate || 'flexible'} to ${endDate || 'flexible'})
- Total Budget: INR ${budget}

### REQUIRED OUTPUT STRUCTURE
Return a JSON object exactly matching the provided schema. 
- "itinerary.transport": The best recommended way to get from ${from} to ${destination}.
- "itinerary.transportOptions": At least 3 different ways to travel (mix of modes).
- "itinerary.stay": The primary recommended accommodation.
- "itinerary.stayOptions": At least 3 varied options (Hostels, Boutique Hotels, Homestays).
- "itinerary.attractions": At least 10 must-visit spots with specific areas and realistic entry fees.
- "itinerary.dining": 5 real cafes/restaurants with "mustTry" local dishes.
- "itinerary.guides": 3 real ways/services to find local guides.

Ensure the "summary" is enticing and personalized for ${name}.`;

  const data = await generateFeature(prompt, schema);
  if (data?.itinerary) return data;

  return unavailablePlan(context);
}

export async function searchTransport({ from, to, budget, mode, startDate, endDate }) {
  const schema = {
    options: [{ mode: 'train|bus|flight', name: 'string', from: 'string', to: 'string', price: 0, duration: 'string', provider: 'string', departureTime: 'string', arrivalTime: 'string', tip: 'string' }],
  };
  const dateRange = startDate && endDate ? ` between ${startDate} and ${endDate}` : '';
  const prompt = `### TRANSPORT EXPERT
Search for at least 8 REAL transport options from ${from} to ${to} in India${dateRange}.
Total Budget: INR ${budget}
${mode ? `Preferred Mode: ${mode}` : 'Include a mix of Trains (IRCTC), Buses (RedBus/State RTC), and Flights (IndiGo/Air India).'}

### RULES
1. REAL NAMES ONLY: Use real train numbers/names (e.g., 12002 Shatabdi), real airline codes, and real bus operators.
2. REALISTIC PRICING: Match current 2024-2025 Indian travel rates.
3. TIPS: Include a "tip" for each option explaining why it's good (e.g., "Fastest option", "Best for scenery", "Most budget-friendly").`;

  const data = await generateFeature(prompt, schema);
  if (data?.options?.length) {
    const options = mode ? data.options.filter((o) => o.mode === mode) : data.options;
    return withSource({ from, to, budget, startDate, endDate, options }, data.source);
  }

  return unavailable({ from, to, budget, startDate, endDate, options: [] });
}

export async function searchStays({ destination, budget, type }) {
  const schema = { stays: [{ type: 'hostel|hotel|homestay|airbnb', name: 'string', pricePerNight: 0, rating: 0, area: 'string', amenities: ['string'], photoUrl: 'string' }] };
  const prompt = `### ACCOMMODATION EXPERT
Find 10 REAL and high-quality stays in ${destination}, India within a total trip budget of INR ${budget}.
${type ? `Preferred Type: ${type}` : 'Include a mix of Zostels/Hostels, Boutique Hotels, and Homestays.'}

### RULES
1. REAL NAMES: Use specific names of hotels/hostels (e.g., "The Hosteller Jaipur", "Umaid Bhawan").
2. AREAS: Specify the exact area/neighborhood (e.g., "Hawa Mahal area", "Bani Park").
3. AMENITIES: List at least 4 real amenities for each stay.`;

  const data = await generateFeature(prompt, schema);
  if (data?.stays?.length) {
    const stays = type ? data.stays.filter((s) => s.type === type) : data.stays;
    return withSource({ destination, budget, stays }, data.source);
  }

  return unavailable({ destination, budget, stays: [] });
}

export async function getAttractions(destination) {
  const schema = { attractions: [{ name: 'string', category: 'Culture|History|Nature|Market', rating: 0, entryFee: 0, bestTime: 'Morning|Evening', duration: '2-3 hours', description: 'string', area: 'string', photoUrl: 'string', famousFor: 'string' }] };
  const prompt = `### LOCAL TOURISM EXPERT
Identify the 15 most important tourist attractions in ${destination}, India. 

### RULES
1. DIVERSITY: Include a mix of historical monuments, spiritual sites, local markets, and hidden gems.
2. FEES: Provide exact or highly realistic entry fees in INR for Indian tourists.
3. FAMOUS FOR: Be specific about why it is a "must-visit" (e.g., "Best sunset view", "16th-century architecture").`;

  const data = await generateFeature(prompt, schema);
  if (data?.attractions?.length) return withSource({ destination, attractions: data.attractions }, data.source);

  return unavailable({ destination, attractions: [] });
}

export async function getRecommendations(profile) {
  const agentResult = await getAgentRecommendations(profile);
  if (agentResult?.recommendations?.length) return withSource(agentResult, agentResult.source || 'ai-service');

  const schema = {
    recommendations: [{ city: 'string', state: 'string', tags: [], reason: 'string', estimatedBudget: 0 }],
  };
  const prompt = `Suggest 5 India destinations for this traveler profile:
${JSON.stringify(profile)}
Only Indian cities/states. Personalize reasons based on travel history and preferences.`;
  const data = await generateFeature(prompt, schema);
  if (data?.recommendations?.length) return withSource({ recommendations: data.recommendations }, data.source);

  return unavailable({ recommendations: [] });
}

export async function getWeather(destination) {
  const schema = {
    destination,
    bestMonths: [],
    avoidMonths: [],
    avgTempC: { min: 0, max: 0 },
    summary: 'string',
    packingTips: [],
  };
  const prompt = `Best time to visit ${destination}, India. Include monsoon, winter, summer advice and packing tips.`;
  const data = await generateFeature(prompt, schema);
  if (data?.summary) return withSource(data, data.source);

  return unavailable({
    destination,
    bestMonths: [],
    avoidMonths: [],
    avgTempC: null,
    summary: 'Weather advice is unavailable because no AI or weather provider is configured.',
    packingTips: [],
  });
}

export async function getDining(destination, type) {
  const schema = { places: [{ name: 'string', cuisine: 'string', rating: 0, mustTry: 'string', priceRange: 'string', photoUrl: 'string', reviews: ['string'], location: 'string', type: 'cafe|restaurant|shopping' }] };
  const prompt = `List 15 famous cafes, restaurants, and shopping markets in ${destination}, India. Include cuisine, ratings, must-try dishes, price range, photo URLs when available, short review summaries, exact location, and type.`;
  const data = await generateFeature(prompt, schema);
  if (data?.places?.length) {
    const places = type ? data.places.filter((p) => p.type === type) : data.places;
    return withSource({ destination, places }, data.source);
  }

  return unavailable({ destination, places: [] });
}

export async function getSchedules(city) {
  const schema = { city: 'string', metro: [{ line: 'string', first: 'string', last: 'string', frequency: 'string' }], bus: [{ route: 'string', first: 'string', last: 'string', frequency: 'string' }], tips: [] };
  const prompt = `Local bus and metro timing guidance for ${city}, India. Include metro lines if applicable, city buses if applicable, and verification tips for current schedules.`;
  const data = await generateFeature(prompt, schema);
  if (data?.city) return withSource(data, data.source);

  return unavailable({ city, metro: [], bus: [], tips: [] });
}

export async function getGuides(destination) {
  const schema = { guides: [{ name: 'string', phone: 'string', languages: [], rating: 0, pricePerDay: 0, specialty: 'string', verification: 'string' }] };
  const prompt = `List 4 real ways to find local travel guides for ${destination}, India. Prefer guide organizations, official tourism offices, or platform search terms. Do not invent phone numbers. Include price per day in INR if known and how to verify credentials.`;
  const data = await generateFeature(prompt, schema);
  if (data?.guides?.length) return withSource({ destination, guides: data.guides }, data.source);

  return unavailable({ destination, guides: [] });
}

export async function getSoloMatchAdvice({ destination, bio, name }) {
  const schema = {
    icebreakers: ['string'],
    safetyTips: ['string'],
    groupIdeas: ['string'],
  };
  const prompt = `Solo traveler going to ${destination}, India. Bio: ${bio || ''}. Name: ${name || 'Traveler'}. Give icebreakers, safety tips, and group activity ideas.`;
  const data = await generateFeature(prompt, schema);
  if (data?.icebreakers || data?.safetyTips || data?.groupIdeas) return data;

  return unavailable({ icebreakers: [], safetyTips: [], groupIdeas: [] });
}

export async function enhanceJournal({ title, content, destination }) {
  const schema = { title: 'string', enhancedContent: 'string', highlights: ['string'], mood: 'string' };
  const prompt = `Enhance this India travel journal entry for ${destination}.
Title: ${title}
Content: ${content}
Polish the writing, add sensory details, keep authentic tone.`;
  const data = await generateFeature(prompt, schema);
  if (data?.enhancedContent) return data;

  return unavailable({ title, enhancedContent: content, highlights: [], mood: '' });
}

export async function getBudgetAdvice({ destination, totalBudget, expenses }) {
  const schema = { advice: 'string', savingsTips: ['string'], projectedRemaining: 0, alert: false };
  const prompt = `Budget advice for ${destination}, India trip. Total INR ${totalBudget}. Expenses so far: ${JSON.stringify(expenses || [])}.`;
  const data = await generateFeature(prompt, schema);
  if (data?.advice) return data;

  return unavailable({
    advice: 'Budget advice is unavailable because no AI provider is configured.',
    savingsTips: [],
    projectedRemaining: totalBudget,
    alert: false,
  });
}

export async function generateTripReminders({ destination, budget, name }) {
  const schema = { reminders: [{ title: 'string', message: 'string', type: 'reminder|budget|trip', daysBefore: 0 }] };
  const prompt = `Create 5 helpful trip reminders for ${name} visiting ${destination}, India, budget INR ${budget}.`;
  const data = await generateFeature(prompt, schema);
  if (data?.reminders?.length) return data.reminders;

  return [];
}

export { isDeepSeekConfigured, isGeminiConfigured, isOpenRouterConfigured };
