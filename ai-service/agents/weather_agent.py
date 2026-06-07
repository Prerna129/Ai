def run(destination: str) -> dict:
    return {
        "agent": "WeatherAgent",
        "destination": destination,
        "best_months": ["October", "November", "February", "March"],
        "monsoon_warning": "June–September: heavy rain in many regions",
        "tip": f"Check regional forecasts before visiting {destination}.",
    }
