# API reference

Base URL: `http://localhost:8000`. Protected routes need `Authorization: Bearer <token>`. Request and response schemas are at `/docs` while the backend runs.

| Method | Path | Access |
| :--- | :--- | :--- |
| POST | `/api/auth/register` | public |
| POST | `/api/auth/login` | public |
| GET | `/api/auth/me` | any signed-in user |
| GET | `/api/public/areas` | public |
| GET | `/api/public/map` | public |
| GET | `/api/public/areas/{area_id}` | public |
| GET | `/api/public/compare` | public |
| GET | `/api/citizen/dashboard` | citizen, admin, authority |
| POST | `/api/citizen/saved-areas` | citizen, admin, authority |
| DELETE | `/api/citizen/saved-areas/{area_id}` | citizen, admin, authority |
| POST | `/api/complaints` | any signed-in user |
| GET | `/api/citizen/complaints` | any signed-in user |
| GET | `/api/authority/command-center` | authority, admin |
| GET | `/api/authority/alerts` | authority, admin |
| GET | `/api/authority/alerts/{alert_id}` | authority, admin |
| POST | `/api/authority/alerts/{alert_id}/action` | authority, admin |
| GET | `/api/authority/complaints` | authority, admin |
| GET | `/api/ai/insights` | authority, admin |
| POST | `/api/authority/complaints/{cid}/advance` | authority, admin |
| GET | `/api/admin/system-health` | admin |
| GET | `/api/admin/sensors` | admin |
| GET | `/api/admin/sensors/{sid}` | admin |
| GET | `/api/admin/users` | admin |
| GET | `/api/admin/zones` | admin |
| POST | `/api/admin/demo/{action}` | admin |
| WebSocket | `/api/ws/telemetry` | public |
