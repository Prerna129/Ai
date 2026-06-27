import {
  generateJSON as generateGeminiJSON,
  generateGroundedText as generateGeminiGroundedText,
  generateText as generateGeminiText,
  isGeminiConfigured,
} from './gemini.js';
import {
  generateJSON as generateDeepSeekJSON,
  generateText as generateDeepSeekText,
  isDeepSeekConfigured,
} from './deepseek.js';
import {
  generateJSON as generateOpenRouterJSON,
  generateText as generateOpenRouterText,
  isOpenRouterConfigured,
} from './openrouter.js';

const MAX_HISTORY = 6;

function toHistoryText(history = []) {
  return history
    .slice(-MAX_HISTORY)
    .filter((item) => item?.role && item?.content)
    .map((item) => `${item.role === 'assistant' ? 'Assistant' : 'User'}: ${String(item.content).slice(0, 700)}`)
    .join('\n');
}

const responseSchema = {
  answer: 'string',
  quickTips: ['string'],
  nextQuestions: ['string'],
  confidenceNote: 'string',
};

function buildLocalAnswer(question) {
  const lower = question.toLowerCase();
  const destinationMatch = question.match(/\b(?:to|in|for|near)\s+([A-Z][A-Za-z\s]+?)(?:\s+(?:for|from|under|near|with|next|tomorrow|today)|[?.!,]|$)/);
  const destination = destinationMatch?.[1]?.trim() || 'your destination';
  const isHotel = /hotel|stay|hostel|resort|room/.test(lower);
  const isTransport = /train|flight|bus|cab|taxi|transport|travel from|route/.test(lower);
  const isBudget = /budget|cheap|under|cost|price|fare/.test(lower);

  if (isHotel) {
    return {
      answer: `Here is a practical way to shortlist stays in ${destination}:\n\n1. Pick the area first: stay close to the main sightseeing zone if this is a short trip, or near transit if you have early arrivals.\n2. Filter for rating 4.0+, recent reviews, free cancellation, and total price including taxes.\n3. Compare the same property on Google Hotels, Booking, Agoda, MakeMyTrip, and the hotel website before paying.\n4. For budget comfort, prefer business hotels, homestays, or well-reviewed hostels over unknown low-price listings.\n\nI cannot guarantee live room availability from here, so verify today’s final price and cancellation policy on the booking page before confirming.`,
      quickTips: ['Check taxes and fees before comparing prices.', 'Read the newest negative reviews first.', 'Prefer free cancellation for flexible trips.'],
      nextQuestions: ['Suggest best areas to stay', 'Plan transport with this hotel', 'Make a budget itinerary'],
      confidenceNote: 'Hotel prices and availability change frequently; verify on live booking platforms.',
      source: 'local-fallback',
    };
  }

  if (isTransport) {
    return {
      answer: `For ${destination}, compare these transport options:\n\n1. Train: usually best for budget city-to-city travel in India. Check IRCTC or ConfirmTkt for live seats, train number, and platform updates.\n2. Bus: good for overnight routes and hill destinations. Check RedBus or state transport portals for operator ratings and pickup points.\n3. Flight: best when the road or train journey is long. Compare Google Flights, airline websites, and baggage rules.\n4. Cab: best for groups, late-night arrivals, elders, or flexible sightseeing. Confirm tolls, parking, driver allowance, and total km limit.\n\nChoose based on total door-to-door time, not just fare.`,
      quickTips: ['Verify live status on the provider app.', 'Check pickup/drop points carefully.', 'Keep buffer time for traffic and station transfers.'],
      nextQuestions: ['Find cheapest option', 'Make a day-by-day itinerary', 'Add hotel suggestions'],
      confidenceNote: 'Schedules and fares are live data; verify before booking.',
      source: 'local-fallback',
    };
  }

  return {
    answer: `I can help plan this trip. A good starting structure is:\n\n1. Dates and travellers: fix travel dates, number of people, and pace.\n2. Budget: split money across transport, stay, food, activities, and buffer.\n3. Route: keep short trips simple with 1 base city and nearby day visits.\n4. Stay: choose the area based on sightseeing and arrival/departure points.\n5. Daily plan: keep mornings for major attractions, afternoons lighter, and evenings for food or markets.\n\n${isBudget ? 'For a budget trip, book transport early, stay near public transit, and keep one flexible buffer meal/activity per day.' : 'Share your from-city, dates, budget, and destination, and I can make it specific.'}`,
    quickTips: ['Tell me your from-city and dates.', 'Share your total budget.', 'Mention whether you prefer relaxed or packed days.'],
    nextQuestions: ['Make a 3-day itinerary', 'Suggest transport options', 'Suggest hotels and areas'],
    confidenceNote: 'Exact fares, rooms, and opening hours should be checked live before booking.',
    source: 'local-fallback',
  };
}

export async function askTravelAgent({ question, history = [] }) {
  const cleanQuestion = String(question || '').trim();
  if (!cleanQuestion) {
    const err = new Error('Question is required');
    err.status = 400;
    throw err;
  }

  const prompt = `You are Bharat Yatra AI, a polished travel assistant embedded in an India-focused travel website.
Current date: ${new Date().toISOString().slice(0, 10)}.

User question:
${cleanQuestion}

Recent conversation:
${toHistoryText(history) || 'No previous messages.'}

Answer rules:
- Help directly with travel planning, transport, hotels, stays, attractions, weather, food, local transit, budgets, routes, safety, and itineraries.
- Be concise, practical, and warm.
- Prefer India travel context when the user is vague.
- Never invent booking confirmations, phone numbers, exact live availability, or guaranteed real-time prices.
- For time-sensitive facts such as fares, train status, hotel availability, opening hours, weather, and local rules, give a useful answer plus a clear verification step using official/provider apps or trusted booking platforms.
- If the user asks for non-travel content, briefly redirect them to travel help.
- Give the main answer in a helpful ChatGPT/Gemini-style format with short sections, concrete steps, and clear caveats.
- Keep the answer easy to scan in the chat window.`;

  const textPrompt = `${prompt}

Write the answer as plain text. Use short sections and include verification steps for time-sensitive details.`;
  let source = 'gemini';
  let text = await generateGeminiGroundedText(textPrompt);
  if (!text) text = await generateGeminiText(textPrompt);
  if (!text && isDeepSeekConfigured()) {
    source = 'deepseek';
    text = await generateDeepSeekText(textPrompt);
  }
  if (!text && isOpenRouterConfigured()) {
    source = 'openrouter';
    text = await generateOpenRouterText(textPrompt);
  }

  if (text) {
    return {
      answer: text,
      quickTips: ['Verify live fares, room availability, and opening hours before booking.'],
      nextQuestions: ['Make this cheaper', 'Suggest hotels', 'Create a day-by-day itinerary'],
      confidenceNote: source === 'gemini' ? 'Answered by Gemini. Live availability can change quickly.' : 'Live booking availability can change quickly.',
      source,
    };
  }

  source = 'gemini';
  let data = await generateGeminiJSON(prompt, responseSchema);
  if (!data?.answer && isDeepSeekConfigured()) {
    source = 'deepseek';
    data = await generateDeepSeekJSON(prompt, responseSchema);
  }
  if (!data?.answer && isOpenRouterConfigured()) {
    source = 'openrouter';
    data = await generateOpenRouterJSON(prompt, responseSchema);
  }

  if (data?.answer) {
    return {
      answer: data.answer,
      quickTips: Array.isArray(data.quickTips) ? data.quickTips.slice(0, 4) : [],
      nextQuestions: Array.isArray(data.nextQuestions) ? data.nextQuestions.slice(0, 3) : [],
      confidenceNote: data.confidenceNote || 'Verify live prices and availability before booking.',
      source,
    };
  }

  return buildLocalAnswer(cleanQuestion);
}
