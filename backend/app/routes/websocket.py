import json
import logging
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.services.websocket_manager import ws_manager
from app.db.database import db, now_iso

logger = logging.getLogger("vayunaad.routes.ws")
router = APIRouter(tags=["Realtime WebSocket"])


@router.websocket("/ws/telemetry")
@router.websocket("/api/ws/telemetry")
async def websocket_telemetry_endpoint(websocket: WebSocket):
    """
    Real-time bidirectional WebSocket stream for environmental IoT telemetry.
    Transmits live decibel readings, particulate measurements, and alert updates.
    """
    await ws_manager.connect(websocket)
    try:
        # Send initial handshake packet with current system status
        sensors = await db.sensors.find({}).to_list(1000)
        areas = await db.areas.find({}).to_list(100)
        active_alerts = await db.alerts.count_documents({"status": {"$nin": ["Resolved"]}})
        
        initial_packet = {
            "type": "INITIAL_STATE",
            "timestamp": now_iso(),
            "online_sensors": len([s for s in sensors if s.get("status") == "online"]),
            "total_sensors": len(sensors),
            "active_alerts": active_alerts,
            "areas_count": len(areas),
        }
        await websocket.send_text(json.dumps(initial_packet))

        # Listen for any client-side pings or messages
        while True:
            data = await websocket.receive_text()
            try:
                msg = json.loads(data)
                if msg.get("action") == "ping":
                    await websocket.send_text(json.dumps({"type": "PONG", "timestamp": now_iso()}))
            except Exception:
                pass
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)
    except Exception as e:
        logger.debug(f"WebSocket connection terminated: {e}")
        ws_manager.disconnect(websocket)
