def run(destination: str, budget: float) -> dict:
    per_night = min(budget * 0.08, 1500)
    stays = [
        {"type": "hostel", "name": f"Zostel {destination}", "price_per_night": per_night * 0.5},
        {"type": "hotel", "name": f"OYO / Treebo near {destination}", "price_per_night": per_night},
        {"type": "homestay", "name": f"Heritage homestay", "price_per_night": per_night * 0.85},
    ]
    return {"agent": "StaysAgent", "destination": destination, "stays": stays, "pick": stays[0]}
