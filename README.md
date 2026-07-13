# Bharat Yatra — India Travel Planner

Multi-agent travel planner focused exclusively on **India** (29 states + 7 union territories). Built with **MERN** (MongoDB, Express, React, Node.js) and a **Python** AI service.

## Features

| # | Feature | Route / Page |
|---|---------|----------------|
| 1 | User details (name, destination, budget) | `/plan` |
| 2 | Cheapest flights / trains / buses | `/transport` |
| 3 | Budget stays | `/stays` |
| 4 | Local attractions | `/attractions` |
| 5 | AI personalized recommendations | `/recommendations` |
| 6 | Solo traveler matching | `/match` |
| 7 | Weather & best time to visit | `/weather` |
| 8 | Cafes, restaurants, shopping | `/dining` |
| 9 | Local bus / metro timings | `/schedules` |
| 10 | Notifications & reminders | `/notifications` |
| 11 | Travel journal | `/journal` |
| 12 | Budget tracker | `/budget` |
| 13 | Local travel guides | `/guides` |

## Quick start

### Prerequisites

- Node.js 18+
- Python 3.10+
- MongoDB (local or Docker)

### 1. Database (optional)

**Without MongoDB:** the API uses an in-memory store and saves data to `server/data/memory.json`.

**With MongoDB** (recommended for production):

```bash
docker compose up -d
```

### 2. Environment

```bash
copy .env.example .env
```

Edit `.env` with your keys. The app runs with mock data where APIs are not configured.

### 3. Install

```bash
npm run install:all
cd ai-service && pip install -r requirements.txt
```

### 4. Run (all services)

```bash
npm run dev
```

| Service | URL |
|---------|-----|
| React app | http://localhost:5173 |
| API | http://localhost:5000 |
| AI service | http://localhost:8000 |

## Project structure

```
├── client/          React + Vite frontend
├── server/          Express + Mongoose API
├── ai-service/      Python FastAPI (multi-agent orchestration)
└── docker-compose.yml
```

## Gemini AI

All 13 features use **Google Gemini** when `GEMINI_API_KEY` is set in `.env`. If Gemini is unavailable (quota/network), responses fall back to demo data (`source: "mock"`).

1. Copy `.env.example` → `.env` and add your key from [Google AI Studio](https://aistudio.google.com/apikey).
2. Check status: `GET http://localhost:5000/api/health` → `"gemini": true`
3. Look for **✨ Gemini AI** badges in the app.

**Security:** Never commit `.env`. Rotate your key if it was shared publicly.

## External APIs (planned)

- **Flights**: Amadeus, Skyscanner (RapidAPI)
- **Trains**: IRCTC partners / ConfirmTkt APIs
- **Buses**: redBus / AbhiBus APIs
- **Hotels**: Booking.com, MakeMyTrip (RapidAPI)
- **Weather**: OpenWeatherMap
- **Places**: Google Places, Foursquare

## Multi-agent AI

The Python service exposes `/agents/plan` which coordinates specialized agents:

- Transport Agent
- Stays Agent
- Attractions Agent
- Budget Agent

Each agent returns structured suggestions merged into a single itinerary.


hi im ayush
