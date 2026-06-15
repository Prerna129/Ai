import { generateJSON, generateText, isGeminiConfigured } from './gemini.js';
import { generateJSON as generateJSONOpenRouter, generateText as generateTextOpenRouter, isOpenRouterConfigured } from './openrouter.js';
import {
  mockTransport,
  mockStays,
  mockAttractions,
  mockWeather,
  mockDining,
  mockGuides,
  mockSchedules,
} from '../data/mockData.js';

const withSource = (data, source) => ({ ...data, source });

export async function planTrip({ name, destination, totalBudget, from, startDate, endDate }) {
  const budget = Number(totalBudget);
  const schema = {
    traveler: name,
    destination,
    totalBudget: budget,
    startDate,
    endDate,
    summary: 'string',
    itinerary: {
      transport: { mode: 'train|bus|flight', name: 'string', from: 'string', to: 'string', price: 0, duration: 'string', provider: 'string' },
      transportOptions: [],
      stay: { type: 'hostel|hotel|homestay', name: 'string', pricePerNight: 0, rating: 0 },
      stayOptions: [],
      attractions: [{ name: 'string', category: 'string', rating: 0, entryFee: 0, description: 'string', area: 'string' }],
      weather: { bestMonths: [], avoidMonths: [], avgTempC: { min: 0, max: 0 }, summary: 'string' },
      budget_split: { transport: 0, stay: 0, food: 0, activities: 0, buffer: 0 },
      daily_budget: 0,
      dining: [{ name: 'string', type: 'cafe|restaurant|shopping', cuisine: 'string', rating: 0, photoUrl: 'string', reviews: ['string'] }],
      guides: [{ name: 'string', phone: 'string', languages: [], rating: 0, pricePerDay: 0 }],
      trip_tips: ['string'],
    },
  };

  const tripDuration = startDate && endDate ? Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)) : 7;
  const prompt = `Create a complete ${tripDuration}-day India trip plan.
Traveler: ${name}
From: ${from}
Destination: ${destination} (India)
Trip dates: ${startDate || 'flexible'} to ${endDate || 'flexible'}
Total budget: ₹${budget} INR
Include cheapest transport, affordable stays, top attractions with descriptions and areas, weather advice, budget split, 3 dining spots with photos and reviews, 2 local guide profiles (use sample Indian phone format +91-9XXXXXXXXX), and 5 packing/trip tips.`;

  let data = await generateJSON(prompt, schema);
  if (data?.itinerary) return withSource(data, 'gemini');

  // Fallback to OpenRouter if Gemini fails
  if (isOpenRouterConfigured()) {
    data = await generateJSONOpenRouter(prompt, schema);
    if (data?.itinerary) return withSource(data, 'openrouter');
  }

  return withSource(buildMockPlan(name, destination, budget, from, startDate, endDate), 'mock');
}

function buildMockPlan(name, destination, budget, from, startDate, endDate) {
  const transportOptions = mockTransport(destination, budget);
  const stayOptions = mockStays(destination, budget);
  const tripDuration = startDate && endDate ? Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)) : 7;
  return {
    traveler: name,
    destination,
    totalBudget: budget,
    startDate,
    endDate,
    summary: `${name}, your ${destination} trip fits within ₹${budget.toLocaleString('en-IN')}`,
    itinerary: {
      transport: transportOptions[0],
      transportOptions,
      stay: stayOptions[0],
      stayOptions,
      attractions: mockAttractions(destination),
      weather: mockWeather(destination),
      budget_split: {
        transport: Math.round(budget * 0.25),
        stay: Math.round(budget * 0.35),
        food: Math.round(budget * 0.2),
        activities: Math.round(budget * 0.12),
        buffer: Math.round(budget * 0.08),
      },
      daily_budget: Math.round(budget / tripDuration),
      dining: mockDining(destination),
      guides: mockGuides(destination),
      trip_tips: ['Book trains on IRCTC early', 'Carry valid ID', 'Respect local customs'],
    },
  };
}

export async function searchTransport({ from, to, budget, mode, startDate, endDate }) {
  const schema = {
    options: [{ mode: 'train|bus|flight', name: 'string', from: 'string', to: 'string', price: 0, duration: 'string', provider: 'string', departureTime: 'string', arrivalTime: 'string', tip: 'string' }],
  };
  const dateRange = startDate && endDate ? ` between ${startDate} and ${endDate}` : '';
  const prompt = `List 8 cheapest ways to travel in India from ${from} to ${to}${dateRange}, total budget ₹${budget}. Include ALL available trains (IRCTC), buses (redBus), and flights if affordable. Show departure and arrival times.${mode ? ` Prefer mode: ${mode}.` : ''}`;
  let data = await generateJSON(prompt, schema);
  if (data?.options?.length) {
    let options = data.options;
    if (mode) options = options.filter((o) => o.mode === mode);
    return withSource({ from, to, budget, startDate, endDate, options }, 'gemini');
  }

  // Fallback to OpenRouter if Gemini fails
  if (isOpenRouterConfigured()) {
    data = await generateJSONOpenRouter(prompt, schema);
    if (data?.options?.length) {
      let options = data.options;
      if (mode) options = options.filter((o) => o.mode === mode);
      return withSource({ from, to, budget, startDate, endDate, options }, 'openrouter');
    }
  }

  let options = mockTransport(to, Number(budget));
  if (mode) options = options.filter((r) => r.mode === mode);
  return withSource({ from, to, budget, startDate, endDate, options }, 'mock');
}

export async function searchStays({ destination, budget, type }) {
  const schema = { stays: [{ type: 'hostel|hotel|homestay|airbnb', name: 'string', pricePerNight: 0, rating: 0, area: 'string', amenities: ['string'], photoUrl: 'string' }] };
  const prompt = `List 10 budget stays in ${destination}, India within ₹${budget} total trip budget.${type ? ` Type: ${type}.` : ''} Include ALL available hostels (Zostel-style), hotels, homestays, and Airbnbs. Show amenities and photos.`;
  let data = await generateJSON(prompt, schema);
  if (data?.stays?.length) {
    let stays = data.stays;
    if (type) stays = stays.filter((s) => s.type === type);
    return withSource({ destination, budget, stays }, 'gemini');
  }

  // Fallback to OpenRouter if Gemini fails
  if (isOpenRouterConfigured()) {
    data = await generateJSONOpenRouter(prompt, schema);
    if (data?.stays?.length) {
      let stays = data.stays;
      if (type) stays = stays.filter((s) => s.type === type);
      return withSource({ destination, budget, stays }, 'openrouter');
    }
  }

  let stays = mockStays(destination, Number(budget));
  if (type) stays = stays.filter((s) => s.type === type);
  return withSource({ destination, budget, stays }, 'mock');
}

export async function getAttractions(destination) {
  const schema = { attractions: [{ name: 'string', category: 'string', rating: 0, entryFee: 0, bestTime: 'string', duration: 'string', description: 'string', area: 'string', photoUrl: 'string', famousFor: 'string' }] };
  const prompt = `List 15 ALL famous tourist attractions in ${destination}, India and its surrounding areas/states. Include historical sites, natural landmarks, religious places, markets, and cultural spots. Show entry fees, best time to visit, duration, detailed description, area/location, photos, and what each place is famous for.`;
  let data = await generateJSON(prompt, schema);
  if (data?.attractions?.length) return withSource({ destination, attractions: data.attractions }, 'gemini');

  // Fallback to OpenRouter if Gemini fails
  if (isOpenRouterConfigured()) {
    data = await generateJSONOpenRouter(prompt, schema);
    if (data?.attractions?.length) return withSource({ destination, attractions: data.attractions }, 'openrouter');
  }

  return withSource({ destination, attractions: mockAttractions(destination) }, 'mock');
}

export async function getRecommendations(profile) {
  const schema = {
    recommendations: [{ city: 'string', state: 'string', tags: [], reason: 'string', estimatedBudget: 0 }],
  };
  const prompt = `Suggest 5 India destinations for this traveler profile:
${JSON.stringify(profile)}
Only Indian cities/states. Personalize reasons based on travel history and preferences.`;
  let data = await generateJSON(prompt, schema);
  if (data?.recommendations?.length) return withSource({ recommendations: data.recommendations }, 'gemini');

  // Fallback to OpenRouter if Gemini fails
  if (isOpenRouterConfigured()) {
    data = await generateJSONOpenRouter(prompt, schema);
    if (data?.recommendations?.length) return withSource({ recommendations: data.recommendations }, 'openrouter');
  }

  return null;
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
  const prompt = `Best time to visit ${destination}, India. Monsoon, winter, summer advice and packing tips.`;
  let data = await generateJSON(prompt, schema);
  if (data?.summary) return withSource(data, 'gemini');

  // Fallback to OpenRouter if Gemini fails
  if (isOpenRouterConfigured()) {
    data = await generateJSONOpenRouter(prompt, schema);
    if (data?.summary) return withSource(data, 'openrouter');
  }

  return withSource(mockWeather(destination), 'mock');
}

export async function getDining(destination, type) {
  const schema = { places: [{ name: 'string', cuisine: 'string', rating: 0, mustTry: 'string', priceRange: 'string', photoUrl: 'string', reviews: ['string'], location: 'string', type: 'cafe|restaurant|shopping' }] };
  const prompt = `List 15 ALL famous cafes, restaurants, and shopping markets in ${destination}, India. Show ALL together without categorization. Include cuisine, ratings, must-try dishes, price range, photos, customer reviews, and exact location. Do not separate by type - show everything together.`;
  let data = await generateJSON(prompt, schema);
  if (data?.places?.length) {
    let places = data.places;
    if (type) places = places.filter((p) => p.type === type);
    return withSource({ destination, places }, 'gemini');
  }

  // Fallback to OpenRouter if Gemini fails
  if (isOpenRouterConfigured()) {
    data = await generateJSONOpenRouter(prompt, schema);
    if (data?.places?.length) {
      let places = data.places;
      if (type) places = places.filter((p) => p.type === type);
      return withSource({ destination, places }, 'openrouter');
    }
  }

  let places = mockDining(destination);
  if (type) places = places.filter((p) => p.type === type);
  return withSource({ destination, places }, 'mock');
}

export async function getSchedules(city) {
  const schema = { city: 'string', metro: [{ line: 'string', first: 'string', last: 'string', frequency: 'string' }], bus: [{ route: 'string', first: 'string', last: 'string', frequency: 'string' }], tips: [] };
  const prompt = `Local bus and metro timings for ${city}, India. Include Delhi/Mumbai/Bengaluru metro if applicable, else city buses.`;
  let data = await generateJSON(prompt, schema);
  if (data?.city) return withSource(data, 'gemini');

  // Fallback to OpenRouter if Gemini fails
  if (isOpenRouterConfigured()) {
    data = await generateJSONOpenRouter(prompt, schema);
    if (data?.city) return withSource(data, 'openrouter');
  }

  return withSource(mockSchedules(city), 'mock');
}

export async function getGuides(destination) {
  const schema = { guides: [{ name: 'string', phone: '+91-XXXXXXXXXX', languages: [], rating: 0, pricePerDay: 0, specialty: 'string' }] };
  const prompt = `List 4 local travel guides for ${destination}, India. Sample phone format +91-9XXXXXXXXX, price per day in INR. Note: illustrative contacts for demo.`;
  let data = await generateJSON(prompt, schema);
  if (data?.guides?.length) return withSource({ destination, guides: data.guides }, 'gemini');

  // Fallback to OpenRouter if Gemini fails
  if (isOpenRouterConfigured()) {
    data = await generateJSONOpenRouter(prompt, schema);
    if (data?.guides?.length) return withSource({ destination, guides: data.guides }, 'openrouter');
  }

  return withSource({ destination, guides: mockGuides(destination) }, 'mock');
}

export async function getSoloMatchAdvice({ destination, bio, name }) {
  const schema = {
    icebreakers: ['string'],
    safetyTips: ['string'],
    groupIdeas: ['string'],
  };
  const prompt = `Solo traveler going to ${destination}, India. Bio: ${bio || 'Adventure seeker'}. Name: ${name || 'Traveler'}. Give icebreakers, safety tips, group activity ideas.`;
  let data = await generateJSON(prompt, schema);
  if (data) return withSource(data, 'gemini');

  // Fallback to OpenRouter if Gemini fails
  if (isOpenRouterConfigured()) {
    data = await generateJSONOpenRouter(prompt, schema);
    if (data) return withSource(data, 'openrouter');
  }

  return withSource({
    icebreakers: [`Anyone else exploring ${destination}?`, 'Looking for a travel buddy for local food tour'],
    safetyTips: ['Share itinerary with family', 'Use official taxis', 'Keep emergency numbers handy'],
    groupIdeas: ['Join a walking tour', 'Visit main market together'],
  }, 'mock');
}

export async function enhanceJournal({ title, content, destination }) {
  const schema = { title: 'string', enhancedContent: 'string', highlights: ['string'], mood: 'string' };
  const prompt = `Enhance this India travel journal entry for ${destination}.
Title: ${title}
Content: ${content}
Polish the writing, add sensory details, keep authentic tone.`;
  let data = await generateJSON(prompt, schema);
  if (data) return withSource(data, 'gemini');

  // Fallback to OpenRouter if Gemini fails
  if (isOpenRouterConfigured()) {
    data = await generateJSONOpenRouter(prompt, schema);
    if (data) return withSource(data, 'openrouter');
  }

  return withSource({ title, enhancedContent: content, highlights: [], mood: 'adventurous' }, 'mock');
}

export async function getBudgetAdvice({ destination, totalBudget, expenses }) {
  const schema = { advice: 'string', savingsTips: ['string'], projectedRemaining: 0, alert: false };
  const prompt = `Budget advice for ${destination}, India trip. Total ₹${totalBudget}. Expenses so far: ${JSON.stringify(expenses || [])}.`;
  let data = await generateJSON(prompt, schema);
  if (data) return withSource(data, 'gemini');

  // Fallback to OpenRouter if Gemini fails
  if (isOpenRouterConfigured()) {
    data = await generateJSONOpenRouter(prompt, schema);
    if (data) return withSource(data, 'openrouter');
  }

  return withSource({ advice: 'Track daily spends', savingsTips: ['Eat at local dhabas', 'Use trains over flights'], projectedRemaining: totalBudget, alert: false }, 'mock');
}

export async function generateTripReminders({ destination, budget, name }) {
  const schema = { reminders: [{ title: 'string', message: 'string', type: 'reminder|budget|trip', daysBefore: 0 }] };
  const prompt = `Create 5 helpful trip reminders for ${name} visiting ${destination}, India, budget ₹${budget}.`;
  let data = await generateJSON(prompt, schema);
  if (data?.reminders?.length) return data.reminders;

  // Fallback to OpenRouter if Gemini fails
  if (isOpenRouterConfigured()) {
    data = await generateJSONOpenRouter(prompt, schema);
    if (data?.reminders?.length) return data.reminders;
  }

  return [
    { title: 'Trip planned!', message: `Your ${destination} itinerary is ready.`, type: 'trip', daysBefore: 0 },
    { title: 'Book transport', message: 'Check IRCTC/redBus for best fares.', type: 'reminder', daysBefore: 7 },
    { title: 'Pack for weather', message: 'Review weather tips before packing.', type: 'reminder', daysBefore: 3 },
    { title: 'Budget check', message: `Daily budget ~₹${Math.round(budget / 7)}`, type: 'budget', daysBefore: 1 },
  ];
}

export { isGeminiConfigured, isOpenRouterConfigured };
