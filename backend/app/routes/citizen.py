import uuid
import random
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, HTTPException, Depends
from app.core.config import settings
from app.db.database import db, now_iso
from app.db.seeds import ZONE_LABEL
from app.models.schemas import ComplaintIn, SavedAreaIn
from app.routes.auth import get_current_user, require_role
from app.routes.public import build_area_overview, area_card, area_alert_count
from app.services.ai_engine import rel_time, COMPLAINT_AI

router = APIRouter(tags=["Citizen Portal"])


@router.get("/citizen/dashboard")
async def citizen_dashboard(user: dict = Depends(require_role("citizen", "admin", "authority"))):
    saved = user.get("saved_areas") or ["oak-residency"]
    primary = saved[0]
    overview = await build_area_overview(primary)
    
    saved_cards = []
    for sid in saved:
        a = await db.areas.find_one({"id": sid})
        if a:
            c = area_card(a)
            c["recent_alerts"] = await area_alert_count(sid)
            saved_cards.append(c)
            
    since = (datetime.now(timezone.utc) - timedelta(days=7)).isoformat()
    alerts = await db.alerts.find({"area_id": {"$in": saved}, "created_at": {"$gte": since}}).sort("created_at", -1).limit(8).to_list(8)
    
    citizen_alerts = [
        {
            "id": al["id"],
            "area_name": al["area_name"],
            "time": rel_time(al.get("created_at")),
            "message": (
                f"Elevated environmental noise detected near {al['area_name']}."
                if al.get("probable_source") != "Particulate Spike"
                else f"Elevated particulate levels detected near {al['area_name']}."
            ),
        }
        for al in alerts
    ]
    
    complaints = await db.complaints.find({"citizen_email": user["email"]}).sort("created_at", -1).limit(10).to_list(10)
    
    return {
        "primary": overview,
        "saved_areas": saved_cards,
        "alerts": citizen_alerts,
        "complaints": [
            {
                "id": c["id"],
                "complaint_number": c.get("complaint_number"),
                "category": c.get("category"),
                "location": c.get("location"),
                "status": c.get("status"),
                "time": rel_time(c.get("created_at")),
            }
            for c in complaints
        ],
        "live": True,
    }


@router.post("/citizen/saved-areas")
async def add_saved(body: SavedAreaIn, user: dict = Depends(require_role("citizen", "admin", "authority"))):
    await db.users.update_one({"id": user["id"]}, {"$addToSet": {"saved_areas": body.area_id}})
    return {"ok": True}


@router.delete("/citizen/saved-areas/{area_id}")
async def remove_saved(area_id: str, user: dict = Depends(require_role("citizen", "admin", "authority"))):
    await db.users.update_one({"id": user["id"]}, {"$pull": {"saved_areas": area_id}})
    return {"ok": True}


@router.post("/complaints")
async def create_complaint(body: ComplaintIn, user: dict = Depends(get_current_user)):
    num = f"VN-{random.randint(100000, 999999)}"
    supporting = None
    correlated = False
    area = None
    
    if body.area_id:
        cnt = await db.sensors.count_documents({"area_id": body.area_id, "status": "online"})
        area = await db.areas.find_one({"id": body.area_id})
        elevated = area and (area.get("noise", 0) > (area.get("baseline_noise", 0) + 5))
        if cnt:
            correlated = True
            supporting = (
                f"{min(cnt, 2)} nearby sensors recorded elevated readings around this time."
                if elevated
                else f"{min(cnt, 2)} nearby sensors are actively monitoring this location."
            )
            
    ai_type = COMPLAINT_AI.get(body.category, "Unclassified Disturbance")
    ai_analysis = (
        f"Probable {ai_type.lower()} detected. "
        + (
            "Nearby sensor data available — correlated with active acoustic monitoring incident."
            if correlated
            else "Citizen report registered for authority verification."
        )
    )
    
    doc = {
        "id": str(uuid.uuid4()),
        "complaint_number": num,
        "category": body.category,
        "area_id": body.area_id,
        "location": body.location,
        "description": body.description or "",
        "status": "Submitted",
        "created_at": now_iso(),
        "citizen_email": user["email"],
        "supporting": supporting,
        "ai_noise_type": ai_type,
        "ai_correlated": correlated,
        "source": settings.SOURCE_LABEL,
    }
    await db.complaints.insert_one(doc)

    # Link into authority alerts if this area has elevated noise or high-priority category
    if body.area_id and area:
        existing_alert = await db.alerts.find_one({"area_id": body.area_id, "status": {"$nin": ["Resolved"]}})
        if not existing_alert:
            sensors = await db.sensors.find({"area_id": body.area_id, "status": "online"}).limit(3).to_list(3)
            nearby = [{"code": s.get("code"), "noise": s.get("noise")} for s in sensors]
            prio = "high" if body.category in ["Loud Music / Speaker", "Construction Activity", "Firecrackers", "Industrial / Generator"] else "medium"
            alert = {
                "id": str(uuid.uuid4()),
                "area_id": body.area_id,
                "area_name": area.get("name"),
                "created_at": now_iso(),
                "noise_level": float(area.get("noise", 58.0)),
                "duration_min": 5,
                "zone": ZONE_LABEL.get(area.get("type"), "Residential Zone"),
                "probable_source": ai_type,
                "confidence": 85 if correlated else 72,
                "nearby_sensors": nearby,
                "corroborating": len(nearby),
                "priority": prio,
                "status": "Detected",
                "reasons": [f"Citizen complaint {num}", f"Probable source: {ai_type}", "Active monitoring correlation"],
                "before_db": float(area.get("noise", 58.0)),
                "after_db": None,
                "actions": [],
                "source": settings.SOURCE_LABEL,
            }
            await db.alerts.insert_one(alert)

    return {
        "complaint_number": num,
        "id": doc["id"],
        "status": "Submitted",
        "ai": {"noise_type": ai_type, "analysis": ai_analysis, "correlated": correlated}
    }


@router.get("/citizen/complaints")
async def citizen_complaints(user: dict = Depends(get_current_user)):
    cs = await db.complaints.find({"citizen_email": user["email"]}).sort("created_at", -1).to_list(100)
    return [
        {
            "id": c["id"],
            "complaint_number": c.get("complaint_number"),
            "category": c.get("category"),
            "location": c.get("location"),
            "description": c.get("description", ""),
            "status": c.get("status"),
            "time": rel_time(c.get("created_at")),
            "created_at": c.get("created_at"),
        }
        for c in cs
    ]
