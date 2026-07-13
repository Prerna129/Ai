import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTrip } from '../context/TripContext';
import { api } from '../api/client';
import './Plan.css';

const today = new Date();
const progressSteps = ['Who', 'When', 'Where', 'How'];
const defaultRegionImage = 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=700&q=78';
const regionFallbackImages = {
  'North India': 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=700&q=78',
  'South India': 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=700&q=78',
  'East India': 'https://images.unsplash.com/photo-1625826417035-8a363facffd1?w=700&q=78',
  'West India': 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=700&q=78',
};

const destinations = [
  {
    name: 'Goa',
    region: 'West India',
    badge: 'Beach',
    flag: 'GA',
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=700&q=78',
    places: ['Panaji', 'Calangute', 'Baga', 'Anjuna', 'Palolem', 'Dudhsagar', 'Fontainhas', 'Chapora Fort'],
  },
  {
    name: 'Rajasthan',
    region: 'North India',
    badge: 'Royal',
    flag: 'RJ',
    image: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=700&q=78',
    places: ['Jaipur', 'Udaipur', 'Jodhpur', 'Jaisalmer', 'Pushkar', 'Ranthambore', 'Mount Abu', 'Bikaner'],
  },
  {
    name: 'Kerala',
    region: 'South India',
    badge: 'Backwaters',
    flag: 'KL',
    image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=700&q=78',
    places: ['Kochi', 'Munnar', 'Alleppey', 'Varkala', 'Thekkady', 'Wayanad', 'Kovalam', 'Kumarakom'],
  },
  {
    name: 'Himachal Pradesh',
    region: 'North India',
    badge: 'Hills',
    flag: 'HP',
    image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=700&q=78',
    places: ['Shimla', 'Manali', 'Dharamshala', 'Kasol', 'Spiti', 'Dalhousie', 'Kufri', 'Bir'],
  },
  {
    name: 'Ladakh',
    region: 'North India',
    badge: 'Road trip',
    flag: 'LA',
    image: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?w=700&q=78',
    places: ['Leh', 'Nubra Valley', 'Pangong Tso', 'Tso Moriri', 'Kargil', 'Hemis', 'Magnetic Hill', 'Zanskar'],
  },
  {
    name: 'Uttarakhand',
    region: 'North India',
    badge: 'Mountains',
    flag: 'UK',
    image: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=700&q=78',
    places: ['Rishikesh', 'Mussoorie', 'Nainital', 'Auli', 'Jim Corbett', 'Haridwar', 'Chopta', 'Dehradun'],
  },
  {
    name: 'Varanasi',
    region: 'East India',
    badge: 'Spiritual',
    flag: 'UP',
    image: 'https://images.unsplash.com/photo-1561359313-0639aad49ca6?w=700&q=78',
    places: ['Dashashwamedh Ghat', 'Sarnath', 'Assi Ghat', 'Ramnagar', 'BHU', 'Godowlia', 'Kashi Vishwanath', 'Manikarnika'],
  },
  {
    name: 'Meghalaya',
    region: 'East India',
    badge: 'Nature',
    flag: 'ML',
    image: 'https://images.unsplash.com/photo-1625826417035-8a363facffd1?w=700&q=78',
    places: ['Shillong', 'Cherrapunji', 'Dawki', 'Mawlynnong', 'Nongriat', 'Laitlum', 'Umiam Lake', 'Krang Suri'],
  },
  {
    name: 'Tamil Nadu',
    region: 'South India',
    badge: 'Culture',
    flag: 'TN',
    image: 'https://images.unsplash.com/photo-1629731988392-9e027b90349e?w=700&q=78',
    places: ['Chennai', 'Mahabalipuram', 'Madurai', 'Ooty', 'Kodaikanal', 'Rameswaram', 'Thanjavur', 'Kanyakumari'],
  },
  {
    name: 'Maharashtra',
    region: 'West India',
    badge: 'City + forts',
    flag: 'MH',
    image: 'https://images.unsplash.com/photo-1529253355930-ddbe423a2ac7?w=700&q=78',
    places: ['Mumbai', 'Pune', 'Lonavala', 'Mahabaleshwar', 'Nashik', 'Aurangabad', 'Alibaug', 'Matheran'],
  },
];

const indianRegions = [
  ['Andhra Pradesh', 'South India', 'AP', 'Amaravati', 'Visakhapatnam', 'Vijayawada', 'Tirupati'],
  ['Arunachal Pradesh', 'East India', 'AR', 'Itanagar', 'Tawang', 'Ziro', 'Bomdila'],
  ['Assam', 'East India', 'AS', 'Guwahati', 'Kaziranga', 'Majuli', 'Sivasagar'],
  ['Bihar', 'East India', 'BR', 'Patna', 'Bodh Gaya', 'Nalanda', 'Rajgir'],
  ['Chhattisgarh', 'East India', 'CT', 'Raipur', 'Bastar', 'Chitrakote Falls', 'Sirpur'],
  ['Gujarat', 'West India', 'GJ', 'Ahmedabad', 'Kutch', 'Dwarka', 'Gir'],
  ['Haryana', 'North India', 'HR', 'Gurugram', 'Kurukshetra', 'Panchkula', 'Sultanpur'],
  ['Jharkhand', 'East India', 'JH', 'Ranchi', 'Netarhat', 'Jamshedpur', 'Deoghar'],
  ['Karnataka', 'South India', 'KA', 'Bengaluru', 'Mysuru', 'Hampi', 'Coorg'],
  ['Madhya Pradesh', 'North India', 'MP', 'Bhopal', 'Khajuraho', 'Orchha', 'Kanha'],
  ['Manipur', 'East India', 'MN', 'Imphal', 'Loktak Lake', 'Ukhrul', 'Moirang'],
  ['Mizoram', 'East India', 'MZ', 'Aizawl', 'Champhai', 'Lunglei', 'Reiek'],
  ['Nagaland', 'East India', 'NL', 'Kohima', 'Dimapur', 'Mokokchung', 'Dzukou Valley'],
  ['Odisha', 'East India', 'OR', 'Bhubaneswar', 'Puri', 'Konark', 'Chilika'],
  ['Punjab', 'North India', 'PB', 'Amritsar', 'Chandigarh', 'Patiala', 'Anandpur Sahib'],
  ['Sikkim', 'East India', 'SK', 'Gangtok', 'Pelling', 'Lachung', 'Ravangla'],
  ['Telangana', 'South India', 'TG', 'Hyderabad', 'Warangal', 'Nagarjuna Sagar', 'Nizamabad'],
  ['Tripura', 'East India', 'TR', 'Agartala', 'Unakoti', 'Udaipur', 'Neermahal'],
  ['Uttar Pradesh', 'North India', 'UP', 'Lucknow', 'Agra', 'Varanasi', 'Ayodhya'],
  ['West Bengal', 'East India', 'WB', 'Kolkata', 'Darjeeling', 'Sundarbans', 'Digha'],
  ['Andaman and Nicobar Islands', 'South India', 'AN', 'Port Blair', 'Havelock Island', 'Neil Island', 'Ross Island'],
  ['Chandigarh', 'North India', 'CH', 'Chandigarh', 'Rock Garden', 'Sukhna Lake', 'Rose Garden'],
  ['Dadra and Nagar Haveli and Daman and Diu', 'West India', 'DN', 'Daman', 'Diu', 'Silvassa', 'Devka Beach'],
  ['Delhi', 'North India', 'DL', 'New Delhi', 'Old Delhi', 'Qutub Minar', 'India Gate'],
  ['Jammu and Kashmir', 'North India', 'JK', 'Srinagar', 'Gulmarg', 'Pahalgam', 'Jammu'],
  ['Lakshadweep', 'South India', 'LD', 'Kavaratti', 'Agatti', 'Bangaram', 'Minicoy'],
  ['Puducherry', 'South India', 'PY', 'Puducherry', 'Auroville', 'Promenade Beach', 'Karaikal'],
];

const destinationOptions = [
  ...destinations,
  ...indianRegions
    .filter(([name]) => !destinations.some((destination) => destination.name === name))
    .map(([name, region, flag, ...places]) => ({
      name,
      region,
      flag,
      badge: 'India',
      image: regionFallbackImages[region] || defaultRegionImage,
      places,
    })),
];

const departureOptions = indianRegions.map(([name]) => name);

function toArrayValue(value, fallback = []) {
  if (Array.isArray(value)) return value.length ? value : fallback;
  if (value) return [value];
  return fallback;
}

function toggleMultiValue(currentValue, label) {
  if (label === 'All') return ['All'];
  const current = toArrayValue(currentValue).filter((item) => item !== 'All');
  const next = current.includes(label)
    ? current.filter((item) => item !== label)
    : [...current, label];
  return next.length ? next : ['All'];
}

function displayPreference(value) {
  const items = toArrayValue(value, ['All']);
  return items.includes('All') ? 'All' : items.join(', ');
}

function searchUrl(query) {
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}

function mapUrl(query) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function fallbackImage(query) {
  return `https://source.unsplash.com/900x600/?${encodeURIComponent(query)}`;
}

function useFallbackImage(event, query) {
  if (event.currentTarget.dataset.fallbackApplied) return;
  event.currentTarget.dataset.fallbackApplied = 'true';
  event.currentTarget.src = fallbackImage(query);
}

const travellerTypes = [
  {
    key: 'adults',
    label: 'Adults',
    age: '18-59 years old',
    image: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=160&q=80',
  },
  {
    key: 'children',
    label: 'Children',
    age: '3-17 years old',
    image: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=160&q=80',
  },
  {
    key: 'infants',
    label: 'Infants',
    age: '0-2 years old',
    image: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?w=160&q=80',
  },
  {
    key: 'elders',
    label: 'Elders',
    age: '60+ years old',
    image: 'https://images.unsplash.com/photo-1544723795-3fb6469f5b39?w=160&q=80',
  },
];

const occasions = [
  {
    label: 'Birthday',
    image: 'https://images.unsplash.com/photo-1464349153735-7db50ed83c84?w=120&q=80',
  },
  {
    label: 'Anniversary',
    image: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=120&q=80',
  },
  {
    label: 'Honeymoon',
    image: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=120&q=80',
  },
  {
    label: 'Workation',
    image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=120&q=80',
  },
  {
    label: 'Bachelorette/Bachelor Trip',
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=120&q=80',
  },
];
const stayTypes = [
  {
    label: 'All',
    image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=140&q=80',
  },
  {
    label: 'Hotels',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=140&q=80',
  },
  {
    label: 'Apartments',
    image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=140&q=80',
  },
  {
    label: 'Hostels',
    image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=140&q=80',
  },
  {
    label: 'Unique Stays',
    image: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=140&q=80',
  },
];
const paceTypes = [
  {
    key: 'Relaxed',
    title: 'Relaxed',
    detail: 'More downtime, 1-2 activities',
    image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=180&q=80',
  },
  {
    key: 'Balanced',
    title: 'Balanced',
    detail: 'Mix of exploring and rest',
    image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=180&q=80',
  },
  {
    key: 'Fully Packed',
    title: 'Fully Packed',
    detail: 'See as much as possible per day',
    image: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=180&q=80',
  },
];
const foodTypes = [
  {
    label: 'All',
    image: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=120&q=80',
  },
  {
    label: 'Non-veg',
    image: 'https://images.unsplash.com/photo-1527477396000-e27163b481c2?w=120&q=80',
  },
  {
    label: 'Veg',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=120&q=80',
  },
  {
    label: 'Egg',
    image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=120&q=80',
  },
  {
    label: 'Jain',
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=120&q=80',
  },
  {
    label: 'Vegan',
    image: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=120&q=80',
  },
];
const addOns = [
  ['stays', 'Handpicked stays'],
  ['transport', 'Transport options'],
  ['weather', 'Weather advice'],
  ['attractions', 'Attractions'],
  ['dining', 'Food and shopping'],
  ['localTransit', 'Local transit'],
  ['budget', 'Budget tracker'],
  ['guides', 'Local guides'],
];

function toDateInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatShortDate(value) {
  if (!value) return 'Select Date';
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${value}T12:00:00`));
}

function formatInr(value) {
  return `Rs ${Number(value || 0).toLocaleString('en-IN')}`;
}

function buildDetailedItinerary({ selectedDestination, destination, route, form, nights, startDate, endDate, totalTravellers }) {
  const tripPlaces = route.length ? route : selectedDestination.places.slice(0, 4);
  const usableNights = Math.max(nights || tripPlaces.length || 3, 1);
  const maxStay = Number(form.stayBudgetMax || 4500);
  const minStay = Number(form.stayBudgetMin || Math.max(1500, maxStay - 2500));
  const hotelBaseImages = [
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=900&q=82',
    'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=900&q=82',
    'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=900&q=82',
  ];
  const foodImages = [
    'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=900&q=82',
    'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=900&q=82',
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900&q=82',
  ];
  const activityImages = [
    selectedDestination.image || 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900&q=82',
    'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900&q=82',
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&q=82',
    'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=900&q=82',
  ];

  const hotels = [
    {
      name: `${destination} Heritage Comfort`,
      type: form.stay,
      price: Math.min(maxStay, Math.max(minStay, Math.round(maxStay * 0.72))),
      rating: 4.6,
      review: 'Clean rooms, helpful staff and easy access to the main sightseeing belt.',
      area: tripPlaces[0] || destination,
      image: hotelBaseImages[0],
    },
    {
      name: `The Local Stay ${destination}`,
      type: form.stay,
      price: Math.min(maxStay, Math.max(minStay, Math.round(maxStay * 0.58))),
      rating: 4.4,
      review: 'Great value for families and friends, with breakfast and reliable transport nearby.',
      area: tripPlaces[1] || destination,
      image: hotelBaseImages[1],
    },
    {
      name: `${destination} View Inn`,
      type: form.stay,
      price: Math.min(maxStay, Math.max(minStay, Math.round(maxStay * 0.88))),
      rating: 4.7,
      review: 'Best pick if you want a comfortable stay close to cafes and evening walks.',
      area: tripPlaces[2] || destination,
      image: hotelBaseImages[2],
    },
  ].filter((hotel) => hotel.price <= maxStay);

  const transport = [
    {
      mode: 'Train',
      name: `${form.from || 'Departure'} to ${destination} express connection`,
      timing: '06:20 departure - 14:45 arrival',
      price: 1450,
      duration: '8h 25m',
      tip: 'Best for budget travel and city-centre arrival.',
    },
    {
      mode: 'Flight',
      name: `${form.from || 'Departure'} to nearest airport`,
      timing: '09:10 departure - 11:25 arrival',
      price: 5200,
      duration: '2h 15m',
      tip: 'Fastest option; add airport transfer time.',
    },
    {
      mode: 'Cab / Local transfer',
      name: `Private transfer for ${tripPlaces[0] || destination}`,
      timing: 'Flexible pickup between 12:00 - 15:00',
      price: 2200,
      duration: '2h local movement',
      tip: 'Useful when travelling with elders, children or luggage.',
    },
  ];

  const dining = [
    {
      name: `${destination} Courtyard Cafe`,
      cuisine: `${form.food} friendly Indian cafe`,
      rating: 4.6,
      mustTry: 'Local thali, filter coffee and seasonal dessert',
      review: 'Travellers like the relaxed seating, clean service and easy-to-customise meals.',
      image: foodImages[0],
    },
    {
      name: `Old Town Bites`,
      cuisine: `Street food and ${form.food} options`,
      rating: 4.5,
      mustTry: 'Chaat platter, regional snacks and fresh lime soda',
      review: 'Popular for quick service and authentic local flavour without overspending.',
      image: foodImages[1],
    },
    {
      name: `Sunset Table ${destination}`,
      cuisine: 'Dinner restaurant',
      rating: 4.7,
      mustTry: 'Chef special curry, breads and mocktails',
      review: 'Good ambience for families and couples after a full sightseeing day.',
      image: foodImages[2],
    },
  ];

  const places = tripPlaces.map((place, index) => ({
    name: place,
    rating: (4.8 - index * 0.1).toFixed(1),
    time: index % 2 === 0 ? 'Morning to afternoon' : 'Late afternoon to evening',
    description: `Explore ${place} with a balanced mix of viewpoints, local markets, food stops and relaxed photo time.`,
    image: activityImages[index % activityImages.length],
  }));

  const dayPlan = Array.from({ length: Math.max(usableNights, 1) }, (_, index) => {
    const place = tripPlaces[index % tripPlaces.length] || destination;
    return {
      day: index + 1,
      title: index === 0 ? `Arrive in ${destination}` : `Explore ${place}`,
      morning: index === 0 ? `Travel from ${form.from || 'your city'} and check in.` : `Start with ${place}'s main sights.`,
      afternoon: `Lunch near ${place}, then visit nearby attractions at an easy ${form.pace.toLowerCase()} pace.`,
      evening: `Cafe or market walk, dinner, and return to your stay.`,
    };
  });

  return {
    destination,
    heroImage: selectedDestination.image,
    dates: `${formatShortDate(startDate)} to ${formatShortDate(endDate)}`,
    travelers: totalTravellers,
    hotels,
    transport,
    dining,
    places,
    dayPlan,
    budget: {
      stay: `${formatInr(minStay)} - ${formatInr(maxStay)} per night`,
      food: `${formatInr(700 * totalTravellers)} - ${formatInr(1400 * totalTravellers)} per day`,
      local: `${formatInr(1200)} - ${formatInr(2500)} per day`,
    },
  };
}

function buildPendingItinerary({ destination, route, form, startDate, endDate, totalTravellers }) {
  return {
    destination,
    dates: `${formatShortDate(startDate)} to ${formatShortDate(endDate)}`,
    travelers: totalTravellers,
    hotels: [],
    transport: [],
    dining: [],
    places: [],
    dayPlan: [],
    budget: {
      stay: form.stayBudgetMax ? `Up to ${formatInr(form.stayBudgetMax)} per night` : 'Generated after Gemini review',
      food: 'Generated after Gemini review',
      local: 'Generated after Gemini review',
    },
    routeLabel: route.length ? route.join(' -> ') : destination,
  };
}

function buildAiDetailedItinerary(plan, fallback) {
  const itinerary = plan?.itinerary || {};
  const stayOptions = [
    itinerary.stay,
    ...(itinerary.stayOptions || []),
    ...(itinerary.stays || []),
  ].filter(Boolean);
  const transportOptions = [
    itinerary.transport,
    ...(itinerary.transportOptions || []),
  ].filter(Boolean);
  const dayPlan = itinerary.dayPlan || itinerary.dailyPlan || itinerary.days || [];

  return {
    ...fallback,
    destination: plan.destination || fallback.destination,
    hotels: stayOptions.map((stay, index) => ({
      name: stay.name || `Recommended stay ${index + 1}`,
      type: stay.type || 'Hotel',
      price: stay.pricePerNight || stay.price_per_night || stay.price || 0,
      rating: stay.rating || 'Verify',
      review: stay.review || stay.description || (stay.amenities?.length ? stay.amenities.join(', ') : 'Verify latest reviews and availability before booking.'),
      area: stay.area || stay.location || fallback.destination,
      image: stay.photoUrl || stay.image || fallbackImage(`${stay.name || fallback.destination} hotel stay`),
      link: stay.bookingUrl || stay.websiteUrl || stay.mapUrl || searchUrl(`${stay.name || fallback.destination} hotel booking`),
    })),
    transport: transportOptions.map((item, index) => ({
      mode: item.mode || 'Transport',
      name: item.name || item.provider || `Transport option ${index + 1}`,
      timing: [item.departureTime, item.arrivalTime].filter(Boolean).join(' - ') || item.timing || 'Verify live timings',
      price: item.price || item.fare || 0,
      duration: item.duration || 'Verify live duration',
      tip: item.tip || item.provider || 'Check current availability on the official provider before booking.',
      image: item.photoUrl || fallbackImage(`${item.name || item.provider || item.mode} transport`),
      link: item.websiteUrl || item.mapUrl || searchUrl(`${item.name || item.provider || item.mode} booking`),
    })),
    dining: (itinerary.dining || []).map((food) => ({
      name: food.name,
      cuisine: food.cuisine || food.type || 'Food stop',
      rating: food.rating || 'Verify',
      mustTry: food.mustTry || food.must_try || food.priceRange || 'Ask locally for the current best dish.',
      review: food.review || food.reviews?.[0] || food.location || 'Verify current hours before visiting.',
      image: food.photoUrl || food.image || fallbackImage(`${food.name || fallback.destination} cafe restaurant`),
      link: food.websiteUrl || food.mapUrl || searchUrl(`${food.name || fallback.destination} cafe restaurant`),
    })),
    places: (itinerary.attractions || []).map((place) => ({
      name: place.name,
      rating: place.rating || 'Verify',
      time: place.bestTime || place.duration || 'Verify opening hours',
      description: place.description || place.famousFor || place.category || 'Recommended by AI based on your trip preferences.',
      image: place.photoUrl || place.image || fallbackImage(`${place.name || fallback.destination} tourist attraction`),
      link: place.websiteUrl || place.mapUrl || searchUrl(`${place.name || fallback.destination} attraction`),
    })),
    dayPlan: dayPlan.map((day, index) => ({
      day: day.day || index + 1,
      title: day.title || `Day ${day.day || index + 1}`,
      morning: day.morning || day.plan || day.summary || 'Follow the AI recommended route for the day.',
      afternoon: day.afternoon || day.activities || 'Keep time for lunch and local transfers.',
      evening: day.evening || day.notes || 'Verify closing times and return transport.',
    })),
    budget: {
      stay: itinerary.budget_split?.stay ? formatInr(itinerary.budget_split.stay) : fallback.budget.stay,
      food: itinerary.budget_split?.food ? formatInr(itinerary.budget_split.food) : fallback.budget.food,
      local: itinerary.budget_split?.transport ? formatInr(itinerary.budget_split.transport) : fallback.budget.local,
    },
  };
}

function getMonthDays(monthDate) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const first = new Date(year, month, 1);
  const totalDays = new Date(year, month + 1, 0).getDate();
  const blanks = Array.from({ length: first.getDay() }, (_, index) => ({ key: `blank-${index}`, blank: true }));
  const days = Array.from({ length: totalDays }, (_, index) => {
    const date = new Date(year, month, index + 1);
    return { key: toDateInput(date), label: index + 1 };
  });
  return [...blanks, ...days];
}

function getProgressIndex(page) {
  if (page <= 2) return page;
  if (page === 3) return 2;
  return 3;
}

export default function Plan() {
  const navigate = useNavigate();
  const { trip, setTrip } = useTrip();
  const [page, setPage] = useState(0);
  const [travellers, setTravellers] = useState({ adults: 1, children: 0, infants: 0, elders: 0 });
  const [occasion, setOccasion] = useState('');
  const [startDate, setStartDate] = useState(trip?.startDate || '');
  const [endDate, setEndDate] = useState(trip?.endDate || '');
  const [visibleMonth, setVisibleMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [destination, setDestination] = useState(trip?.destination || 'Rajasthan');
  const [destinationSearch, setDestinationSearch] = useState('');
  const [placeSearch, setPlaceSearch] = useState('');
  const [route, setRoute] = useState([]);
  const [routeNights, setRouteNights] = useState({});
  const [aiRoute, setAiRoute] = useState(true);
  const [form, setForm] = useState({
    name: trip?.name || '',
    from: trip?.from || '',
    totalBudget: trip?.totalBudget || '',
    stayBudgetMin: trip?.stayBudgetMin || 1500,
    stayBudgetMax: trip?.stayBudgetMax || 15000,
    stay: toArrayValue(trip?.stay, ['All']),
    pace: trip?.pace || 'Balanced',
    food: toArrayValue(trip?.food, ['All']),
  });
  const [features, setFeatures] = useState({
    stays: true,
    transport: true,
    weather: true,
    attractions: true,
    dining: true,
    localTransit: true,
    budget: true,
    guides: false,
  });
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState(null);

  const totalTravellers = Object.values(travellers).reduce((sum, value) => sum + value, 0);
  const activeProgress = getProgressIndex(page);
  const selectedDestination = destinationOptions.find((item) => item.name === destination) || destinations[0];
  const nextMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 1);
  const nights = useMemo(() => {
    if (!startDate || !endDate) return 0;
    const diff = new Date(`${endDate}T12:00:00`) - new Date(`${startDate}T12:00:00`);
    return Math.max(0, Math.round(diff / 86400000));
  }, [startDate, endDate]);
  const assignedNights = route.reduce((sum, place) => sum + (routeNights[place] || 0), 0);
  const filteredDestinations = destinationOptions.filter((item) => item.name.toLowerCase().includes(destinationSearch.toLowerCase()));
  const groupedDestinations = ['North India', 'South India', 'East India', 'West India'].map((region) => ({
    region,
    items: destinationOptions.filter((item) => item.region === region),
  }));
  const filteredPlaces = selectedDestination.places.filter((place) => place.toLowerCase().includes(placeSearch.toLowerCase()));
  const previewItinerary = useMemo(() => buildDetailedItinerary({
    selectedDestination,
    destination,
    route,
    form,
    nights,
    startDate,
    endDate,
    totalTravellers,
  }), [selectedDestination, destination, route, form, nights, startDate, endDate, totalTravellers]);
  const detailedItinerary = useMemo(() => (
    plan ? buildAiDetailedItinerary(plan, previewItinerary) : previewItinerary
  ), [plan, previewItinerary]);
  const canContinue = [
    totalTravellers > 0,
    Boolean(startDate && endDate),
    Boolean(destination),
    Boolean(form.from && route.length > 0),
    Boolean(form.stay && form.stayBudgetMax),
    Boolean(form.from && form.stayBudgetMax),
  ][page];

  const updateTraveller = (key, delta) => {
    setTravellers((current) => ({ ...current, [key]: Math.max(0, current[key] + delta) }));
  };

  const selectDate = (value) => {
    if (!startDate || endDate || value < startDate) {
      setStartDate(value);
      setEndDate('');
      return;
    }
    setEndDate(value);
  };

  const toggleRoutePlace = (place) => {
    setRoute((current) => {
      if (current.includes(place)) {
        setRouteNights((nightsByPlace) => {
          const next = { ...nightsByPlace };
          delete next[place];
          return next;
        });
        return current.filter((item) => item !== place);
      }
      setRouteNights((nightsByPlace) => ({ ...nightsByPlace, [place]: 1 }));
      return [...current, place];
    });
  };

  const updateRouteNights = (place, delta) => {
    setRouteNights((current) => ({ ...current, [place]: Math.max(0, (current[place] || 0) + delta) }));
  };

  const toggleFeature = (key) => {
    setFeatures((current) => ({ ...current, [key]: !current[key] }));
  };

  const goBack = () => {
    if (page === 0) navigate('/');
    else setPage(page - 1);
  };

  const goNext = () => {
    if (page < 5) setPage(page + 1);
  };

  const submitPlan = async () => {
    setNotice(null);
    setLoading(true);
    const estimatedBudget = Number(form.totalBudget || form.stayBudgetMax * Math.max(nights || 1, 1));
    const tripData = {
      name: form.name || 'Traveller',
      destination,
      totalBudget: estimatedBudget,
      from: form.from,
      startDate,
      endDate,
      travellers,
      totalTravellers,
      occasion,
      route,
      routeNights,
      pace: form.pace,
      stay: form.stay,
      stayPreferences: toArrayValue(form.stay, ['All']),
      stayBudgetMin: Number(form.stayBudgetMin),
      stayBudgetMax: Number(form.stayBudgetMax),
      food: form.food,
      foodPreferences: toArrayValue(form.food, ['All']),
      features,
      aiRoute,
    };

    try {
      let userId = trip?.userId || null;
      try {
        const user = await api.createUser({
          name: tripData.name,
          destination: tripData.destination,
          totalBudget: tripData.totalBudget,
        });
        userId = user._id;
      } catch {
        /* Continue when the API uses the local memory fallback. */
      }

      const fullTrip = { ...tripData, userId };
      setTrip(fullTrip);
      const result = await api.createPlan({
        ...tripData,
        userId,
        destination: route.length ? `${destination}: ${route.join(', ')}` : destination,
        route,
        stayPreferences: toArrayValue(form.stay, ['All']),
        foodPreferences: toArrayValue(form.food, ['All']),
      });
      setPlan(result);
      localStorage.setItem('bharatYatraPlan', JSON.stringify(result));
      setNotice({ type: 'success', text: 'Your full India itinerary is ready.' });
    } catch (err) {
      setTrip(tripData);
      setNotice({ type: 'error', text: err.message || 'Gemini could not generate the itinerary right now. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const renderCalendar = (monthDate) => (
    <div className="calendar-month">
      <h3>{new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(monthDate)}</h3>
      <div className="weekdays">
        {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((day) => <span key={day}>{day}</span>)}
      </div>
      <div className="date-grid">
        {getMonthDays(monthDate).map((day) => {
          if (day.blank) return <span key={day.key} />;
          const value = day.key;
          const isPast = value < toDateInput(today);
          const isSelected = value === startDate || value === endDate;
          const isRange = startDate && endDate && value > startDate && value < endDate;
          return (
            <button
              key={value}
              className={isSelected ? 'date-cell selected' : isRange ? 'date-cell range' : 'date-cell'}
              type="button"
              disabled={isPast}
              onClick={() => selectDate(value)}
            >
              {day.label}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="planner">
      <section className="planner-header">
        <button className="planner-brand" type="button" onClick={() => navigate('/')}>
          <span aria-hidden="true">◇</span>
          <strong>Bharat Yatra</strong>
        </button>
        <div className="planner-progress">
          <p>Planning your trip</p>
          <div className="progress-line">
            {progressSteps.map((item, index) => (
              <button
                key={item}
                className={index < activeProgress ? 'step done' : index === activeProgress ? 'step current' : 'step'}
                type="button"
                onClick={() => index <= activeProgress && setPage(index)}
              >
                <span>{index < activeProgress ? '✓' : ''}</span>
                {item}
              </button>
            ))}
          </div>
        </div>
        <button className="planner-login" type="button">Login</button>
      </section>

      {page === 3 && (
        <section className="route-strip">
          <label>
            <select value={form.from} onChange={(event) => setForm({ ...form, from: event.target.value })}>
              <option value="">Select departure state / UT *</option>
              {departureOptions.map((state) => (
                <option key={state} value={state}>{state}</option>
              ))}
            </select>
          </label>
          <span>-</span>
          <strong>Flight / Train</strong>
          <span>-</span>
          <b>{selectedDestination.flag}</b>
          <strong>{destination}</strong>
        </section>
      )}

      <section className={page === 3 ? 'planner-panel route-page' : 'planner-panel'}>
        {page === 0 && (
          <div className="step-view who-page">
            <h1>Tell us who's going on this trip</h1>
            <div className="traveller-grid">
              {travellerTypes.map((type) => (
                <article className="traveller-card" key={type.key}>
                  <img className="avatar" src={type.image} alt="" />
                  <div>
                    <h2>{type.label}</h2>
                    <p>{type.age}</p>
                  </div>
                  <div className="counter">
                    <button type="button" onClick={() => updateTraveller(type.key, -1)} disabled={travellers[type.key] === 0}>-</button>
                    <strong>{travellers[type.key]}</strong>
                    <button type="button" onClick={() => updateTraveller(type.key, 1)}>+</button>
                  </div>
                </article>
              ))}
            </div>
            <div className="occasion-wrap">
              <h2>Any special occasion? <span>(optional)</span></h2>
              <div className="chip-row">
                {occasions.map((item) => (
                  <button
                    className={occasion === item.label ? 'choice-chip selected' : 'choice-chip'}
                    type="button"
                    key={item.label}
                    onClick={() => setOccasion(occasion === item.label ? '' : item.label)}
                  >
                    <img className="occasion-icon" src={item.image} alt="" />
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {page === 1 && (
          <div className="step-view">
            <h1>Awesome! Select your dates</h1>
            <div className="date-summary">
              <button className="date-box active" type="button">
                <span>START DATE</span>
                {formatShortDate(startDate)}
              </button>
              <button className="date-box" type="button">
                <span>END DATE</span>
                {formatShortDate(endDate)}
              </button>
            </div>
            <div className="calendar-card">
              <button
                className="calendar-nav"
                type="button"
                onClick={() => setVisibleMonth(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() - 1, 1))}
              >
                ‹
              </button>
              {renderCalendar(visibleMonth)}
              {renderCalendar(nextMonth)}
              <button
                className="calendar-nav right"
                type="button"
                onClick={() => setVisibleMonth(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 1))}
              >
                ›
              </button>
            </div>
            {nights > 0 && <p className="microcopy">{nights} nights selected for {totalTravellers} traveller{totalTravellers === 1 ? '' : 's'}.</p>}
          </div>
        )}

        {page === 2 && (
          <div className="step-view">
            <h1>Where are you headed?</h1>
            <p className="step-subtitle">Select the Indian place you plan to visit</p>
            <label className="search-box">
              <span>Search</span>
              <input
                list="india-region-options"
                value={destinationSearch}
                onChange={(event) => {
                  const value = event.target.value;
                  setDestinationSearch(value);
                  const match = destinationOptions.find((item) => item.name.toLowerCase() === value.toLowerCase());
                  if (match) {
                    setDestination(match.name);
                    setRoute([]);
                    setRouteNights({});
                  }
                }}
                placeholder="Choose any Indian state or union territory"
              />
              <datalist id="india-region-options">
                {destinationOptions.map((item) => (
                  <option key={item.name} value={item.name} />
                ))}
              </datalist>
            </label>
            <div className="divider-title"><span>POPULAR DESTINATIONS</span></div>
            <div className="destination-grid">
              {filteredDestinations.slice(0, 8).map((item) => (
                <button
                  className={destination === item.name ? 'destination-card selected' : 'destination-card'}
                  key={item.name}
                  type="button"
                  onClick={() => {
                    setDestination(item.name);
                    setRoute([]);
                    setRouteNights({});
                  }}
                  style={{ backgroundImage: `linear-gradient(180deg, rgba(12, 10, 16, 0.1), rgba(12, 10, 16, 0.75)), url(${item.image})` }}
                >
                  <span>{item.flag}</span>
                  <strong>{item.name}</strong>
                  <em>{destination === item.name ? '✓' : '+'}</em>
                </button>
              ))}
            </div>
            <div className="india-categories">
              {groupedDestinations.map((group) => (
                <section className="region-section" key={group.region}>
                  <div className="divider-title"><span>BEST {group.region.toUpperCase()} PLACES</span></div>
                  <div className="region-list">
                    {group.items.map((item) => (
                      <button
                        className={destination === item.name ? 'region-option selected' : 'region-option'}
                        type="button"
                        key={item.name}
                        onClick={() => {
                          setDestination(item.name);
                          setRoute([]);
                          setRouteNights({});
                        }}
                      >
                        <img className="region-thumb" src={item.image} alt="" />
                        <span>{item.flag}</span>
                        <strong>{item.name}</strong>
                        {destination === item.name && <b>✓</b>}
                      </button>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        )}

        {page === 3 && (
          <div className="step-view route-layout">
            <div className="route-left">
              <h1>Select places in {selectedDestination.name}</h1>
              <label className="place-search">
                <span>⌖</span>
                <input value={placeSearch} onChange={(event) => setPlaceSearch(event.target.value)} placeholder="Search for places" />
              </label>
              <div className="divider-title"><span>PLACES IN {selectedDestination.name.toUpperCase()}</span></div>
              <div className="city-list">
                {filteredPlaces.map((place) => (
                  <button
                    className={route.includes(place) ? 'city-chip selected' : 'city-chip'}
                    key={place}
                    type="button"
                    onClick={() => toggleRoutePlace(place)}
                  >
                    <span>⌖</span>
                    {place}
                  </button>
                ))}
              </div>
            </div>
            <div className="route-right">
              <div className="divider-title"><span>FINALISE YOUR ROUTE</span></div>
              <div className="route-fixer">
                <div className="route-endpoint">
                  <i />
                  <div>
                    <span>Start city</span>
                    <strong>{form.from || 'Departure'}</strong>
                  </div>
                  <button type="button">Edit</button>
                </div>
                {route.map((place) => (
                  <div className="route-row" key={place}>
                    <span className="drag">=</span>
                    <i />
                    <strong>{place}</strong>
                    <button type="button" onClick={() => updateRouteNights(place, -1)}>-</button>
                    <span>{routeNights[place] || 0}</span>
                    <button type="button" onClick={() => updateRouteNights(place, 1)}>+</button>
                    <button className="remove-route" type="button" onClick={() => toggleRoutePlace(place)}>x</button>
                  </div>
                ))}
                <div className="route-endpoint">
                  <i />
                  <div>
                    <span>End city</span>
                    <strong>{form.from || 'Departure'}</strong>
                  </div>
                  <button type="button">Edit</button>
                </div>
              </div>
              <p className="night-count">{assignedNights}/{nights || 0} nights assigned</p>
              <label className="ai-route-card">
                <span>AI Route Optimisation</span>
                <small>Let AI find the best route order</small>
                <input type="checkbox" checked={aiRoute} onChange={(event) => setAiRoute(event.target.checked)} />
              </label>
            </div>
          </div>
        )}

        {page === 4 && (
          <div className="step-view preference-page">
            <h1>Personalise your trip</h1>
            <section className="preference-section">
              <h2>What kind of stays do you prefer?</h2>
              <div className="chip-row">
                {stayTypes.map((item) => (
                  <button
                    className={toArrayValue(form.stay, ['All']).includes(item.label) ? 'choice-chip preference-chip selected' : 'choice-chip preference-chip'}
                    type="button"
                    key={item.label}
                    onClick={() => setForm({ ...form, stay: toggleMultiValue(form.stay, item.label) })}
                  >
                    <img className="preference-icon" src={item.image} alt="" />
                    {item.label}
                  </button>
                ))}
              </div>
              {form.stay && (
                <div className="stay-budget-card">
                  <div className="budget-head">
                    <h3>What's your budget per night?</h3>
                    <strong>
                      Rs {Number(form.stayBudgetMin).toLocaleString('en-IN')} - Rs {Number(form.stayBudgetMax).toLocaleString('en-IN')}
                    </strong>
                  </div>
                  <div className="budget-slider-wrap">
                    <span className="rupee-badge">Rs</span>
                    <input
                      type="range"
                      min="1500"
                      max="25000"
                      step="100"
                      value={form.stayBudgetMin}
                      onChange={(event) => {
                        const value = Math.min(Number(event.target.value), Number(form.stayBudgetMax) - 500);
                        setForm({ ...form, stayBudgetMin: value });
                      }}
                    />
                    <input
                      type="range"
                      min="1500"
                      max="25000"
                      step="100"
                      value={form.stayBudgetMax}
                      onChange={(event) => {
                        const value = Math.max(Number(event.target.value), Number(form.stayBudgetMin) + 500);
                        setForm({ ...form, stayBudgetMax: value });
                      }}
                    />
                  </div>
                  <div className="budget-labels">
                    <span>Economy</span>
                    <span>Mid-range</span>
                    <span>Luxury</span>
                  </div>
                </div>
              )}
            </section>
            <section className="preference-section">
              <h2>Set your pace</h2>
              <div className="pace-grid">
                {paceTypes.map((item) => (
                  <button className={form.pace === item.key ? 'pace-card selected' : 'pace-card'} type="button" key={item.key} onClick={() => setForm({ ...form, pace: item.key })}>
                    <img className="pace-icon" src={item.image} alt="" />
                    <strong>{item.title}</strong>
                    <span>{item.detail}</span>
                  </button>
                ))}
              </div>
            </section>
            <section className="preference-section">
              <h2>Dietary preferences</h2>
              <div className="chip-row">
                {foodTypes.map((item) => (
                  <button
                    className={toArrayValue(form.food, ['All']).includes(item.label) ? 'choice-chip preference-chip selected' : 'choice-chip preference-chip'}
                    type="button"
                    key={item.label}
                    onClick={() => setForm({ ...form, food: toggleMultiValue(form.food, item.label) })}
                  >
                    <img className="preference-icon" src={item.image} alt="" />
                    {item.label}
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {page === 5 && (
          <div className="step-view final-page">
            <div className="final-motion-bg" aria-hidden="true">
              <span className="motion-route motion-route-one" />
              <span className="motion-route motion-route-two" />
              <span className="motion-pin motion-pin-one" />
              <span className="motion-pin motion-pin-two" />
              <span className="motion-pin motion-pin-three" />
            </div>
            <section className="itinerary-arrival">
              <div className="arrival-copy">
                <span>Your personalised trip is ready</span>
                <h1>{destination} itinerary</h1>
                <p>{detailedItinerary.dates} · {totalTravellers} traveller{totalTravellers === 1 ? '' : 's'} · {form.pace} pace</p>
                <div className="arrival-actions">
                  <button className="arrival-primary" type="button" onClick={submitPlan} disabled={!canContinue || loading}>
                    {loading ? 'Generating...' : plan ? 'Refresh plan' : 'Generate plan'}
                  </button>
                  <a className="arrival-secondary" href="#day-plan">View day plan</a>
                </div>
              </div>
              <aside className="trip-pass">
                <span>Trip board</span>
                <strong>{selectedDestination.flag}</strong>
                <p>{route.length ? route.join(' / ') : destination}</p>
                <small>{nights || detailedItinerary.dayPlan.length || 1} nights planned</small>
              </aside>
            </section>
            <div className="final-grid">
              <article className="summary-card">
                <span>Route</span>
                <strong>{route.length ? route.join(' -> ') : destination}</strong>
              </article>
              <article className="summary-card">
                <span>Stay budget</span>
                <strong>{detailedItinerary.budget.stay}</strong>
              </article>
              <article className="summary-card">
                <span>Food preference</span>
                <strong>{displayPreference(form.food)}</strong>
              </article>
            </div>

            <section className="route-story" aria-label="Personalised route story">
              <div>
                <span>Designed around you</span>
                <h2>Your trip flow</h2>
                <p>Arrival, stays, food stops and sightseeing are arranged into a simple travel rhythm.</p>
              </div>
              <div className="route-story-line">
                {(route.length ? route : [form.from || 'Start', destination]).slice(0, 5).map((place, index) => (
                  <article key={`${place}-${index}`}>
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    <strong>{place}</strong>
                  </article>
                ))}
              </div>
            </section>

            <section className="detail-section">
              <div className="section-row-title">
                <h2>Hotels under your budget</h2>
                <span>{detailedItinerary.hotels.length} good-fit stays</span>
              </div>
              <div className="detail-card-grid">
                {detailedItinerary.hotels.map((hotel) => (
                  <article className="media-card" key={hotel.name}>
                    <img src={hotel.image} alt="" onError={(event) => useFallbackImage(event, `${hotel.name} hotel stay`)} />
                    <div>
                      <span>{hotel.type} · {hotel.area}</span>
                      <h3>{hotel.name}</h3>
                      <p>{hotel.review}</p>
                      <strong>{formatInr(hotel.price)}/night · ★ {hotel.rating}</strong>
                      <a className="card-link" href={hotel.link} target="_blank" rel="noreferrer">View stay</a>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="detail-section">
              <div className="section-row-title">
                <h2>Transportation timings and modes</h2>
                <span>{form.from || 'Departure'} to {destination}</span>
              </div>
              <div className="transport-timeline">
                {detailedItinerary.transport.map((item) => (
                  <article key={item.name}>
                    <img src={item.image} alt="" onError={(event) => useFallbackImage(event, `${item.name} transport`)} />
                    <b>{item.mode}</b>
                    <h3>{item.name}</h3>
                    <p>{item.timing} · {item.duration}</p>
                    <strong>{formatInr(item.price)}</strong>
                    <small>{item.tip}</small>
                    <a className="card-link" href={item.link} target="_blank" rel="noreferrer">Check transport</a>
                  </article>
                ))}
              </div>
            </section>

            <section className="detail-section">
              <div className="section-row-title">
                <h2>Food and cafe picks</h2>
                <span>{displayPreference(form.food)} preference</span>
              </div>
              <div className="detail-card-grid">
                {detailedItinerary.dining.map((food) => (
                  <article className="media-card food-card" key={food.name}>
                    <img src={food.image} alt="" onError={(event) => useFallbackImage(event, `${food.name} cafe food`)} />
                    <div>
                      <span>{food.cuisine} · ★ {food.rating}</span>
                      <h3>{food.name}</h3>
                      <p>{food.review}</p>
                      <strong>Must try: {food.mustTry}</strong>
                      <a className="card-link" href={food.link} target="_blank" rel="noreferrer">Open cafe</a>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="detail-section">
              <div className="section-row-title">
                <h2>Places to visit</h2>
                <span>{detailedItinerary.places.length} selected stops</span>
              </div>
              <div className="places-grid">
                {detailedItinerary.places.map((place) => (
                  <article key={place.name}>
                    <img src={place.image} alt="" onError={(event) => useFallbackImage(event, `${place.name} attraction`)} />
                    <div>
                      <h3>{place.name}</h3>
                      <span>{place.time} · ★ {place.rating}</span>
                      <p>{place.description}</p>
                      <a className="card-link" href={place.link} target="_blank" rel="noreferrer">View place</a>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="detail-section" id="day-plan">
              <div className="section-row-title">
                <h2>Day-by-day itinerary</h2>
                <span>{detailedItinerary.dayPlan.length} days</span>
              </div>
              <div className="day-plan-list">
                {detailedItinerary.dayPlan.map((day) => (
                  <article key={day.day}>
                    <span>Day {day.day}</span>
                    <h3>{day.title}</h3>
                    <p><b>Morning:</b> {day.morning}</p>
                    <p><b>Afternoon:</b> {day.afternoon}</p>
                    <p><b>Evening:</b> {day.evening}</p>
                  </article>
                ))}
              </div>
            </section>

            <div className="feature-toggles final-toggles">
              {addOns.map(([key, label]) => (
                <button className={features[key] ? 'toggle-card selected' : 'toggle-card'} type="button" key={key} onClick={() => toggleFeature(key)}>
                  <span>{features[key] ? 'On' : 'Off'}</span>
                  {label}
                </button>
              ))}
            </div>
            {notice && <div className={notice.type === 'success' ? 'success planner-notice' : 'alert planner-notice'}>{notice.text}</div>}
          </div>
        )}
      </section>

      <footer className={page === 0 ? 'planner-footer single-action' : page === 5 ? 'planner-footer final-action-bar' : 'planner-footer'}>
        <button className="back-button" type="button" onClick={goBack}>
          {page === 0 ? 'Back to home' : '< Back'}
        </button>
        {page < 5 ? (
          <button className="next-button" type="button" onClick={goNext} disabled={!canContinue}>
            {page === 4 ? 'Plan my trip' : 'Next'}
          </button>
        ) : (
          <button className="next-button" type="button" onClick={submitPlan} disabled={!canContinue || loading}>
            {loading ? 'Generating...' : plan ? 'Regenerate itinerary' : 'Generate itinerary'}
          </button>
        )}
      </footer>
    </div>
  );
}
