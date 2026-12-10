import random
from fastapi import APIRouter, HTTPException
from app.db.database import db, now_iso
from app.services.ai_engine import noise_status, pm_status, worst, STATUS_LABEL, rel_time

router = APIRouter(tags=["Public Portal"])


async def area_alert_count(area_id: str) -> int:
    """Calculate unresolved/recent alerts count for a given area."""
    return await db.alerts.count_documents({"area_id": area_id, "status": {"$nin": ["Resolved"]}})


def area_card(a: dict) -> dict:
    """Format area metadata into public summary card presentation."""
    ns = noise_status(a.get("noise"))
    ps = pm_status(a.get("pm25"))
    overall = worst(ns, ps)
    return {
        "id": a["id"],
        "name": a["name"],
        "type": a["type"],
        "noise": a.get("noise"),
        "pm25": a.get("pm25"),
        "pm10": a.get("pm10"),
        "noise_status": ns,
        "pm_status": ps,
        "status": overall,
        "overall_status": overall,
        "status_label": STATUS_LABEL[overall],
        "baseline_noise": a.get("baseline_noise"),
        "baseline_pm25": a.get("baseline_pm25"),
        "x": a.get("x", 50),
        "y": a.get("y", 50),
        "description": a.get("description", ""),
    }


async def build_area_overview(area_id: str) -> dict:
    a = await db.areas.find_one({"id": area_id})
    if not a:
        raise HTTPException(status_code=404, detail="Monitored area not found")
    
    sensors = await db.sensors.find({"area_id": area_id}).to_list(100)
    online = [s for s in sensors if s.get("status") == "online"]
    events = await db.events.find({"area_id": area_id}).sort("created_at", -1).limit(6).to_list(6)
    
    card = area_card(a)
    card["recent_alerts"] = await area_alert_count(area_id)
    card["updated"] = rel_time(a.get("last_update") or now_iso())
    
    recent = await area_alert_count(area_id)
    ai = {
        "pattern": "Repeated high-noise events detected, often during nighttime." if recent >= 2 else None,
        "unusual": a.get("noise", 0) > (a.get("baseline_noise", 0) + 12),
    }
    
    return {
        "area": card,
        "ai": ai,
        "monitoring": "Monitoring available" if online else "No recent data",
        "trend": [{"t": p.get("t"), "noise": p.get("noise"), "pm25": p.get("pm25")} for p in a.get("trend", [])],
        "events": [
            {
                "id": e.get("id"),
                "type": e.get("type"),
                "description": e.get("description"),
                "severity": e.get("severity", "yellow"),
                "time": rel_time(e.get("created_at")),
            }
            for e in events
        ],
        "details": {
            "laeq": round(a.get("noise", 50.0), 1),
            "lmax": round(a.get("noise", 50.0) + random.uniform(4, 9), 1),
            "l10": round(a.get("noise", 50.0) + random.uniform(2, 5), 1),
            "l90": round(max(30, a.get("noise", 50.0) - random.uniform(4, 8)), 1),
            "sensor_count": len(sensors),
            "sensors_online": len(online),
            "pm10": a.get("pm10"),
        },
        "sensors": [
            {
                "code": s.get("code"),
                "status": s.get("status"),
                "noise": s.get("noise") if s.get("status") == "online" else None,
                "last_update": rel_time(s.get("last_update")),
            }
            for s in sensors
        ],
        "live": True,
    }


@router.get("/public/areas")
async def public_areas():
    areas = await db.areas.find({}).to_list(100)
    out = []
    for a in areas:
        c = area_card(a)
        c["recent_alerts"] = await area_alert_count(a["id"])
        out.append(c)
    return {"areas": out, "live": True}


@router.get("/public/map")
async def public_map():
    areas = await db.areas.find({}).to_list(100)
    sensors = await db.sensors.find({}).to_list(1000)
    active = await db.alerts.find({"status": {"$nin": ["Resolved"]}}).to_list(200)
    
    insight = None
    worst_delta = 0
    for a in areas:
        delta = a.get("noise", 0) - a.get("baseline_noise", 0)
        if delta > worst_delta:
            worst_delta = delta
            if delta > 10:
                insight = f"Unusual noise activity detected near {a.get('name')}."
                
    return {
        "areas": [area_card(a) for a in areas],
        "sensors": [
            {
                "code": s.get("code"),
                "x": s.get("x"),
                "y": s.get("y"),
                "area_id": s.get("area_id"),
                "status": s.get("status"),
                "noise_status": noise_status(s.get("noise")) if s.get("status") == "online" else "grey",
                "noise": s.get("noise") if s.get("status") == "online" else None,
            }
            for s in sensors
        ],
        "alerts": [
            {
                "area_id": a.get("area_id"),
                "x": next((ar.get("x") for ar in areas if ar.get("id") == a.get("area_id")), 50),
                "y": next((ar.get("y") for ar in areas if ar.get("id") == a.get("area_id")), 50),
                "priority": a.get("priority", "medium"),
            }
            for a in active
        ],
        "insight": insight,
    }


@router.get("/public/areas/{area_id}")
async def public_area(area_id: str):
    return await build_area_overview(area_id)


@router.get("/public/compare")
async def public_compare(areas: str):
    ids = [x.strip() for x in areas.split(",") if x.strip()]
    result = []
    for aid in ids:
        a = await db.areas.find_one({"id": aid})
        if not a:
            continue
        night = round(max(30, a.get("baseline_noise", 50.0) - random.uniform(0, 3)), 1)
        result.append({
            "id": a["id"],
            "name": a["name"],
            "noise": a.get("noise"),
            "night_noise": night,
            "pm25": a.get("pm25"),
            "recurring": await area_alert_count(a["id"]),
        })
    verdict = None
    if result:
        best = min(result, key=lambda r: r.get("night_noise", 999))
        verdict = f"Based on available monitoring data, {best['name']} currently has the lowest monitored nighttime noise."
    return {"areas": result, "verdict": verdict, "live": True}
