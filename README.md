# Bharat Yatra - India Travel Planner

Bharat Yatra is an India-focused travel planning web application that helps users design trips, compare travel ideas, organize budgets, keep journals, discover Indian regions, and get AI-assisted travel guidance from one place.

The product is built as a full-stack app with a React/Vite frontend, an Express API backend, MongoDB or local memory storage, and an optional FastAPI multi-agent AI service. The user experience is centered around planning trips across India and managing the practical details around transport, stays, attractions, food, weather, budgets, reminders, and travel companions.

> Note: The current application provides AI-assisted planning and recommendation services. It does not complete bookings, sell tickets, or guarantee live prices, ratings, schedules, or availability. Users should verify booking details with official providers before paying or travelling.

## End-User Services

### 1. Trip Planning

Users can create a personalized India travel plan through a multi-step planner.

The planner collects:

- Traveller count, including adults and children
- Trip occasion, such as family trip, honeymoon, adventure, solo, or friends trip
- Travel dates and trip duration
- Departure city and destination
- Route places and nights per stop
- Total budget
- Preferred accommodation type
- Per-night stay budget range
- Trip pace, such as relaxed, balanced, or packed
- Food preference
- Transport preference
- Travel interests and itinerary feature toggles

After submission, the app creates a trip profile and generates an itinerary with:

- Trip summary
- Day-wise itinerary
- Route story
- Suggested hotels or stay options
- Transport suggestions
- Food and cafe suggestions
- Tourist places
- Budget split
- Travel tips
- Generated reminder notifications when a user profile is available

### 2. AI Itinerary Generation

The backend uses `server/services/travelAI.js` to generate structured trip plans. It can use configured AI providers and an optional Python AI service.

Supported AI paths include:

- Gemini, when configured
- DeepSeek, when configured
- OpenRouter, when configured
- Optional FastAPI multi-agent service through `AI_SERVICE_URL`
- Fallback unavailable-plan response when no provider can generate a plan

AI is used for:

- Itinerary generation
- Travel recommendations
- Travel tips
- Budget guidance
- Personalized descriptions
- Journal enhancement
- Solo travel matching advice
- General travel assistant answers

AI responses are normalized into frontend-friendly fields so the planner can display sections consistently.

### 3. Transport Discovery

The transport page lets users search travel options by:

- Origin
- Destination
- Budget
- Transport mode
- Start date
- End date

The API endpoint is:

```text
GET /api/transport/search
```

The backend returns transport suggestions with source labels and practical context. The app does not perform ticket booking and does not guarantee live prices or official schedules.

### 4. Stays Discovery

The stays page helps users look for accommodation ideas by:

- Destination
- Budget
- Stay type

The API endpoint is:

```text
GET /api/stays/search
```

The result view presents stay options with names, category, location, estimated price information when available from the response, amenities, and source context. The application does not book hotels directly.

### 5. Attractions Discovery

The attractions page provides destination-based tourist attraction suggestions.

Users can search by destination and view:

- Attraction name
- Area or location
- Description
- Rating field when available in the response
- Entry fee field when available in the response
- Best time to visit
- Estimated visit duration
- Famous-for tags

The API endpoint is:

```text
GET /api/attractions
```

### 6. Dining, Cafes, and Local Shopping

The dining page helps users explore food and local market ideas for a destination.

The service can return:

- Cafes
- Restaurants
- Street food options
- Shopping or local market suggestions
- Cuisine information
- Must-try dishes
- Price range fields when available in the response
- Location and review-style notes when available

The API endpoint is:

```text
GET /api/dining
```

### 7. Weather and Best-Time Guidance

The weather page provides destination travel-climate guidance.

The service can show:

- Best months to visit
- Months to avoid
- Average temperature summary
- Seasonal notes
- Packing tips

The API endpoint is:

```text
GET /api/weather
```

The repository includes environment placeholders for weather API integration, but the current route is handled through the travel AI service layer.

### 8. Local Schedules

The schedules page provides city-level local transit guidance.

The service can show:

- Metro schedule notes
- Bus timing notes
- Local movement tips

The API endpoint is:

```text
GET /api/schedules
```

This is guidance-oriented and should not be treated as official real-time transit data.

### 9. Personalized Recommendations

The recommendations page creates destination and experience suggestions based on a user profile and preferences.

The service considers:

- User ID
- Stored user profile
- Travel preferences
- Destination interests
- Budget context

The API endpoint is:

```text
POST /api/recommendations
```

Recommendations can include destination names, reasons, activity ideas, estimated budget ranges, and practical notes.

### 10. Solo Traveller Matching

The match page helps solo travellers discover possible travel companions.

Users can:

- Create a match profile
- Search open match profiles by destination, dates, or budget
- Request AI-generated solo travel advice

The API endpoints are:

```text
POST /api/matching
GET /api/matching/search
GET /api/matching/advice
```

Stored match profiles include name, destination, travel dates, budget, bio, and status.

### 11. Budget Tracking

The budget page helps users create and track trip budgets.

Users can:

- Create a trip budget
- Set total and daily budget amounts
- Add expenses by category
- Track spent amount against total budget
- Request AI budget advice

Supported expense categories include:

- Transport
- Stay
- Food
- Activities
- Shopping
- Other

The API endpoints are:

```text
POST /api/budget
GET /api/budget
POST /api/budget/:id/expenses
POST /api/budget/advice
```

### 12. Travel Journal

The journal page lets users save memories from their trips.

Users can:

- Create journal entries
- Add destination, title, mood, content, and trip date
- Upload up to five photos per entry
- Ask AI to enhance journal writing
- View saved journal entries

The API endpoints are:

```text
GET /api/journal
POST /api/journal
POST /api/journal/enhance
```

Uploaded files are served from:

```text
/uploads
```

### 13. Notifications and Reminders

The notifications page helps users manage trip reminders.

Users can:

- View notifications by user
- Create reminders
- Mark reminders as read
- Receive generated reminders after trip planning when a user ID is available

The API endpoints are:

```text
GET /api/notifications
POST /api/notifications
PATCH /api/notifications/:id/read
```

Notification types include:

- Reminder
- Budget
- Trip
- System

### 14. Local Guides

The guides page provides destination-based local guide suggestions and guidance.

The API endpoint is:

```text
GET /api/guides
```

The app treats guide output as advisory. Users should verify guide credentials, pricing, safety, and availability independently.

### 15. India Region Explorer

The explore page helps users browse Indian states and union territories.

The backend includes a region dataset covering:

- 28 Indian states
- 8 union territories
- Region codes
- Capital cities

The API endpoints are:

```text
GET /api/regions
GET /api/regions/search
```

### 16. AI Travel Assistant

The app includes a travel assistant API for conversational help.

Users can ask about:

- Destinations
- Hotels
- Transport
- Budgets
- Travel safety
- Itinerary ideas
- Practical India travel tips

The API endpoint is:

```text
POST /api/travel-agent/ask
```

The assistant can use configured AI providers and falls back to local advice when external AI providers are unavailable.

### 17. Homepage and Product Navigation

The homepage acts as the product entry point and highlights:

- Main trip planning call to action
- Feature modules
- Travel dashboard-style sections
- User stories and FAQ content
- Navigation into planner, discovery, budget, journal, matching, guides, and exploration pages

## Frontend Routes

| Route | Page | Purpose |
| --- | --- | --- |
| `/` | Home | Landing page and navigation hub |
| `/plan` | Trip Planner | Multi-step personalized trip planner |
| `/transport` | Transport | Search transport suggestions |
| `/stays` | Stays | Search accommodation ideas |
| `/attractions` | Attractions | Discover tourist attractions |
| `/recommendations` | Recommendations | Get personalized trip ideas |
| `/match` | Match | Find solo travel companions |
| `/weather` | Weather | View climate and best-time guidance |
| `/dining` | Dining | Explore food, cafes, and shopping |
| `/schedules` | Schedules | View city transit guidance |
| `/notifications` | Notifications | Manage reminders |
| `/journal` | Journal | Save and enhance travel memories |
| `/budget` | Budget | Track trip expenses |
| `/guides` | Guides | Get local guide suggestions |
| `/explore` | Explore | Browse Indian states and union territories |

## Backend Services

The Express backend provides:

- REST API routing
- AI orchestration
- User profile creation
- Trip planning
- Budget storage
- Journal storage and file uploads
- Notification storage
- Solo traveller match storage
- MongoDB connection management
- Local memory fallback storage
- Health checks
- Static upload serving

The health endpoint is:

```text
GET /api/health
```

It reports:

- API status
- Active storage type
- Database status
- Configured provider availability
- Selected AI provider status

## API Summary

| API Base | Service |
| --- | --- |
| `/api/health` | Backend health and provider status |
| `/api/users` | User profile creation and lookup |
| `/api/regions` | Indian state and union territory data |
| `/api/plan` | Trip plan generation |
| `/api/transport` | Transport suggestions |
| `/api/stays` | Stay suggestions |
| `/api/attractions` | Attraction suggestions |
| `/api/recommendations` | Personalized recommendations |
| `/api/matching` | Solo traveller matching |
| `/api/weather` | Weather and best-time guidance |
| `/api/dining` | Dining, cafe, and shopping suggestions |
| `/api/schedules` | Local schedule guidance |
| `/api/notifications` | Reminders and notifications |
| `/api/journal` | Journal entries and photo uploads |
| `/api/budget` | Budgets, expenses, and budget advice |
| `/api/guides` | Local guide suggestions |
| `/api/travel-agent` | Conversational travel assistant |

## AI Service

The optional `ai-service` folder contains a FastAPI multi-agent service. It can be used by the Node backend when `AI_SERVICE_URL` is configured.

The Python service is organized into agents for:

- Orchestration
- Transport
- Stays
- Attractions
- Weather
- Budget

The Express backend can call the AI service for richer itinerary planning and recommendation flows, then normalize the response for the React frontend.

## Data and Persistence

Bharat Yatra supports two storage modes.

### MongoDB

When MongoDB is connected, the backend stores data using Mongoose models.

Models include:

- User
- Budget
- JournalEntry
- Notification
- TripMatch

### Local Memory Store

When MongoDB is unavailable, the app falls back to a local JSON-backed memory store at:

```text
server/data/memory.json
```

This keeps development usable without requiring a running database.

## Tech Stack

### Frontend

- React
- Vite
- React Router
- CSS modules/global CSS through the app stylesheet

### Backend

- Node.js
- Express
- Mongoose
- Multer for photo uploads
- Axios for provider calls
- Dotenv for environment variables

### Optional AI Service

- Python
- FastAPI
- Agent-based service modules

### Database

- MongoDB in production-like mode
- JSON memory store fallback for local development

## Environment Variables

Create a `.env` file in the project root or configure environment files for each service as needed.

Common variables include:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/bharat-yatra
AI_SERVICE_URL=http://localhost:8000
VITE_API_URL=http://localhost:5000/api

DEEPSEEK_API_KEY=your_deepseek_key
GEMINI_API_KEY=your_gemini_key
OPENROUTER_API_KEY=your_openrouter_key
OPENWEATHER_API_KEY=your_openweather_key
```

Only configure the providers you actually use. Never expose private API keys in frontend code.

## Running Locally

Install dependencies for all services:

```bash
npm run install:all
```

Run the React client and Express server:

```bash
npm run dev
```

Run the React client, Express server, and optional Python AI service:

```bash
npm run dev:full
```

Individual services:

```bash
npm run dev:client
npm run dev:server
npm run dev:ai
```

Default local URLs:

```text
Frontend: http://localhost:5173
Planner:  http://localhost:5173/plan
Backend:  http://localhost:5000
AI API:   http://localhost:8000
```

## Project Structure

```text
.
├── client/                 # React/Vite frontend
│   └── src/
│       ├── api/            # API client wrapper
│       ├── components/     # Shared UI components
│       ├── context/        # Trip/user context
│       └── pages/          # Route-level pages
├── server/                 # Express backend
│   ├── data/               # India regions and memory store data
│   ├── models/             # Mongoose models
│   ├── routes/             # REST API routes
│   ├── services/           # AI, storage, and provider services
│   └── uploads/            # Uploaded journal photos
├── ai-service/             # Optional FastAPI AI service
│   └── agents/             # Travel planning agents
├── docker-compose.yml      # MongoDB service for local development
└── package.json            # Root scripts for all services
```

## Current Limitations

- The app is a planner and organizer, not a booking engine.
- Transport, hotel, cafe, attraction, and price outputs should be verified before use.
- AI-generated content can be useful for planning but may require human verification.
- Real-time ticketing, official hotel inventory, official train schedules, live ratings, and payment flows are not included.
- The memory store is intended for development and should not replace a production database.

## Safety and Privacy Notes

- API keys should stay in `.env` files and server-side environments.
- Uploaded journal photos are stored locally in the backend uploads folder.
- Users should avoid storing sensitive personal documents in journal entries.
- Travel recommendations should be checked against current local conditions, official advisories, and provider websites.

