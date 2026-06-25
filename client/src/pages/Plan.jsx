import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTrip } from '../context/TripContext';
import { api } from '../api/client';
import ItineraryView from '../components/ItineraryView';
import './Plan.css';

const today = new Date();
const progressSteps = ['Who', 'When', 'Where', 'How'];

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
    image: 'https://images.unsplash.com/photo-1581579438747-104c53d7fbc4?w=160&q=80',
  },
];

const occasions = ['Birthday', 'Anniversary', 'Honeymoon', 'Bachelorette/Bachelor Trip'];
const stayTypes = ['Hotels', 'Apartments', 'Hostels', 'Unique Stays'];
const paceTypes = [
  { key: 'Relaxed', title: 'Relaxed', detail: 'More downtime, 1-2 activities' },
  { key: 'Balanced', title: 'Balanced', detail: 'Mix of exploring and rest' },
  { key: 'Fully Packed', title: 'Fully Packed', detail: 'See as much as possible per day' },
];
const foodTypes = ['Non-veg', 'Veg', 'Egg', 'Jain', 'Vegan'];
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
    stay: trip?.stay || 'Hotels',
    pace: trip?.pace || 'Balanced',
    food: trip?.food || 'Veg',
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
  const selectedDestination = destinations.find((item) => item.name === destination) || destinations[0];
  const nextMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 1);
  const nights = useMemo(() => {
    if (!startDate || !endDate) return 0;
    const diff = new Date(`${endDate}T12:00:00`) - new Date(`${startDate}T12:00:00`);
    return Math.max(0, Math.round(diff / 86400000));
  }, [startDate, endDate]);
  const assignedNights = route.reduce((sum, place) => sum + (routeNights[place] || 0), 0);
  const filteredDestinations = destinations.filter((item) => item.name.toLowerCase().includes(destinationSearch.toLowerCase()));
  const groupedDestinations = ['North India', 'South India', 'East India', 'West India'].map((region) => ({
    region,
    items: destinations.filter((item) => item.region === region),
  }));
  const filteredPlaces = selectedDestination.places.filter((place) => place.toLowerCase().includes(placeSearch.toLowerCase()));
  const canContinue = [
    totalTravellers > 0,
    Boolean(startDate && endDate),
    Boolean(destination),
    Boolean(form.from && route.length > 0),
    Boolean(form.totalBudget),
    Boolean(form.from && form.totalBudget),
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
    const tripData = {
      name: form.name || 'Traveller',
      destination,
      totalBudget: Number(form.totalBudget),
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
      food: form.food,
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
      });
      setPlan(result);
      localStorage.setItem('bharatYatraPlan', JSON.stringify(result));
      setNotice({ type: 'success', text: 'Your full India itinerary is ready.' });
    } catch (err) {
      setTrip(tripData);
      setNotice({ type: 'error', text: err.message || 'Could not reach server. Start the API on port 5000.' });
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
          <strong>Rimigo</strong>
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
              <option value="">Select departure city *</option>
              <option>Delhi</option>
              <option>Mumbai</option>
              <option>Bengaluru</option>
              <option>Hyderabad</option>
              <option>Kolkata</option>
              <option>Chennai</option>
              <option>Ahmedabad</option>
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
                    className={occasion === item ? 'choice-chip selected' : 'choice-chip'}
                    type="button"
                    key={item}
                    onClick={() => setOccasion(occasion === item ? '' : item)}
                  >
                    {item}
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
              <input value={destinationSearch} onChange={(event) => setDestinationSearch(event.target.value)} placeholder="Search place in India" />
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
                        <span>{item.flag}</span>
                        {item.name}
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
                  <button className={form.stay === item ? 'choice-chip selected' : 'choice-chip'} type="button" key={item} onClick={() => setForm({ ...form, stay: item })}>
                    {item}
                  </button>
                ))}
              </div>
            </section>
            <section className="preference-section">
              <h2>Set your pace</h2>
              <div className="pace-grid">
                {paceTypes.map((item) => (
                  <button className={form.pace === item.key ? 'pace-card selected' : 'pace-card'} type="button" key={item.key} onClick={() => setForm({ ...form, pace: item.key })}>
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
                  <button className={form.food === item ? 'choice-chip selected' : 'choice-chip'} type="button" key={item} onClick={() => setForm({ ...form, food: item })}>
                    {item}
                  </button>
                ))}
              </div>
            </section>
            <section className="preference-section basics-grid">
              <label className="field-card">
                <span>Your name</span>
                <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Optional" />
              </label>
              <label className="field-card">
                <span>Total budget *</span>
                <input
                  type="number"
                  min="1000"
                  step="500"
                  value={form.totalBudget}
                  onChange={(event) => setForm({ ...form, totalBudget: event.target.value })}
                  placeholder="Rs"
                />
              </label>
            </section>
          </div>
        )}

        {page === 5 && (
          <div className="step-view final-page">
            <h1>Generate the whole itinerary</h1>
            <p className="step-subtitle">Review your trip brief and generate the complete India itinerary here.</p>
            <div className="final-grid">
              <article className="summary-card">
                <span>Travellers</span>
                <strong>{totalTravellers} person{totalTravellers === 1 ? '' : 's'}</strong>
              </article>
              <article className="summary-card">
                <span>Dates</span>
                <strong>{formatShortDate(startDate)} to {formatShortDate(endDate)}</strong>
              </article>
              <article className="summary-card">
                <span>Destination</span>
                <strong>{destination}</strong>
              </article>
              <article className="summary-card">
                <span>Route</span>
                <strong>{route.length ? route.join(' -> ') : 'Not selected'}</strong>
              </article>
              <article className="summary-card">
                <span>Stay and food</span>
                <strong>{form.stay} / {form.food}</strong>
              </article>
              <article className="summary-card">
                <span>Pace and budget</span>
                <strong>{form.pace} / Rs {Number(form.totalBudget || 0).toLocaleString('en-IN')}</strong>
              </article>
            </div>
            <div className="feature-toggles final-toggles">
              {addOns.map(([key, label]) => (
                <button className={features[key] ? 'toggle-card selected' : 'toggle-card'} type="button" key={key} onClick={() => toggleFeature(key)}>
                  <span>{features[key] ? 'On' : 'Off'}</span>
                  {label}
                </button>
              ))}
            </div>
            {notice && <div className={notice.type === 'success' ? 'success planner-notice' : 'alert planner-notice'}>{notice.text}</div>}
            {plan && (
              <section className="plan-output">
                <ItineraryView plan={plan} />
              </section>
            )}
          </div>
        )}
      </section>

      <footer className={page === 0 ? 'planner-footer single-action' : 'planner-footer'}>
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
