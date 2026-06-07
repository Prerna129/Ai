/** 28 states + 8 UTs (post-2019); commonly cited as 29 states + 7 UTs in older lists */
export const states = [
  { code: 'AP', name: 'Andhra Pradesh', capital: 'Amaravati' },
  { code: 'AR', name: 'Arunachal Pradesh', capital: 'Itanagar' },
  { code: 'AS', name: 'Assam', capital: 'Dispur' },
  { code: 'BR', name: 'Bihar', capital: 'Patna' },
  { code: 'CT', name: 'Chhattisgarh', capital: 'Raipur' },
  { code: 'GA', name: 'Goa', capital: 'Panaji' },
  { code: 'GJ', name: 'Gujarat', capital: 'Gandhinagar' },
  { code: 'HR', name: 'Haryana', capital: 'Chandigarh' },
  { code: 'HP', name: 'Himachal Pradesh', capital: 'Shimla' },
  { code: 'JH', name: 'Jharkhand', capital: 'Ranchi' },
  { code: 'KA', name: 'Karnataka', capital: 'Bengaluru' },
  { code: 'KL', name: 'Kerala', capital: 'Thiruvananthapuram' },
  { code: 'MP', name: 'Madhya Pradesh', capital: 'Bhopal' },
  { code: 'MH', name: 'Maharashtra', capital: 'Mumbai' },
  { code: 'MN', name: 'Manipur', capital: 'Imphal' },
  { code: 'ML', name: 'Meghalaya', capital: 'Shillong' },
  { code: 'MZ', name: 'Mizoram', capital: 'Aizawl' },
  { code: 'NL', name: 'Nagaland', capital: 'Kohima' },
  { code: 'OR', name: 'Odisha', capital: 'Bhubaneswar' },
  { code: 'PB', name: 'Punjab', capital: 'Chandigarh' },
  { code: 'RJ', name: 'Rajasthan', capital: 'Jaipur' },
  { code: 'SK', name: 'Sikkim', capital: 'Gangtok' },
  { code: 'TN', name: 'Tamil Nadu', capital: 'Chennai' },
  { code: 'TG', name: 'Telangana', capital: 'Hyderabad' },
  { code: 'TR', name: 'Tripura', capital: 'Agartala' },
  { code: 'UP', name: 'Uttar Pradesh', capital: 'Lucknow' },
  { code: 'UK', name: 'Uttarakhand', capital: 'Dehradun' },
  { code: 'WB', name: 'West Bengal', capital: 'Kolkata' },
];

export const unionTerritories = [
  { code: 'AN', name: 'Andaman and Nicobar Islands', capital: 'Port Blair' },
  { code: 'CH', name: 'Chandigarh', capital: 'Chandigarh' },
  { code: 'DN', name: 'Dadra and Nagar Haveli and Daman and Diu', capital: 'Daman' },
  { code: 'DL', name: 'Delhi', capital: 'New Delhi' },
  { code: 'JK', name: 'Jammu and Kashmir', capital: 'Srinagar / Jammu' },
  { code: 'LA', name: 'Ladakh', capital: 'Leh' },
  { code: 'LD', name: 'Lakshadweep', capital: 'Kavaratti' },
  { code: 'PY', name: 'Puducherry', capital: 'Puducherry' },
];

export const popularDestinations = [
  { city: 'Jaipur', state: 'Rajasthan', tags: ['heritage', 'forts'] },
  { city: 'Goa', state: 'Goa', tags: ['beaches', 'nightlife'] },
  { city: 'Manali', state: 'Himachal Pradesh', tags: ['mountains', 'adventure'] },
  { city: 'Varanasi', state: 'Uttar Pradesh', tags: ['spiritual', 'ghats'] },
  { city: 'Kerala Backwaters', state: 'Kerala', tags: ['nature', 'houseboats'] },
  { city: 'Leh', state: 'Ladakh', tags: ['high-altitude', 'biking'] },
  { city: 'Rishikesh', state: 'Uttarakhand', tags: ['yoga', 'rafting'] },
  { city: 'Mysuru', state: 'Karnataka', tags: ['palace', 'culture'] },
];

export const allRegions = [
  ...states.map((r) => ({ ...r, type: 'state' })),
  ...unionTerritories.map((r) => ({ ...r, type: 'union_territory' })),
];
