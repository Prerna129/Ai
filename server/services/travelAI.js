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

function slugSearch(value) {
  return encodeURIComponent(String(value || '').replace(/\s+/g, ' ').trim());
}

function googleSearchUrl(query) {
  return `https://www.google.com/search?q=${slugSearch(query)}`;
}

function googleMapsUrl(query) {
  return `https://www.google.com/maps/search/?api=1&query=${slugSearch(query)}`;
}

function imageSearchUrl(query) {
  return `https://source.unsplash.com/900x600/?${slugSearch(query)}`;
}

function enrichPlanMedia(plan) {
  if (!plan?.itinerary) return plan;
  const destination = plan.destination || '';
  const itinerary = plan.itinerary;

  const enrich = (item, type) => {
    if (!item) return item;
    const name = item.name || item.provider || item.mode || destination;
    const query = `${name} ${destination} ${type}`;
    return {
      ...item,
      photoUrl: item.photoUrl || item.image || imageSearchUrl(query),
      websiteUrl: item.websiteUrl || item.officialUrl || item.bookingUrl || googleSearchUrl(query),
      bookingUrl: item.bookingUrl || item.websiteUrl || googleSearchUrl(`${query} booking`),
      mapUrl: item.mapUrl || googleMapsUrl(query),
    };
  };

  return {
    ...plan,
    itinerary: {
      ...itinerary,
      transport: enrich(itinerary.transport, 'transport'),
      transportOptions: (itinerary.transportOptions || []).map((item) => enrich(item, 'transport')),
      stay: enrich(itinerary.stay, 'hotel stay'),
      stayOptions: (itinerary.stayOptions || []).map((item) => enrich(item, 'hotel stay')),
      attractions: (itinerary.attractions || []).map((item) => enrich(item, 'tourist attraction')),
      dining: (itinerary.dining || []).map((item) => enrich(item, 'cafe restaurant food')),
    },
  };
}

async function generateFeature(prompt, schema) {
  let data = await generateJSON(prompt, schema);
  if (data) return withSource(data, 'gemini');

  data = await generateJSONDeepSeek(prompt, schema);
  if (data) return withSource(data, 'deepseek');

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

export async function planTrip({
  name,
  destination,
  totalBudget,
  from,
  startDate,
  endDate,
  stayPreferences = [],
  foodPreferences = [],
  stayBudgetMin = 1500,
  stayBudgetMax,
  route = [],
}) {
  const budget = Number(totalBudget);
  const context = { name, destination, totalBudget: budget, from, startDate, endDate };

  const agentPlan = await getAgentPlan(context);
  const normalizedAgentPlan = normalizeAgentPlan(agentPlan, context);
  if (normalizedAgentPlan) return withSource(normalizedAgentPlan, 'ai-service');

  const schema = {
    traveler: name,
    destination,
    totalBudget: budget,
    startDate,
    endDate,
    summary: 'string',
    itinerary: {
      transport: { mode: 'train|bus|flight|cab', name: 'string', from: 'string', to: 'string', price: 0, duration: 'string', provider: 'string', departureTime: 'string', arrivalTime: 'string', websiteUrl: 'string', mapUrl: 'string', photoUrl: 'string' },
      transportOptions: [{ mode: 'train|bus|flight|cab', name: 'string', from: 'string', to: 'string', price: 0, duration: 'string', provider: 'string', departureTime: 'string', arrivalTime: 'string', websiteUrl: 'string', mapUrl: 'string', photoUrl: 'string', tip: 'string' }],
      stay: { type: 'hostel|hotel|homestay|apartment|resort', name: 'string', pricePerNight: 0, rating: 0, area: 'string', review: 'string', websiteUrl: 'string', bookingUrl: 'string', mapUrl: 'string', photoUrl: 'string' },
      stayOptions: [{ type: 'hostel|hotel|homestay|apartment|resort', name: 'string', pricePerNight: 0, rating: 0, area: 'string', review: 'string', websiteUrl: 'string', bookingUrl: 'string', mapUrl: 'string', photoUrl: 'string' }],
      attractions: [{ name: 'string', category: 'string', rating: 0, entryFee: 0, description: 'string', area: 'string', websiteUrl: 'string', mapUrl: 'string', photoUrl: 'string' }],
      weather: { bestMonths: [], avoidMonths: [], avgTempC: { min: 0, max: 0 }, summary: 'string' },
      budget_split: { transport: 0, stay: 0, food: 0, activities: 0, buffer: 0 },
      daily_budget: 0,
      dining: [{ name: 'string', type: 'cafe|restaurant|shopping', cuisine: 'string', rating: 0, photoUrl: 'string', websiteUrl: 'string', mapUrl: 'string', reviews: ['string'], location: 'string', mustTry: 'string' }],
      guides: [{ name: 'string', languages: [], rating: 0, pricePerDay: 0, specialty: 'string', verification: 'string' }],
      dayPlan: [{ day: 1, title: 'string', morning: 'string', afternoon: 'string', evening: 'string', notes: 'string' }],
      trip_tips: ['string'],
    },
  };

  const prompt = `Create a complete ${tripDays(startDate, endDate)}-day India trip plan.
Traveler: ${name}
From: ${from}
Destination: ${destination} (India)
Trip dates: ${startDate || 'flexible'} to ${endDate || 'flexible'}
Total budget: INR ${budget}
Route/stops: ${route.length ? route.join(', ') : 'Use best route'}
Stay preferences: ${stayPreferences.length ? stayPreferences.join(', ') : 'All suitable stays'}
Food preferences: ${foodPreferences.length ? foodPreferences.join(', ') : 'All suitable food'}
Room budget target: INR ${stayBudgetMin || 1500} to INR ${stayBudgetMax || 'flexible'} per night.
Include realistic transport options with verification guidance, real stay/cafe/attraction names, clickable official/booking/map links where known, direct photo URLs where known, top attractions with descriptions and areas, weather advice, budget split, 3 dining spots, guide-finding guidance without invented phone numbers, a day-by-day itinerary, and 5 packing/trip tips. Do not invent exact live availability, guaranteed fares, phone numbers, unavailable rooms, or placeholder transport numbers such as XXX/TBD; use provider or route names when exact numbers require live verification.`;

  const data = await generateFeature(prompt, schema);
  if (data?.itinerary) return enrichPlanMedia(data);

  return unavailablePlan(context);
}

export async function searchTransport({ from, to, budget, mode, startDate, endDate }) {
  const schema = {
    options: [{ mode: 'train|bus|flight', name: 'string', from: 'string', to: 'string', price: 0, duration: 'string', provider: 'string', departureTime: 'string', arrivalTime: 'string', tip: 'string' }],
  };
  const dateRange = startDate && endDate ? ` between ${startDate} and ${endDate}` : '';
  const prompt = `List 8 cheapest ways to travel in India from ${from} to ${to}${dateRange}, total budget INR ${budget}. Include trains, buses, and flights when relevant. Show departure and arrival times.${mode ? ` Prefer mode: ${mode}.` : ''}`;
  const data = await generateFeature(prompt, schema);
  if (data?.options?.length) {
    const options = mode ? data.options.filter((o) => o.mode === mode) : data.options;
    return withSource({ from, to, budget, startDate, endDate, options }, data.source);
  }

  return unavailable({ from, to, budget, startDate, endDate, options: [] });
}

export async function searchStays({ destination, budget, type }) {
  const schema = { stays: [{ type: 'hostel|hotel|homestay|airbnb', name: 'string', pricePerNight: 0, rating: 0, area: 'string', amenities: ['string'], photoUrl: 'string' }] };
  const prompt = `List 10 budget stays in ${destination}, India within INR ${budget} total trip budget.${type ? ` Type: ${type}.` : ''} Include hostels, hotels, homestays, and Airbnbs. Show amenities and photo URLs when available.`;
  const data = await generateFeature(prompt, schema);
  if (data?.stays?.length) {
    const stays = type ? data.stays.filter((s) => s.type === type) : data.stays;
    return withSource({ destination, budget, stays }, data.source);
  }

  return unavailable({ destination, budget, stays: [] });
}

export async function getAttractions(destination) {
  const schema = { attractions: [{ name: 'string', category: 'string', rating: 0, entryFee: 0, bestTime: 'string', duration: 'string', description: 'string', area: 'string', photoUrl: 'string', famousFor: 'string' }] };
  const prompt = `List 15 famous tourist attractions in ${destination}, India and nearby areas. Include historical sites, natural landmarks, religious places, markets, and cultural spots. Show entry fees, best time to visit, duration, description, area/location, photo URLs when available, and what each place is famous for.`;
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
