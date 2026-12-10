import random
import uuid
from fastapi import APIRouter, HTTPException, Depends
from app.core.config import settings
from app.db.database import db, now_iso
from app.db.seeds import AREAS_SEED
from app.routes.auth import require_role
from app.routes.public import area_card
from app.services.ai_engine import rel_time
from app.services.telemetry_engine import apply_scenario, create_alert_for

router = APIRouter(tags=["Admin & Infrastructure"])


@router.get("/admin/system-health")
async def system_health(user: dict = Depends(require_role("admin"))):
    sensors = await db.sensors.find({}).to_list(1000)
    total = len(sensors)
    online = [s for s in sensors if s.get("status") == "online"]
    offline = [s for s in sensors if s.get("status") == "offline"]
    cal_due = [s for s in sensors if s.get("calibration") in ("Due", "Due Soon")]
    areas = await db.areas.find({}).to_list(100)
    quality = "Good" if len(offline) <= 1 else ("Fair" if len(offline) <= 3 else "Degraded")
    health_events = await db.events.find({}).sort("created_at", -1).limit(8).to_list(8)
    
    return {
        "kpis": {
            "total": total,
            "online": len(online),
            "offline": len(offline),
            "calibration_due": len(cal_due),
            "data_quality": quality,
        },
        "map": {
            "areas": [area_card(a) for a in areas],
            "sensors": [
                {"code": s["code"], "x": s["x"], "y": s["y"], "status": s["status"]}
                for s in sensors
            ],
        },
        "events": [
            {
                "id": e["id"],
                "type": e.get("type"),
                "area_name": e.get("area_name"),
                "description": e.get("description"),
                "time": rel_time(e.get("created_at")),
            }
            for e in health_events
        ],
        "live": True,
    }


@router.get("/admin/sensors")
async def admin_sensors(user: dict = Depends(require_role("admin"))):
    sensors = await db.sensors.find({}).sort("code", 1).to_list(1000)
    return [
        {
            "id": s["id"],
            "code": s.get("code"),
            "area_name": s.get("area_name"),
            "status": s.get("status"),
            "last_update": rel_time(s.get("last_update")),
            "calibration": s.get("calibration"),
        }
        for s in sensors
    ]


@router.get("/admin/sensors/{sid}")
async def admin_sensor(sid: str, user: dict = Depends(require_role("admin"))):
    s = await db.sensors.find_one({"id": sid})
    if not s:
        raise HTTPException(status_code=404, detail="Sensor node not found")
    return {
        "id": s["id"],
        "code": s.get("code"),
        "area_name": s.get("area_name"),
        "status": s.get("status"),
        "last_update": rel_time(s.get("last_update")),
        "noise": s.get("noise") if s.get("status") == "online" else None,
        "pm25": s.get("pm25") if s.get("status") == "online" else None,
        "pm10": s.get("pm10") if s.get("status") == "online" else None,
        "connectivity": "Disconnected" if s.get("status") == "offline" else s.get("connectivity", "Connected"),
        "calibration": s.get("calibration"),
        "firmware": s.get("firmware"),
        "maintenance": s.get("maintenance"),
    }


@router.get("/admin/users")
async def admin_users(user: dict = Depends(require_role("admin"))):
    users = await db.users.find({}).to_list(200)
    return [
        {
            "id": u["id"],
            "name": u.get("name"),
            "email": u.get("email"),
            "role": u.get("role"),
            "status": "Active",
        }
        for u in users
    ]


@router.get("/admin/zones")
async def admin_zones(user: dict = Depends(require_role("admin"))):
    areas = await db.areas.find({}).to_list(100)
    out = []
    for a in areas:
        c = area_card(a)
        c["sensor_count"] = await db.sensors.count_documents({"area_id": a["id"]})
        c["noise_threshold"] = 45 if a.get("type") in ("residential", "sensitive") else 55
        out.append(c)
    return out


@router.post("/admin/demo/{action}")
async def trigger_scenario_action(action: str, user: dict = Depends(require_role("admin"))):
    """System Scenario Controller for testing live acoustic and environmental event triggers."""
    default_area = "oak-residency"
    
    if action in ("normal", "reset"):
        for a in AREAS_SEED:
            await apply_scenario("normal", a["id"])
        await db.sensors.update_many({}, {"$set": {"status": "online", "connectivity": "Connected"}})
        if action == "reset":
            await db.alerts.update_many({"status": {"$nin": ["Resolved"]}}, {"$set": {"status": "Resolved"}})
        await db.sim_state.update_one({"id": "singleton"}, {"$set": {"scenario": "normal", "area_id": None}})
        return {"ok": True, "message": "Environmental conditions returned to baseline standard."}

    if action == "night_music":
        await apply_scenario("night_music", default_area)
        alert = await create_alert_for("night_music", default_area)
        return {"ok": True, "message": "Nighttime amplified music scenario triggered at Oak Residency", "alert_id": alert["id"]}
        
    if action == "construction":
        await apply_scenario("construction", "lake-road")
        await create_alert_for("construction", "lake-road")
        return {"ok": True, "message": "Night construction activity triggered at Lake Road"}
        
    if action == "traffic":
        await apply_scenario("traffic", "market-road")
        await create_alert_for("traffic", "market-road")
        return {"ok": True, "message": "Elevated traffic horn event triggered at Market Road"}
        
    if action == "siren":
        await apply_scenario("siren", "central-square")
        await create_alert_for("siren", "central-square")
        return {"ok": True, "message": "Emergency vehicle siren triggered at Central Square"}
        
    if action == "firecracker":
        await apply_scenario("firecracker", "market-road")
        alert = await create_alert_for("firecracker", "market-road")
        return {"ok": True, "message": "Pyrotechnic event triggered at Market Road", "alert_id": alert["id"]}
        
    if action == "industrial":
        await apply_scenario("industrial", "riverside")
        alert = await create_alert_for("industrial", "riverside")
        return {"ok": True, "message": "Industrial generator noise triggered at Riverside Colony", "alert_id": alert["id"]}
        
    if action == "animals":
        await apply_scenario("animals", "green-park")
        alert = await create_alert_for("animals", "green-park")
        return {"ok": True, "message": "Bioacoustic activity triggered at Green Park", "alert_id": alert["id"]}
        
    if action == "pm_spike":
        await apply_scenario("pm_spike", "central-square")
        await create_alert_for("pm_spike", "central-square")
        return {"ok": True, "message": "Particulate PM2.5 spike triggered at Central Square"}
        
    if action == "multi_sensor":
        await apply_scenario("multi_sensor", "oak-residency")
        await create_alert_for("multi_sensor", "oak-residency")
        return {"ok": True, "message": "Multi-sensor corroboration event triggered at Oak Residency"}
        
    if action == "sensor_offline":
        s = await db.sensors.find_one({"status": "online"})
        if s:
            await db.sensors.update_one({"id": s["id"]}, {"$set": {"status": "offline", "connectivity": "Disconnected"}})
            return {"ok": True, "message": f"Sensor node {s['code']} set to offline for testing"}
        return {"ok": True, "message": "No online sensors to toggle"}
        
    if action == "generate_complaint":
        area = random.choice(AREAS_SEED)
        num = f"VN-{random.randint(100000, 999999)}"
        await db.complaints.insert_one({
            "id": str(uuid.uuid4()),
            "complaint_number": num,
            "category": random.choice(["Noise", "Loud Music", "Construction", "Air Pollution"]),
            "area_id": area["id"],
            "location": area["name"],
            "description": "Citizen-reported environmental disturbance.",
            "status": "Submitted",
            "created_at": now_iso(),
            "citizen_email": settings.CITIZEN_EMAIL,
            "supporting": "Two nearby sensors recorded elevated readings around the reported time.",
            "source": settings.SOURCE_LABEL,
        })
        return {"ok": True, "message": f"Citizen complaint {num} generated at {area['name']}"}
        
    if action == "authority_action":
        a = await db.alerts.find({"status": {"$nin": ["Resolved", "Action Taken"]}}).sort("created_at", -1).limit(1).to_list(1)
        if a:
            alert_rec = a[0]
            area = await db.areas.find_one({"id": alert_rec["area_id"]})
            await db.alerts.update_one({"id": alert_rec["id"]}, {"$set": {
                "status": "Action Taken",
                "after_db": round(area.get("baseline_noise", 48.0) + random.uniform(-1, 2), 1),
            }})
            await apply_scenario("normal", alert_rec["area_id"])
            return {"ok": True, "message": f"Authority verification recorded for {alert_rec['area_name']}"}
        return {"ok": True, "message": "No active alert to act on"}

    raise HTTPException(status_code=400, detail=f"Unrecognized scenario action: {action}")
