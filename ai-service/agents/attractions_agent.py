INDIA_HIGHLIGHTS = {
    "jaipur": ["Amber Fort", "Hawa Mahal", "City Palace"],
    "goa": ["Baga Beach", "Old Goa churches", "Dudhsagar Falls"],
    "kerala": ["Alleppey backwaters", "Munnar tea gardens", "Fort Kochi"],
    "ladakh": ["Pangong Lake", "Nubra Valley", "Leh Palace"],
    "default": ["Local heritage site", "Main market", "Sunset viewpoint"],
}


def run(destination: str) -> dict:
    key = destination.lower().split()[0]
    spots = INDIA_HIGHLIGHTS.get(key, INDIA_HIGHLIGHTS["default"])
    return {
        "agent": "AttractionsAgent",
        "destination": destination,
        "attractions": [{"name": s, "priority": i + 1} for i, s in enumerate(spots)],
    }
