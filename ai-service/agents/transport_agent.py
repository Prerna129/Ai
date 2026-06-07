def run(destination: str, budget: float, from_city: str) -> dict:
    train_price = min(budget * 0.12, 2200)
    bus_price = min(budget * 0.07, 900)
    flight_price = min(budget * 0.22, 4200)
    options = [
        {"mode": "train", "name": "Gatimaan / Rajdhani", "price": train_price, "agent": "transport"},
        {"mode": "bus", "name": "AC Volvo", "price": bus_price, "agent": "transport"},
        {"mode": "flight", "name": "Budget airline", "price": flight_price, "agent": "transport"},
    ]
    best = min(options, key=lambda x: x["price"])
    return {
        "agent": "TransportAgent",
        "from": from_city,
        "to": destination,
        "recommendation": best,
        "all_options": sorted(options, key=lambda x: x["price"]),
    }
