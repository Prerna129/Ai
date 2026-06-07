from agents.transport_agent import run as transport_run
from agents.stays_agent import run as stays_run
from agents.attractions_agent import run as attractions_run
from agents.budget_agent import run as budget_run
from agents.weather_agent import run as weather_run

POPULAR = [
    {"city": "Jaipur", "state": "Rajasthan", "tags": ["heritage"]},
    {"city": "Goa", "state": "Goa", "tags": ["beaches"]},
    {"city": "Munnar", "state": "Kerala", "tags": ["nature"]},
    {"city": "Rishikesh", "state": "Uttarakhand", "tags": ["adventure"]},
    {"city": "Hampi", "state": "Karnataka", "tags": ["heritage"]},
]


def run_plan_agents(name: str, destination: str, total_budget: float, from_city: str) -> dict:
    """Orchestrate all agents and merge into one itinerary."""
    agents = {
        "transport": transport_run(destination, total_budget, from_city),
        "stays": stays_run(destination, total_budget),
        "attractions": attractions_run(destination),
        "budget": budget_run(total_budget),
        "weather": weather_run(destination),
    }
    return {
        "traveler": name,
        "destination": destination,
        "total_budget": total_budget,
        "agents": agents,
        "itinerary": {
            "transport": agents["transport"]["recommendation"],
            "stays": agents["stays"]["pick"],
            "attractions": agents["attractions"]["attractions"],
            "budget_split": agents["budget"]["allocation_inr"],
            "weather": agents["weather"],
        },
        "summary": f"Multi-agent plan for {name}: {destination} within ₹{total_budget:,.0f}",
    }


def run_recommend_agents(profile: dict) -> dict:
    tags = (profile.get("preferences") or {}).get("tags") or ["heritage"]
    history = profile.get("travel_history") or []
    visited = {h.get("destination", "").lower() for h in history if isinstance(h, dict)}

    recs = []
    for dest in POPULAR:
        if dest["city"].lower() in visited:
            continue
        if any(t in dest["tags"] for t in tags) or not tags:
            recs.append({
                **dest,
                "reason": f"Suggested for {tags[0] if tags else 'explorers'} — India-only pick",
            })
        if len(recs) >= 5:
            break

    return {"recommendations": recs, "source": "multi-agent"}
