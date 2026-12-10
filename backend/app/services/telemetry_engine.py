import asyncio
import random
import uuid
import logging
from datetime import datetime, timezone, timedelta
from typing import Dict, Any, List

from app.core.config import settings
from app.db.database import db, now_iso
from app.db.seeds import SCENARIOS, ZONE_LABEL, AREAS_SEED
from app.services.websocket_manager import ws_manager
from app.services.ai_engine import noise_status, pm_status, worst, STATUS_LABEL

logger = logging.getLogger("vayunaad.telemetry")


def step_toward(cur: float, target: float, max_step: float) -> float:
    """Smooth step transition toward target physics reading."""
    diff = target - cur
    if abs(diff) <= max_step:
        return target
    return cur + max_step * (1 if diff > 0 else -1)


async def telemetry_tick():
    """Execute a single telemetry computation cycle across all active nodes."""
    sensors = await db.sensors.find({}).to_list(1000)
    area_acc: Dict[str, List[tuple]] = {}

    for s in sensors:
        if s.get("status") == "offline":
            continue

        noise = step_toward(s.get("noise", 50.0), s.get("target_noise", 50.0), 2.5) + random.uniform(-0.4, 0.4)
        pm25 = step_toward(s.get("pm25", 35.0), s.get("target_pm25", 35.0), 6.0) + random.uniform(-0.6, 0.6)
        noise = round(max(30.0, noise), 1)
        pm25 = round(max(5.0, pm25), 1)
        pm10 = round(pm25 * 1.6, 1)

        await db.sensors.update_one(
            {"id": s["id"]},
            {"$set": {
                "noise": noise,
                "pm25": pm25,
                "pm10": pm10,
                "last_update": now_iso(),
            }}
        )
        area_acc.setdefault(s["area_id"], []).append((noise, pm25))

    # Update aggregated area metrics & 24h trends
    updated_areas = []
    for area_id, vals in area_acc.items():
        an = round(sum(v[0] for v in vals) / len(vals), 1)
        ap = round(sum(v[1] for v in vals) / len(vals), 1)
        area = await db.areas.find_one({"id": area_id})
        if not area:
            continue

        trend = area.get("trend", [])
        # One point per hour for 24 hours; the newest point tracks the live reading.
        now = datetime.now(timezone.utc)
        if trend and now - datetime.fromisoformat(trend[-1]["t"]) < timedelta(hours=1):
            trend[-1] = {"t": trend[-1]["t"], "noise": an, "pm25": ap}
        else:
            trend.append({"t": now.isoformat(), "noise": an, "pm25": ap})
        trend = trend[-24:]

        await db.areas.update_one(
            {"id": area_id},
            {"$set": {
                "noise": an,
                "pm25": ap,
                "pm10": round(ap * 1.6, 1),
                "trend": trend,
                "last_update": now_iso(),
            }}
        )
        updated_areas.append({"id": area_id, "name": area.get("name"), "noise": an, "pm25": ap})

    # Broadcast live telemetry packet over WebSocket
    active_alerts = await db.alerts.count_documents({"status": {"$nin": ["Resolved"]}})
    ws_payload = {
        "type": "TELEMETRY_UPDATE",
        "timestamp": now_iso(),
        "online_sensors": len([s for s in sensors if s.get("status") == "online"]),
        "total_sensors": len(sensors),
        "active_alerts": active_alerts,
        "areas": updated_areas,
    }
    await ws_manager.broadcast(ws_payload)


async def telemetry_loop():
    """Continuous background loop driving the live telemetry stream."""
    logger.info(f"Telemetry engine started. Interval: {settings.TELEMETRY_INTERVAL_SEC}s")
    while True:
        try:
            await telemetry_tick()
        except Exception as e:
            logger.error(f"Error during telemetry tick: {e}", exc_info=True)
        await asyncio.sleep(settings.TELEMETRY_INTERVAL_SEC)


async def apply_scenario(scenario: str, area_id: str):
    """Apply an environmental test profile or return to normal conditions."""
    cfg = SCENARIOS.get(scenario, SCENARIOS["normal"])
    area = await db.areas.find_one({"id": area_id})
    if not area:
        return

    sensors = await db.sensors.find({"area_id": area_id, "status": "online"}).to_list(100)
    tn = cfg.get("noise") or area["baseline_noise"]
    tp = cfg.get("pm") or area["baseline_pm25"]

    for s in sensors:
        await db.sensors.update_one(
            {"id": s["id"]},
            {"$set": {
                "target_noise": tn + random.uniform(-1.5, 1.5),
                "target_pm25": tp + random.uniform(-4, 4),
            }}
        )

    await db.sim_state.update_one(
        {"id": "singleton"},
        {"$set": {
            "scenario": scenario,
            "area_id": area_id,
            "started_at": now_iso(),
        }},
        upsert=True
    )


async def create_alert_for(scenario: str, area_id: str) -> Dict[str, Any]:
    """Generate an automated authority alert corroborated across local sensor nodes."""
    cfg = SCENARIOS.get(scenario, SCENARIOS["normal"])
    area = await db.areas.find_one({"id": area_id})
    sensors = await db.sensors.find({"area_id": area_id, "status": "online"}).limit(3).to_list(3)

    noise_target = cfg.get("noise") or (area["baseline_noise"] if area else 55.0)
    nearby = [{"code": s["code"], "noise": round(noise_target + random.uniform(-2, 2), 1)} for s in sensors]
    reasons = [f"Probable source: {cfg.get('source', 'Unknown')}", f"{len(nearby)} sensors corroborating"]

    if area and area.get("type") == "sensitive":
        reasons.append("Statutory Silence Zone (Hospital/School boundary)")

    alert_doc = {
        "id": str(uuid.uuid4()),
        "area_id": area_id,
        "area_name": area["name"] if area else "Monitored Zone",
        "created_at": now_iso(),
        "noise_level": round(noise_target, 1),
        "duration_min": 1,
        "zone": ZONE_LABEL.get(area["type"] if area else "residential", "Residential Zone"),
        "probable_source": cfg.get("source", "Environmental Disturbance"),
        "confidence": random.randint(84, 94),
        "nearby_sensors": nearby,
        "corroborating": len(nearby),
        "priority": cfg.get("prio", "high"),
        "status": "Detected",
        "reasons": reasons,
        "before_db": round(noise_target, 1),
        "after_db": None,
        "actions": [],
        "source": settings.SOURCE_LABEL,
    }
    await db.alerts.insert_one(alert_doc)
    return alert_doc
