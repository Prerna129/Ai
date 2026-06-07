import { generateJSON, generateText, isGeminiConfigured } from './gemini.js';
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

export async function planTrip({ name, destination, totalBudget, from }) {
  const budget = Number(totalBudget);
  const schema = {
    traveler: name,
    destination,
    totalBudget: budget,
    summary: 'string',
    itinerary: {
      transport: { mode: 'train|bus|flight', name: 'string', from: 'string', to: 'string', price: 0, duration: 'string', provider: 'string' },
      transportOptions: [],
      stay: { type: 'hostel|hotel|homestay', name: 'string', pricePerNight: 0, rating: 0 },
      stayOptions: [],
      attractions: [{ name: 'string', category: 'string', rating: 0, entryFee: 0 }],
      weather: { bestMonths: [], avoidMonths: [], avgTempC: { min: 0, max: 0 }, summary: 'string' },
      budget_split: { transport: 0, stay: 0, food: 0, activities: 0, buffer: 0 },
      daily_budget: 0,
      dining: [{ name: 'string', type: 'cafe|restaurant|shopping', cuisine: 'string', rating: 0 }],
      guides: [{ name: 'string', phone: 'string', languages: [], rating: 0, pricePerDay: 0 }],
      trip_tips: ['string'],
    },
  };

  const prompt = `Create a complete 7-day India trip plan.
Traveler: ${name}
From: ${from}
Destination: ${destination} (India)
Total budget: ₹${budget} INR
Include cheapest transport, affordable stays, top attractions, weather advice, budget split, 3 dining spots, 2 local guide profiles (use sample Indian phone format +91-9XXXXXXXXX), and 5 packing/trip tips.`;

  const data = await generateJSON(prompt, schema);
  if (data?.itinerary) return withSource(data, 'gemini');

  return withSource(buildMockPlan(name, destination, budget, from), 'mock');
}

function buildMockPlan(name, destination, budget, from) {
  const transportOptions = mockTransport(destination, budget);
  const stayOptions = mockStays(destination, budget);
  return {
    traveler: name,
    destination,
    totalBudget: budget,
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
      daily_budget: Math.round(budget / 7),
      dining: mockDining(destination),
      guides: mockGuides(destination),
      trip_tips: ['Book trains on IRCTC early', 'Carry valid ID', 'Respect local customs'],
    },
  };
}

export async function searchTransport({ from, to, budget, mode }) {
  const schema = {
    options: [{ mode: 'train|bus|flight', name: 'string', from: 'string', to: 'string', price: 0, duration: 'string', provider: 'string', tip: 'string' }],
  };
  const prompt = `List 4 cheapest ways to travel in India from ${from} to ${to}, total budget ₹${budget}. Include trains (IRCTC), buses (redBus), and flights if affordable.${mode ? ` Prefer mode: ${mode}.` : ''}`;
  const data = await generateJSON(prompt, schema);
  if (data?.options?.length) {
    let options = data.options;
    if (mode) options = options.filter((o) => o.mode === mode);
    return withSource({ from, to, budget, options }, 'gemini');
  }
  let options = mockTransport(to, Number(budget));
  if (mode) options = options.filter((r) => r.mode === mode);
  return withSource({ from, to, budget, options }, 'mock');
}

export async function searchStays({ destination, budget, type }) {
  const schema = { stays: [{ type: 'hostel|hotel|homestay|airbnb', name: 'string', pricePerNight: 0, rating: 0, area: 'string' }] };
  const prompt = `List 5 budget stays in ${destination}, India within ₹${budget} total trip budget.${type ? ` Type: ${type}.` : ''} Include hostels (Zostel-style), hotels, homestays.`;
  const data = await generateJSON(prompt, schema);
  if (data?.stays?.length) {
    let stays = data.stays;
    if (type) stays = stays.filter((s) => s.type === type);
    return withSource({ destination, budget, stays }, 'gemini');
  }
  let stays = mockStays(destination, Number(budget));
  if (type) stays = stays.filter((s) => s.type === type);
  return withSource({ destination, budget, stays }, 'mock');
}

export async function getAttractions(destination) {
  const schema = { attractions: [{ name: 'string', category: 'string', rating: 0, entryFee: 0, bestTime: 'string', duration: 'string' }] };
  const prompt = `List 8 top tourist attractions in ${destination}, India with entry fees in INR.`;
  const data = await generateJSON(prompt, schema);
  if (data?.attractions?.length) return withSource({ destination, attractions: data.attractions }, 'gemini');
  return withSource({ destination, attractions: mockAttractions(destination) }, 'mock');
}

export async function getRecommendations(profile) {
  const schema = {
    recommendations: [{ city: 'string', state: 'string', tags: [], reason: 'string', estimatedBudget: 0 }],
  };
  const prompt = `Suggest 5 India destinations for this traveler profile:
${JSON.stringify(profile)}
Only Indian cities/states. Personalize reasons based on travel history and preferences.`;
  const data = await generateJSON(prompt, schema);
  if (data?.recommendations?.length) return withSource({ recommendations: data.recommendations }, 'gemini');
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
  const data = await generateJSON(prompt, schema);
  if (data?.summary) return withSource(data, 'gemini');
  return withSource(mockWeather(destination), 'mock');
}

export async function getDining(destination, type) {
  const schema = { places: [{ name: 'string', type: 'cafe|restaurant|shopping', cuisine: 'string', rating: 0, mustTry: 'string', priceRange: 'string' }] };
  const prompt = `Famous cafes, restaurants, and shopping markets in ${destination}, India.${type ? ` Filter type: ${type}.` : ''} List 6 places.`;
  const data = await generateJSON(prompt, schema);
  if (data?.places?.length) {
    let places = data.places;
    if (type) places = places.filter((p) => p.type === type);
    return withSource({ destination, places }, 'gemini');
  }
  let places = mockDining(destination);
  if (type) places = places.filter((p) => p.type === type);
  return withSource({ destination, places }, 'mock');
}

export async function getSchedules(city) {
  const schema = { city: 'string', metro: [{ line: 'string', first: 'string', last: 'string', frequency: 'string' }], bus: [{ route: 'string', first: 'string', last: 'string', frequency: 'string' }], tips: [] };
  const prompt = `Local bus and metro timings for ${city}, India. Include Delhi/Mumbai/Bengaluru metro if applicable, else city buses.`;
  const data = await generateJSON(prompt, schema);
  if (data?.city) return withSource(data, 'gemini');
  return withSource(mockSchedules(city), 'mock');
}

export async function getGuides(destination) {
  const schema = { guides: [{ name: 'string', phone: '+91-XXXXXXXXXX', languages: [], rating: 0, pricePerDay: 0, specialty: 'string' }] };
  const prompt = `List 4 local travel guides for ${destination}, India. Sample phone format +91-9XXXXXXXXX, price per day in INR. Note: illustrative contacts for demo.`;
  const data = await generateJSON(prompt, schema);
  if (data?.guides?.length) return withSource({ destination, guides: data.guides }, 'gemini');
  return withSource({ destination, guides: mockGuides(destination) }, 'mock');
}

export async function getSoloMatchAdvice({ destination, bio, name }) {
  const schema = {
    icebreakers: ['string'],
    safetyTips: ['string'],
    groupIdeas: ['string'],
  };
  const prompt = `Solo traveler going to ${destination}, India. Bio: ${bio || 'Adventure seeker'}. Name: ${name || 'Traveler'}. Give icebreakers, safety tips, group activity ideas.`;
  const data = await generateJSON(prompt, schema);
  if (data) return withSource(data, 'gemini');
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
  const data = await generateJSON(prompt, schema);
  if (data) return withSource(data, 'gemini');
  return withSource({ title, enhancedContent: content, highlights: [], mood: 'adventurous' }, 'mock');
}

export async function getBudgetAdvice({ destination, totalBudget, expenses }) {
  const schema = { advice: 'string', savingsTips: ['string'], projectedRemaining: 0, alert: false };
  const prompt = `Budget advice for ${destination}, India trip. Total ₹${totalBudget}. Expenses so far: ${JSON.stringify(expenses || [])}.`;
  const data = await generateJSON(prompt, schema);
  if (data) return withSource(data, 'gemini');
  return withSource({ advice: 'Track daily spends', savingsTips: ['Eat at local dhabas', 'Use trains over flights'], projectedRemaining: totalBudget, alert: false }, 'mock');
}

export async function generateTripReminders({ destination, budget, name }) {
  const schema = { reminders: [{ title: 'string', message: 'string', type: 'reminder|budget|trip', daysBefore: 0 }] };
  const prompt = `Create 5 helpful trip reminders for ${name} visiting ${destination}, India, budget ₹${budget}.`;
  const data = await generateJSON(prompt, schema);
  if (data?.reminders?.length) return data.reminders;
  return [
    { title: 'Trip planned!', message: `Your ${destination} itinerary is ready.`, type: 'trip', daysBefore: 0 },
    { title: 'Book transport', message: 'Check IRCTC/redBus for best fares.', type: 'reminder', daysBefore: 7 },
    { title: 'Pack for weather', message: 'Review weather tips before packing.', type: 'reminder', daysBefore: 3 },
    { title: 'Budget check', message: `Daily budget ~₹${Math.round(budget / 7)}`, type: 'budget', daysBefore: 1 },
  ];
}

export { isGeminiConfigured };
