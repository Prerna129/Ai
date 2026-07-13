import { Link } from 'react-router-dom';
import './Home.css';

const trustItems = [
  { title: 'Lowest fares', detail: 'Train, flight, bus and cab options in one plan.' },
  { title: 'Custom itinerary', detail: 'Built around dates, group type, pace and budget.' },
  { title: 'India ready', detail: 'Weather, food, stays, guides and local transit included.' },
];

const filters = ['All', 'Goa', 'Rajasthan', 'Kerala', 'Ladakh', 'Varanasi', 'Meghalaya', 'Tamil Nadu', 'Maharashtra'];

const tripboards = [
  {
    title: 'Budget-friendly trip to Goa',
    place: 'Goa',
    days: '5 days',
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800&q=82',
    mini: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=300&q=75',
      'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=300&q=75',
      'https://images.unsplash.com/photo-1520454974749-611b7248ffdb?w=300&q=75',
    ],
    stats: ['4 cities', '8 hotels', '18 activities', '5 travel tips'],
  },
  {
    title: "Arushi's Rajasthan Trip",
    place: 'Rajasthan',
    days: '7 days',
    image: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=800&q=82',
    mini: [
      'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=300&q=75',
      'https://images.unsplash.com/photo-1617516202907-ff75846e6667?w=300&q=75',
      'https://images.unsplash.com/photo-1603262110263-fb0112e7cc33?w=300&q=75',
    ],
    stats: ['5 cities', '12 hotels', '24 activities', '6 travel tips'],
  },
  {
    title: 'Complete Kerala backwater plan',
    place: 'Kerala',
    days: '6 days',
    image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800&q=82',
    mini: [
      'https://images.unsplash.com/photo-1593693411515-c20261bcad6e?w=300&q=75',
      'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=300&q=75',
      'https://images.unsplash.com/photo-1623952578875-e6bb18b26645?w=300&q=75',
    ],
    stats: ['3 cities', '10 stays', '17 activities', '4 travel tips'],
  },
];

const platformFeatures = [
  {
    title: 'Access your custom itinerary',
    accent: 'custom',
    image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=520&q=80',
    note: 'Day-by-day route, stays, food stops and transfers in one clean tripboard.',
  },
  {
    title: 'Add activities you like',
    accent: 'activities',
    image: 'https://images.unsplash.com/photo-1548013146-72479768bada?w=520&q=80',
    note: 'Pick forts, beaches, temples, markets, hikes and hidden local experiences.',
  },
  {
    title: 'Find lowest prices easily',
    accent: 'lowest prices',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=520&q=80',
    note: 'Compare practical stay and transport options for your India budget.',
  },
  {
    title: 'Invite and plan together',
    accent: 'together',
    image: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=520&q=80',
    note: 'Plan with friends and family without losing the final itinerary thread.',
  },
];

const statCards = [
  { value: '13,175+', label: 'Travelers assisted', detail: 'Guided using real traveller insights and AI planning.' },
  { value: '38+', label: 'Trusted travel partners', detail: 'Stay, transport and activity choices in one flow.' },
  { value: '58+', label: 'Travel experts', detail: 'India recommendations from experienced travelers.' },
  { value: '1,061', label: 'Trips planned', detail: 'Routes across beaches, hills, metros and heritage towns.' },
];

const stories = [
  {
    name: 'Venkat and Preeti',
    place: 'North Goa',
    image: 'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?w=520&q=82',
  },
  {
    name: 'Asha',
    place: 'Jaipur',
    image: 'https://images.unsplash.com/photo-1603262110263-fb0112e7cc33?w=520&q=82',
  },
  {
    name: 'Roshni and Family',
    place: 'Kerala',
    image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=520&q=82',
  },
  {
    name: 'Amrut and Family',
    place: 'Ladakh',
    image: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?w=520&q=82',
  },
];

const faqs = [
  'What happens after I start planning my trip?',
  'How do bookings work on Bharat Yatra?',
  'Can I make changes to my itinerary?',
  'How is this different from agents or booking websites?',
  'What support do I get before and during my trip?',
];

const ctaStats = [
  { value: '1,061', label: 'Vacations' },
  { value: 'Rs 17.45 L', label: 'Total savings' },
  { value: '240', label: 'Destinations' },
  { value: '4.9', label: 'Traveller ratings' },
];

function highlight(title, accent) {
  const [before, after] = title.split(accent);
  return (
    <>
      {before}
      <span>{accent}</span>
      {after}
    </>
  );
}

export default function Home() {
  return (
    <div className="home">
      <section className="rimigo-hero" aria-label="Bharat Yatra trip planner">
        <div className="hero-shade" />
        <div className="hero-content">
          <p className="hero-kicker">India trips, planned end to end</p>
          <h1>
            planned in <span>minutes</span>
          </h1>
          <p className="hero-desc">
            Personalised to your dates, budget, travel vibe and every Indian route from metros to hill towns.
          </p>
          <div className="hero-actions">
            <Link to="/plan" className="hero-primary">Plan my trip</Link>
            <a href="#tripboards" className="hero-secondary">
              <span aria-hidden="true">▷</span>
              How it works
            </a>
            <button
              type="button"
              className="hero-agent"
              onClick={() => window.dispatchEvent(new Event('open-travel-agent'))}
            >
              <span aria-hidden="true">AI</span>
              Ask AI Agent
            </button>
          </div>
          <div className="hero-trust" aria-label="Planner benefits">
            {trustItems.map((item) => (
              <div className="trust-item" key={item.title}>
                <span aria-hidden="true">◇</span>
                <strong>{item.title}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="tripboards-section" id="tripboards">
        <h2>Explore tripboards from real travelers</h2>
        <div className="filter-row" aria-label="Tripboard filters">
          {filters.map((filter, index) => (
            <button className={index === 0 ? 'filter-pill active' : 'filter-pill'} type="button" key={filter}>
              {filter}
            </button>
          ))}
        </div>
        <div className="tripboard-grid">
          {tripboards.map((board) => (
            <article className="tripboard-card" key={board.title}>
              <div className="trip-collage">
                <img className="trip-main-img" src={board.image} alt="" />
                <div className="trip-mini-stack">
                  {board.mini.map((image) => <img src={image} alt="" key={image} />)}
                </div>
                <span>FREE</span>
              </div>
              <div className="trip-card-body">
                <h3>{board.title}</h3>
                <p>{board.place} · {board.days}</p>
                <div className="overview-box">
                  <small>Their trip overview</small>
                  <div>
                    {board.stats.map((stat) => <strong key={stat}>{stat}</strong>)}
                  </div>
                </div>
                <Link to="/plan" className="black-cta">View tripboard</Link>
              </div>
            </article>
          ))}
        </div>
        <Link className="see-all-link" to="/plan">SEE ALL ›</Link>
      </section>

      <section className="feature-showcase">
        <div className="section-heading">
          <h2>Your tripboard brings everything in one place</h2>
          <p>View itinerary, compare prices and plan confidently from one single platform.</p>
        </div>
        <div className="platform-grid">
          {platformFeatures.map((feature) => (
            <article className="platform-card" key={feature.title}>
              <h3>{highlight(feature.title, feature.accent)}</h3>
              <div className="platform-visual">
                <img src={feature.image} alt="" />
                <div className="floating-note">{feature.note}</div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="impact-section">
        <div className="savings-banner">
          <strong>Rs 17 Lakhs+</strong>
          <span>Saved by travelers by finding better prices and special deals</span>
          <b aria-hidden="true">%</b>
        </div>
        <div className="stat-grid">
          {statCards.map((stat) => (
            <article className="stat-card" key={stat.label}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
              <p>{stat.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="stories-section">
        <h2>The secret behind India's best vacations</h2>
        <div className="story-row">
          {stories.map((story) => (
            <article className="story-card" key={story.name}>
              <img src={story.image} alt="" />
              <div>
                <strong>{story.name}</strong>
                <span>{story.place}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="faq-section">
        <h2>Still have questions?</h2>
        <div className="faq-list">
          {faqs.map((question) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>Start with your dates, budget and travel style. Bharat Yatra turns it into a route, stay plan, activities and food recommendations for India.</p>
            </details>
          ))}
        </div>
      </section>

      <section className="ready-section">
        <h2>Ready for your best vacation yet?</h2>
        <p>Get lowest prices, custom itinerary and handpicked stays all in one place.</p>
        <div className="ready-stats">
          {ctaStats.map((stat) => (
            <article key={stat.label}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </article>
          ))}
        </div>
        <Link to="/plan" className="ready-cta">Plan my trip</Link>
      </section>
    </div>
  );
}
