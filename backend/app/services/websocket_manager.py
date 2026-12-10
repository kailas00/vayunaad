import json
import logging
from typing import List, Dict, Any
from fastapi import WebSocket

logger = logging.getLogger("vayunaad.ws")


class WebSocketConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        logger.info(f"WebSocket client connected. Active connections: {len(self.active_connections)}")

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
            logger.info(f"WebSocket client disconnected. Active connections: {len(self.active_connections)}")

    async def broadcast(self, message: Dict[str, Any]):
        """Broadcast a JSON message to all currently connected WebSocket clients."""
        if not self.active_connections:
            return
        payload = json.dumps(message)
        dead_connections = []
        for connection in self.active_connections:
            try:
                await connection.send_text(payload)
            except Exception as e:
                logger.debug(f"Failed to send to client ({e}). Marking connection for removal.")
                dead_connections.append(connection)
        for dc in dead_connections:
            self.disconnect(dc)


ws_manager = WebSocketConnectionManager()
