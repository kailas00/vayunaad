import asyncio
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, APIRouter
from starlette.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.db.database import db, seed_users, seed_world
from app.services.telemetry_engine import telemetry_loop
from app.routes.auth import router as auth_router
from app.routes.public import router as public_router
from app.routes.citizen import router as citizen_router
from app.routes.authority import router as authority_router
from app.routes.admin import router as admin_router
from app.routes.websocket import router as ws_router

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("vayunaad")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # 1. Initialize Database (MongoDB or In-Memory)
    logger.info("Initializing VayuNaad Environmental Intelligence Network...")
    await db.connect()
    
    # 2. Seed initial data
    await seed_users()
    await seed_world()
    
    # 3. Launch live telemetry background loop
    telemetry_task = asyncio.create_task(telemetry_loop())
    logger.info("VayuNaad Live Telemetry Engine active.")
    
    yield
    
    # Shutdown handling
    telemetry_task.cancel()
    if db.client:
        db.client.close()
    logger.info("VayuNaad backend shutdown complete.")


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.PROJECT_VERSION,
    description="Backend API and real-time WebSocket telemetry engine for the VayuNaad smart city environmental intelligence platform.",
    lifespan=lifespan
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=settings.CORS_ORIGINS if "*" not in settings.CORS_ORIGINS else ["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# API Root Router with /api prefix
api_router = APIRouter(prefix=settings.API_PREFIX)
api_router.include_router(auth_router)
api_router.include_router(public_router)
api_router.include_router(citizen_router)
api_router.include_router(authority_router)
api_router.include_router(admin_router)

app.include_router(api_router)
app.include_router(ws_router)


@app.get("/")
async def root():
    return {
        "service": "VayuNaad — Urban Environmental Intelligence Network",
        "version": settings.PROJECT_VERSION,
        "status": "operational",
        "database": "MongoDB" if db.is_mongo else "In-Memory Embedded Store (Stand-Alone)",
        "telemetry_stream": "Active (WebSocket + REST)",
    }
