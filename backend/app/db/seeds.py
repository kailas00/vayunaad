from typing import List, Dict, Any

# Urban geographic zones monitored across the smart city pilot grid
AREAS_SEED: List[Dict[str, Any]] = [
    {
        "id": "oak-residency",
        "name": "Oak Residency",
        "type": "residential",
        "baseline_noise": 48.0,
        "baseline_pm25": 38.0,
        "x": 28,
        "y": 36,
        "description": "Quiet residential colony with apartment complexes and tree-lined avenues.",
    },
    {
        "id": "central-square",
        "name": "Central Square",
        "type": "commercial",
        "baseline_noise": 62.0,
        "baseline_pm25": 58.0,
        "x": 54,
        "y": 48,
        "description": "Active commercial district with retail stores, cafes, and moderate transit.",
    },
    {
        "id": "green-park",
        "name": "Green Park (Silence Zone)",
        "type": "sensitive",
        "baseline_noise": 42.0,
        "baseline_pm25": 28.0,
        "x": 72,
        "y": 24,
        "description": "Eco-park and surrounding wellness buffer designated as a statutory Silence Zone.",
    },
    {
        "id": "market-road",
        "name": "Market Road",
        "type": "commercial",
        "baseline_noise": 66.0,
        "baseline_pm25": 68.0,
        "x": 42,
        "y": 70,
        "description": "High-density market avenue with commercial loading and heavy vehicular horn traffic.",
    },
    {
        "id": "st-jude-hospital",
        "name": "St. Jude Hospital",
        "type": "sensitive",
        "baseline_noise": 44.0,
        "baseline_pm25": 32.0,
        "x": 80,
        "y": 62,
        "description": "Tertiary healthcare institution with 100m silence zone enforcement boundary.",
    },
    {
        "id": "riverside",
        "name": "Riverside Colony",
        "type": "residential",
        "baseline_noise": 46.0,
        "baseline_pm25": 34.0,
        "x": 18,
        "y": 60,
        "description": "Riverside housing community with residential buffer zones.",
    },
    {
        "id": "lake-road",
        "name": "Lake Road",
        "type": "residential",
        "baseline_noise": 49.0,
        "baseline_pm25": 42.0,
        "x": 35,
        "y": 20,
        "description": "Lakefront residential road with nearby civic infrastructure.",
    },
]

ZONE_LABEL: Dict[str, str] = {
    "residential": "Residential Zone",
    "commercial": "Commercial Zone",
    "sensitive": "Silence Zone",
}

# Test Scenario profiles for on-demand event triggers
SCENARIOS: Dict[str, Dict[str, Any]] = {
    "normal": {"noise": None, "pm": None, "source": None},
    "night_music": {"noise": 68.0, "pm": 42.0, "source": "Loudspeaker / Amplified Music", "prio": "high"},
    "construction": {"noise": 74.0, "pm": 88.0, "source": "Construction Activity", "prio": "high"},
    "traffic": {"noise": 72.0, "pm": 78.0, "source": "Traffic / Horn", "prio": "medium"},
    "siren": {"noise": 78.0, "pm": 40.0, "source": "Emergency Siren", "prio": "low"},
    "firecracker": {"noise": 84.0, "pm": 120.0, "source": "Firecracker / Pyrotechnics", "prio": "high"},
    "industrial": {"noise": 70.0, "pm": 95.0, "source": "Industrial Generator", "prio": "high"},
    "animals": {"noise": 52.0, "pm": 30.0, "source": "Animal / Bird Activity", "prio": "low"},
    "pm_spike": {"noise": 50.0, "pm": 135.0, "source": "Particulate Spike", "prio": "medium"},
    "multi_sensor": {"noise": 71.0, "pm": 65.0, "source": "Multi-Point Disturbance", "prio": "high"},
}
