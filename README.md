<div align="center">

# VayuNaad

**Where Air Meets Sound.** An urban noise and air-quality monitoring platform for citizens and enforcement authorities.

![CI](https://github.com/kailas00/vayunaad/actions/workflows/ci.yml/badge.svg)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)
![Python](https://img.shields.io/badge/Python-3.10%2B-blue.svg)
![React](https://img.shields.io/badge/React-19-61dafb.svg)
![FastAPI](https://img.shields.io/badge/FastAPI-0.110-009688.svg)

</div>

*Vayu* means air and *Naad* means sound. Noise rules exist in India, but monitoring is sparse and enforcement usually starts only after someone complains. VayuNaad shows how a dense network of low-cost sensors on streetlights could find hotspots, back up complaints with readings, and tell officers where to look first.

This is a **hackathon prototype**. The web platform works end to end; the sensors are simulated.

## Screenshots

**Public live map.** Anyone can see how loud and how clean each monitored area is.

![Public live map](docs/screenshots/public-map.png)

**Authority command centre.** A prioritised alert queue with the likely noise source.

![Authority command centre](docs/screenshots/authority-command-center.jpg)

**Alert detail.** Why an alert was raised, with corroborating sensors and the response workflow.

![Alert detail](docs/screenshots/authority-alert-detail.jpg)

**Admin scenario controller.** Trigger simulated events such as amplified music, construction or a PM2.5 spike to demo the full flow.

![Admin scenario controller](docs/screenshots/admin-scenario-controller.jpg)

## What is implemented

| Area | In this repository | Not yet built (see [design](docs/DESIGN.md)) |
| :--- | :--- | :--- |
| Sensors | 14 simulated nodes across 7 sample zones, updated every 3 seconds | ESP32-S3 hardware, microphones, PM sensors, LoRaWAN |
| Intelligence | Rule-based thresholds, priority scoring and fixed false-alarm estimates | Sound classification model, trained prioritisation, generated summaries |
| Events | Triggered on demand from the admin scenario controller | Detection from real audio |
| Storage | In memory by default, MongoDB optional | Time-series storage and retention |
| Updates | Dashboards poll the REST API; a WebSocket telemetry stream is available | Dashboards driven by the WebSocket stream |

Labels such as "AI confidence" in the interface are produced by these rules or by simulated values, not by a trained model.

## Features

**Public and citizens**
- Map of monitored zones with plain-language status colours
- Zone history and side-by-side area comparison
- Complaint filing with a nearby-sensor check, and status tracking
- Saved areas
- English, Tamil and Hindi, with light and dark themes

**Authorities**
- Command centre with a prioritised alert queue
- Alert detail with the reasons it was raised and nearby sensor readings
- Workflow: Detected → Acknowledged → Under Verification → Action Taken → Resolved
- Complaint queue

**Administrators**
- Sensor health, calibration status, zones and users
- Scenario controller: amplified music, construction, traffic, siren, firecrackers, industrial generator, PM2.5 spike, sensor offline and more

## Architecture

```mermaid
flowchart LR
    UI["React web app"] -->|REST + JWT| API["FastAPI"]
    SIM["Telemetry simulator"] --> DB[("In-memory store<br/>or MongoDB")]
    API <--> DB
    API --> RULES["Rule engine<br/>thresholds and priority"]
    SIM --> WS["WebSocket<br/>/api/ws/telemetry"]
```

## Quick start

**Requirements:** Python 3.10+, Node.js 18+, and Yarn (`corepack enable`). MongoDB is optional.

```bash
git clone https://github.com/kailas00/vayunaad.git
cd vayunaad
```

Install once:

```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate    macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
cd ../frontend
yarn install
cd ..
```

Run (in the terminal where the virtual environment is active):

| Windows | macOS / Linux |
| :--- | :--- |
| `.\start-all.bat` | `bash start-all.sh` |

| Service | URL |
| :--- | :--- |
| Web app | http://localhost:3000 |
| API | http://localhost:8000 |
| Interactive API docs | http://localhost:8000/docs |

To run one side only, use `start-backend` or `start-frontend`.

### Demo accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| Administrator | `admin@vayunaad.in` | `Admin@123` |
| Authority | `authority@vayunaad.gov` | `Authority@123` |
| Citizen | `citizen@vayunaad.in` | `Citizen@123` |

The login page also has one-click buttons for each role. These accounts are for local demos only; see [SECURITY.md](SECURITY.md) before deploying.

**Try it:** sign in as administrator, open **Event Trigger Controller**, trigger *Loud Music*, then open the authority command centre and work the alert through to Resolved.

## Configuration

The start scripts create each `.env` from its `.env.example`.

| Variable | File | Default | Purpose |
| :--- | :--- | :--- | :--- |
| `JWT_SECRET` | `backend/.env` | development value | Signs login tokens. **Change it for any deployment.** |
| `MONGODB_URI` | `backend/.env` | empty | Leave empty for the in-memory store |
| `DATABASE_NAME` | `backend/.env` | `vayunaad` | MongoDB database |
| `CORS_ORIGINS` | `backend/.env` | localhost:3000 | Allowed web origins, comma separated |
| `TELEMETRY_INTERVAL_SEC` | `backend/.env` | `3` | Simulator tick |
| `REACT_APP_BACKEND_URL` | `frontend/.env` | `http://localhost:8000` | API address |

The in-memory store resets whenever the backend restarts. If MongoDB is configured but unreachable, the backend logs a warning and falls back to memory.

## Project structure

```
backend/
  app/
    core/        settings, password hashing, JWT
    db/          database adapter, in-memory store, seed data
    models/      request schemas
    routes/      auth, public, citizen, authority, admin, websocket
    services/    rule engine, telemetry simulator, websocket manager
  tests/         API and rule tests
frontend/src/
  components/    shared UI
  context/       auth, theme, language
  pages/         public, citizen, authority, admin
docs/            system design and API reference
```

## Documentation

- [API reference](docs/API.md)
- [System design](docs/DESIGN.md): hardware, network, AI pipeline, data model, costs
- [Known limitations and roadmap](docs/ROADMAP.md)
- [Contributing](CONTRIBUTING.md)

## Tests

```bash
cd backend
pip install -r requirements-dev.txt
pytest
```

## Contributing

Contributions are welcome, especially on real sensor integration, sound classification and persistent storage. Start with [CONTRIBUTING.md](CONTRIBUTING.md) and the [roadmap](docs/ROADMAP.md).

## License

[MIT](LICENSE)
