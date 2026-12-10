import uuid
import random
import logging
from datetime import datetime, timezone, timedelta
from typing import Optional, Dict, Any

from app.core.config import settings
from app.core.security import hash_password
from app.db.memory import InMemoryCollection
from app.db.seeds import AREAS_SEED, ZONE_LABEL

logger = logging.getLogger("vayunaad.db")


class DatabaseManager:
    def __init__(self):
        self.is_mongo = False
        self.client = None
        self.mongo_db = None
        
        # In-memory storage instance (used as default and fallback)
        self.users = InMemoryCollection("users")
        self.areas = InMemoryCollection("areas")
        self.sensors = InMemoryCollection("sensors")
        self.alerts = InMemoryCollection("alerts")
        self.complaints = InMemoryCollection("complaints")
        self.events = InMemoryCollection("events")
        self.sim_state = InMemoryCollection("sim_state")

    async def connect(self):
        """Attempt to connect to MongoDB if MONGODB_URI is provided. Fallback to In-Memory."""
        if settings.MONGODB_URI:
            try:
                from motor.motor_asyncio import AsyncIOMotorClient
                import pymongo
                
                logger.info(f"Connecting to MongoDB database at {settings.MONGODB_URI.split('@')[-1]}...")
                client = AsyncIOMotorClient(
                    settings.MONGODB_URI,
                    serverSelectionTimeoutMS=2500,
                    connectTimeoutMS=2500
                )
                # Ping database to verify active connection
                await client.admin.command('ping')
                
                self.client = client
                self.mongo_db = client[settings.DATABASE_NAME]
                
                # Assign collections
                self.users = self.mongo_db.users
                self.areas = self.mongo_db.areas
                self.sensors = self.mongo_db.sensors
                self.alerts = self.mongo_db.alerts
                self.complaints = self.mongo_db.complaints
                self.events = self.mongo_db.events
                self.sim_state = self.mongo_db.sim_state
                
                self.is_mongo = True
                logger.info(f"Connected to MongoDB ({settings.DATABASE_NAME}) successfully.")
                return
            except Exception as e:
                logger.warning(f"MongoDB connection failed ({e}). Reverting to In-Memory Store.")
        
        logger.info("Operating in Embedded In-Memory Store mode (High-performance standalone mode).")
        self.is_mongo = False


db = DatabaseManager()


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


async def seed_users():
    """Ensure baseline system administrators, authorities, and citizen accounts exist."""
    users_to_seed = [
        {"name": "System Administrator", "email": settings.ADMIN_EMAIL, "password": settings.ADMIN_PASSWORD, "role": "admin", "saved_areas": ["oak-residency", "central-square"]},
        {"name": "Pollution Control Officer", "email": settings.AUTHORITY_EMAIL, "password": settings.AUTHORITY_PASSWORD, "role": "authority", "saved_areas": ["oak-residency", "market-road"]},
        {"name": "Demo Citizen", "email": settings.CITIZEN_EMAIL, "password": settings.CITIZEN_PASSWORD, "role": "citizen", "saved_areas": ["oak-residency", "green-park"]},
    ]
    for u in users_to_seed:
        existing = await db.users.find_one({"email": u["email"]})
        if not existing:
            await db.users.insert_one({
                "id": str(uuid.uuid4()),
                "name": u["name"],
                "email": u["email"],
                "password_hash": hash_password(u["password"]),
                "role": u["role"],
                "saved_areas": u["saved_areas"],
                "created_at": now_iso(),
            })


async def seed_world():
    """Populate baseline geographic areas, sensor node grid, and initial telemetry history."""
    area_count = await db.areas.count_documents({})
    if area_count > 0:
        return  # Already initialized

    now = datetime.now(timezone.utc)
    source_label = settings.SOURCE_LABEL

    # 1. Seed Geographic Areas
    for a in AREAS_SEED:
        trend = []
        for i in range(23, -1, -1):
            t = (now - timedelta(hours=i)).isoformat()
            noise = round(a["baseline_noise"] + random.uniform(-2, 3), 1)
            pm25 = round(a["baseline_pm25"] + random.uniform(-4, 5), 1)
            trend.append({"t": t, "noise": noise, "pm25": pm25})
        await db.areas.insert_one({
            "id": a["id"],
            "name": a["name"],
            "type": a["type"],
            "baseline_noise": a["baseline_noise"],
            "baseline_pm25": a["baseline_pm25"],
            "noise": a["baseline_noise"],
            "pm25": a["baseline_pm25"],
            "pm10": round(a["baseline_pm25"] * 1.6, 1),
            "x": a["x"],
            "y": a["y"],
            "description": a["description"],
            "trend": trend,
            "source": source_label,
        })

    # 2. Seed IoT Sensor Nodes (14 nodes placed in strategic pairs/clusters)
    codes = 1
    for a in AREAS_SEED:
        for offx, offy, cal in [(-3, -2, "OK"), (3, 2, "OK")]:
            calibration = "Due Soon" if codes in (4, 11) else cal
            await db.sensors.insert_one({
                "id": str(uuid.uuid4()),
                "code": f"RZ-{codes:03d}",
                "area_id": a["id"],
                "area_name": a["name"],
                "x": round(a["x"] + offx, 1),
                "y": round(a["y"] + offy, 1),
                "status": "online",
                "noise": round(a["baseline_noise"] + random.uniform(-1.5, 1.5), 1),
                "pm25": round(a["baseline_pm25"] + random.uniform(-2, 2), 1),
                "pm10": round(a["baseline_pm25"] * 1.6, 1),
                "baseline_noise": a["baseline_noise"],
                "baseline_pm25": a["baseline_pm25"],
                "target_noise": a["baseline_noise"],
                "target_pm25": a["baseline_pm25"],
                "calibration": calibration,
                "firmware": "v2.4.1-iot",
                "connectivity": "Connected",
                "maintenance": "OK",
                "last_update": now_iso(),
                "source": source_label,
            })
            codes += 1

    # 3. Singleton State for Scenario Tracking
    await db.sim_state.insert_one({
        "_id": "singleton",
        "id": "singleton",
        "scenario": "normal",
        "area_id": None,
        "started_at": now_iso()
    })

    # 4. Historical Events & Alerts
    await db.events.insert_many([
        {
            "id": str(uuid.uuid4()),
            "area_id": "market-road",
            "area_name": "Market Road",
            "type": "Traffic / Horn",
            "description": "Elevated daytime traffic noise corroborated across commercial corridor",
            "severity": "yellow",
            "created_at": (now - timedelta(days=1, hours=3)).isoformat(),
            "source": source_label,
        },
        {
            "id": str(uuid.uuid4()),
            "area_id": "oak-residency",
            "area_name": "Oak Residency",
            "type": "Amplified Music",
            "description": "Late-evening amplified music, verified and resolved",
            "severity": "red",
            "created_at": (now - timedelta(days=2, hours=1)).isoformat(),
            "source": source_label,
        },
        {
            "id": str(uuid.uuid4()),
            "area_id": "central-square",
            "area_name": "Central Square",
            "type": "PM2.5",
            "description": "Short particulate rise near construction area",
            "severity": "yellow",
            "created_at": (now - timedelta(days=3)).isoformat(),
            "source": source_label,
        },
    ])

    await db.alerts.insert_one({
        "id": str(uuid.uuid4()),
        "area_id": "market-road",
        "area_name": "Market Road",
        "created_at": (now - timedelta(hours=6)).isoformat(),
        "noise_level": 60.4,
        "duration_min": 12,
        "zone": ZONE_LABEL["commercial"],
        "probable_source": "Traffic / Horn",
        "confidence": 72,
        "nearby_sensors": [{"code": "RZ-009", "noise": 60}, {"code": "RZ-010", "noise": 58}],
        "corroborating": 2,
        "priority": "medium",
        "status": "Resolved",
        "reasons": ["Daytime commercial zone", "2 sensors corroborating"],
        "before_db": 60.4,
        "after_db": 51.0,
        "actions": [],
        "source": source_label,
    })

    await db.complaints.insert_one({
        "id": str(uuid.uuid4()),
        "complaint_number": "VN-100234",
        "category": "Loud Music",
        "area_id": "oak-residency",
        "location": "Oak Residency",
        "description": "Loud music past midnight.",
        "status": "Resolved",
        "created_at": (now - timedelta(days=2)).isoformat(),
        "citizen_email": settings.CITIZEN_EMAIL,
        "supporting": "Two nearby sensors recorded elevated noise around the reported time.",
        "source": source_label,
    })
