from datetime import datetime, timezone
from typing import Optional, Dict, Any

FALSE_ALARM_SOURCES = {"Emergency Siren", "Traffic / Horn"}

COMPLAINT_AI = {
    "General Noise": "General Noise",
    "Noise": "General Noise",
    "Loud Music / Speaker": "Loudspeaker / Amplified Music",
    "Loud Music": "Loudspeaker / Amplified Music",
    "Construction Activity": "Construction Activity",
    "Construction": "Construction Activity",
    "Traffic & Horns": "Traffic / Horn",
    "Traffic": "Traffic / Horn",
    "Emergency Siren": "Emergency Siren",
    "Siren": "Emergency Siren",
    "Firecrackers": "Firecracker / Pyrotechnics",
    "Firecracker": "Firecracker / Pyrotechnics",
    "Industrial / Generator": "Industrial Generator",
    "Industrial": "Industrial Generator",
    "Air Pollution": "Air Quality / Particulate",
    "Other Disturbance": "Unclassified Disturbance",
    "Other": "Unclassified Noise",
}

STATUS_LABEL = {
    "green": "Normal",
    "yellow": "Elevated",
    "red": "Attention Required",
    "grey": "No Recent Data",
}

STATUS_RANK = {
    "grey": 0,
    "green": 1,
    "yellow": 2,
    "red": 3,
}


def noise_status(v: Optional[float]) -> str:
    if v is None:
        return "grey"
    if v <= 54:
        return "green"
    if v <= 62:
        return "yellow"
    return "red"


def pm_status(v: Optional[float]) -> str:
    if v is None:
        return "grey"
    if v <= 50:
        return "green"
    if v <= 100:
        return "yellow"
    return "red"


def worst(a: str, b: str) -> str:
    return a if STATUS_RANK.get(a, 0) >= STATUS_RANK.get(b, 0) else b


def zone_threshold(zone: str) -> int:
    """Regulatory noise limits according to Indian Central Pollution Control Board (CPCB)."""
    if "Commercial" in zone:
        return 65
    if "Silence" in zone:
        return 50
    return 55


def compliance_status(noise: float, threshold: int) -> str:
    if noise <= threshold:
        return "Within Standard"
    if noise <= threshold + 8:
        return "Warning"
    return "Potential Violation"


def ai_priority_label(noise: float, duration: int, corroborating: int, priority: str) -> str:
    score = max(0, noise - 55) * 1.4 + min(duration, 30) * 0.8 + corroborating * 3
    if priority == "high":
        score += 12
    if score >= 45:
        return "Critical"
    if score >= 30:
        return "High"
    if score >= 16:
        return "Medium"
    return "Low"


def false_alarm_prob(source: str) -> int:
    return 42 if source in FALSE_ALARM_SOURCES else 8


def ai_for_alert(a: dict, duration: int) -> dict:
    threshold = zone_threshold(a.get("zone", "Residential Zone"))
    fa = false_alarm_prob(a.get("probable_source", "General Noise"))
    return {
        "noise_type": a.get("probable_source", "General Noise"),
        "confidence": a.get("confidence", 80),
        "threshold": threshold,
        "compliance": compliance_status(a.get("noise_level", 55.0), threshold),
        "priority_label": ai_priority_label(a.get("noise_level", 55.0), duration, a.get("corroborating", 1), a.get("priority", "medium")),
        "false_alarm_prob": fa,
        "genuine_prob": 100 - fa,
    }


def rel_time(iso: Optional[str]) -> str:
    if not iso:
        return "unknown"
    try:
        then = datetime.fromisoformat(iso)
        if then.tzinfo is None:
            then = then.replace(tzinfo=timezone.utc)
    except Exception:
        return "unknown"
    secs = int((datetime.now(timezone.utc) - then).total_seconds())
    if secs < 10:
        return "just now"
    if secs < 60:
        return f"{secs} sec ago"
    mins = secs // 60
    if mins < 60:
        return f"{mins} min ago"
    hrs = mins // 60
    if hrs < 24:
        return f"{hrs} hr ago"
    return f"{hrs // 24} d ago"
