export const mockTransport = (destination, budget) => [
  { mode: 'train', name: 'Rajdhani Express', from: 'New Delhi', to: destination, price: Math.min(budget * 0.15, 2500), duration: '8h', provider: 'IRCTC' },
  { mode: 'bus', name: 'Volvo AC Sleeper', from: 'ISBT Kashmere Gate', to: destination, price: Math.min(budget * 0.08, 1200), duration: '12h', provider: 'redBus' },
  { mode: 'flight', name: 'IndiGo', from: 'DEL', to: destination.slice(0, 3).toUpperCase(), price: Math.min(budget * 0.25, 4500), duration: '1h 45m', provider: 'IndiGo' },
];

export const mockStays = (destination, budget) => [
  { type: 'hostel', name: 'Zostel ' + destination, pricePerNight: Math.min(budget * 0.05, 599), rating: 4.5 },
  { type: 'hotel', name: 'Treebo Trend', pricePerNight: Math.min(budget * 0.12, 1800), rating: 4.2 },
  { type: 'homestay', name: 'Local Homestay', pricePerNight: Math.min(budget * 0.08, 1200), rating: 4.7 },
];

export const mockAttractions = (destination) => [
  { name: destination + ' Fort', category: 'heritage', rating: 4.6, entryFee: 50 },
  { name: 'Local Market', category: 'shopping', rating: 4.3, entryFee: 0 },
  { name: 'Sunset Point', category: 'nature', rating: 4.8, entryFee: 20 },
];

export const mockDining = (destination) => [
  { name: 'Chai & Samosa Corner', type: 'cafe', cuisine: 'Indian', rating: 4.4 },
  { name: 'Spice Route', type: 'restaurant', cuisine: 'North Indian', rating: 4.6 },
  { name: 'Bazaar Street', type: 'shopping', cuisine: null, rating: 4.5 },
];

export const mockGuides = (destination) => [
  { name: 'Ravi Kumar', phone: '+91-98765-43210', languages: ['Hindi', 'English'], rating: 4.8, pricePerDay: 1500 },
  { name: 'Priya Sharma', phone: '+91-91234-56789', languages: ['Hindi', 'English', 'Marathi'], rating: 4.9, pricePerDay: 2000 },
];

export const mockSchedules = (city) => ({
  city,
  metro: city === 'Delhi' || city === 'Mumbai' || city === 'Bengaluru'
    ? [{ line: 'Line 1', first: '05:30', last: '23:30', frequency: '5 min' }]
    : [],
  bus: [{ route: 'City Loop', first: '06:00', last: '22:00', frequency: '15 min' }],
});

export const mockWeather = (destination) => ({
  destination,
  bestMonths: ['Oct', 'Nov', 'Feb', 'Mar'],
  avoidMonths: ['Jun', 'Jul', 'Aug'],
  avgTempC: { min: 18, max: 32 },
  summary: `Pleasant weather in ${destination} during winter and early spring. Monsoon (Jun–Sep) brings heavy rain in many regions.`,
});
