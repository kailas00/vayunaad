import random
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Depends
from app.db.database import db, now_iso
from app.models.schemas import ActionIn
from app.routes.auth import require_role
from app.routes.public import area_card, area_alert_count
from app.services.ai_engine import ai_for_alert, rel_time, COMPLAINT_AI
from app.services.telemetry_engine import apply_scenario

router = APIRouter(tags=["Authority Operations"])

ACTION_STATUS = {
    "acknowledge": "Acknowledged",
    "verify": "Under Verification",
    "record_action": "Action Taken",
    "close": "Resolved",
}


def alert_out(a: dict) -> dict:
    """Format alert object with calculated AI scoring metrics."""
    try:
        duration = max(
            a.get("duration_min", 1),
            int((datetime.now(timezone.utc) - datetime.fromisoformat(a["created_at"])).total_seconds() // 60)
        )
    except Exception:
        duration = a.get("duration_min", 1)

    return {
        "id": a["id"],
        "area_id": a["area_id"],
        "area_name": a["area_name"],
        "time": rel_time(a.get("created_at")),
        "created_at": a.get("created_at"),
        "noise_level": a.get("noise_level"),
        "duration_min": duration,
        "zone": a.get("zone"),
        "probable_source": a.get("probable_source"),
        "confidence": a.get("confidence", 80),
        "nearby_sensors": a.get("nearby_sensors", []),
        "corroborating": a.get("corroborating", 1),
        "priority": a.get("priority", "medium"),
        "status": a.get("status", "Detected"),
        "reasons": a.get("reasons", []),
        "before_db": a.get("before_db"),
        "after_db": a.get("after_db"),
        "ai": ai_for_alert(a, duration),
    }


@router.get("/authority/command-center")
async def command_center(user: dict = Depends(require_role("authority", "admin"))):
    active = await db.alerts.find({"status": {"$nin": ["Resolved"]}}).sort("created_at", -1).to_list(200)
    high = [a for a in active if a.get("priority") == "high"]
    verifying = [a for a in active if a.get("status") == "Under Verification"]
    open_complaints = await db.complaints.count_documents({"status": {"$nin": ["Resolved"]}})
    areas = await db.areas.find({}).to_list(100)
    
    return {
        "kpis": {
            "active_alerts": len(active),
            "high_priority": len(high),
            "under_verification": len(verifying),
            "unresolved_complaints": open_complaints,
        },
        "alerts": [alert_out(a) for a in active[:12]],
        "map": {
            "areas": [area_card(a) for a in areas],
            "alerts": [
                {
                    "area_id": a.get("area_id"),
                    "x": next((ar.get("x") for ar in areas if ar.get("id") == a.get("area_id")), 50),
                    "y": next((ar.get("y") for ar in areas if ar.get("id") == a.get("area_id")), 50),
                    "priority": a.get("priority", "medium"),
                }
                for a in active
            ],
        },
        "live": True,
    }


@router.get("/authority/alerts")
async def authority_alerts(user: dict = Depends(require_role("authority", "admin"))):
    alerts = await db.alerts.find({}).sort("created_at", -1).to_list(300)
    return [alert_out(a) for a in alerts]


@router.get("/authority/alerts/{alert_id}")
async def authority_alert(alert_id: str, user: dict = Depends(require_role("authority", "admin"))):
    a = await db.alerts.find_one({"id": alert_id})
    if not a:
        raise HTTPException(status_code=404, detail="Alert record not found")
    
    out = alert_out(a)
    area = await db.areas.find_one({"id": a.get("area_id")})
    out["area_pos"] = {"x": area.get("x", 50), "y": area.get("y", 50)} if area else {"x": 50, "y": 50}
    out["actions_log"] = a.get("actions", [])
    return out


@router.post("/authority/alerts/{alert_id}/action")
async def alert_action(alert_id: str, body: ActionIn, user: dict = Depends(require_role("authority", "admin"))):
    a = await db.alerts.find_one({"id": alert_id})
    if not a:
        raise HTTPException(status_code=404, detail="Alert not found")
        
    new_status = ACTION_STATUS.get(body.action)
    if not new_status:
        raise HTTPException(status_code=400, detail="Unknown action")
        
    update = {"status": new_status}
    log = a.get("actions", [])
    log.append({"action": new_status, "by": user.get("name", "Authority"), "at": now_iso()})
    update["actions"] = log
    
    if body.action in ("record_action", "close"):
        area = await db.areas.find_one({"id": a.get("area_id")})
        update["after_db"] = round(area.get("baseline_noise", 48.0) + random.uniform(-1, 2), 1)
        update["duration_min"] = a.get("duration_min", 1)
        # Restore environment back to baseline
        await apply_scenario("normal", a["area_id"])
        await db.sim_state.update_one({"id": "singleton"}, {"$set": {"scenario": "normal", "area_id": None}})
        
    await db.alerts.update_one({"id": alert_id}, {"$set": update})
    return {"ok": True, "status": new_status}


@router.get("/authority/complaints")
async def authority_complaints(user: dict = Depends(require_role("authority", "admin"))):
    cs = await db.complaints.find({}).sort("created_at", -1).to_list(200)
    return [
        {
            "id": c["id"],
            "complaint_number": c.get("complaint_number"),
            "category": c.get("category"),
            "location": c.get("location"),
            "description": c.get("description", ""),
            "status": c.get("status"),
            "time": rel_time(c.get("created_at")),
            "supporting": c.get("supporting"),
            "ai_noise_type": c.get("ai_noise_type", COMPLAINT_AI.get(c.get("category"), "Noise")),
            "ai_correlated": c.get("ai_correlated", False),
            "area_id": c.get("area_id"),
        }
        for c in cs
    ]


@router.get("/ai/insights")
async def ai_insights(user: dict = Depends(require_role("authority", "admin"))):
    active = await db.alerts.find({"status": {"$nin": ["Resolved"]}}).sort("created_at", -1).to_list(200)
    violations, high, sources = 0, 0, {}
    
    for a in active:
        try:
            dur = max(
                a.get("duration_min", 1),
                int((datetime.now(timezone.utc) - datetime.fromisoformat(a["created_at"])).total_seconds() // 60)
            )
        except Exception:
            dur = a.get("duration_min", 1)
            
        ai = ai_for_alert(a, dur)
        if ai["compliance"] == "Potential Violation":
            violations += 1
        if ai["priority_label"] in ("High", "Critical"):
            high += 1
        sources[a.get("probable_source", "Unknown")] = sources.get(a.get("probable_source", "Unknown"), 0) + 1
        
    areas = await db.areas.find({}).to_list(100)
    hotspots, unusual = [], []
    for a in areas:
        cnt = await area_alert_count(a["id"])
        if cnt >= 2:
            hotspots.append(a["name"])
        if a.get("noise", 0) > (a.get("baseline_noise", 0) + 12):
            unusual.append(f"Unusual noise activity near {a['name']} ({round(a['noise'])} dB).")
            
    return {
        "active_violations": violations,
        "high_priority": high,
        "sources": [{"type": k, "count": v} for k, v in sorted(sources.items(), key=lambda x: -x[1])],
        "hotspots": hotspots,
        "unusual": unusual,
        "live": True,
    }


@router.post("/authority/complaints/{cid}/advance")
async def advance_complaint(cid: str, user: dict = Depends(require_role("authority", "admin"))):
    order = ["Submitted", "Under Review", "Action Taken", "Resolved"]
    c = await db.complaints.find_one({"id": cid})
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found")
        
    idx = order.index(c["status"]) if c.get("status") in order else 0
    new_status = order[min(idx + 1, len(order) - 1)]
    await db.complaints.update_one({"id": cid}, {"$set": {"status": new_status}})
    return {"ok": True, "status": new_status}
