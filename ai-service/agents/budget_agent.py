def run(total_budget: float, days: int = 7) -> dict:
    daily = total_budget / days
    allocation = {
        "transport": round(total_budget * 0.25),
        "stay": round(total_budget * 0.35),
        "food": round(total_budget * 0.20),
        "activities": round(total_budget * 0.12),
        "buffer": round(total_budget * 0.08),
    }
    return {
        "agent": "BudgetAgent",
        "total_budget": total_budget,
        "daily_budget": round(daily),
        "allocation_inr": allocation,
        "alert_at_percent": 90,
    }
