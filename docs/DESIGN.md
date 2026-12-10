# VayuNaad: System Design

*Where Air Meets Sound.* (*Vayu* = air, *Naad* = sound)

> This document describes the **target system**: sensor hardware, network, AI pipeline, data model and economics.
> The code in this repository implements the web platform with simulated sensors and rule-based logic.
> See [What is implemented](../README.md#what-is-implemented) before relying on anything here.

## 1. Abstract

Urban noise and air pollution are growing concerns, particularly in densely populated cities where traffic, honking, construction, loudspeakers, and other sources affect everyday life. Environmental regulations exist in India, but continuous monitoring and effective enforcement remain weak. **VayuNaad** is an AI-enabled urban environmental platform that monitors noise and particulate pollution across residential and sensitive zones (schools, hospitals, care facilities). It uses AI to identify patterns in environmental noise, estimate probable sources, and flag persistent disturbances that need attention from authorities — while giving citizens simple, location-based environmental information to make informed decisions about where to live, study, or work.

**Keywords:** Artificial Intelligence, Noise Pollution, Air Pollution, Environmental Monitoring, Enforcement Support, Smart Cities, Public Awareness.

---

## 2. Origin of the Idea — Why This Project Exists

The idea began from a simple, common observation: **in Indian metropolitan cities, noise pollution is effectively ignored.** Constant honking, loudspeaker use, and high-decibel construction happen in residential areas every day, and the people most harmed by this — **children and elderly residents** — have the least ability to escape or report it. Laws limiting noise already exist in India, but their **enforcement is inconsistent and reactive**: authorities usually act only after a citizen files a complaint, by which point the exposure has already happened repeatedly.

The founding insight: *if a low-cost sensor network could continuously "listen" to a neighborhood's environmental conditions the way official instruments do only occasionally, patterns and hotspots could be identified before harm accumulates — and enforcement resources could be pointed exactly where they're needed, instead of being spread thin reactively.*

From there, the idea grew in three steps: (1) noise monitoring using low-cost microphones on existing streetlight infrastructure, since it already provides power, elevation, and citywide coverage; (2) PM2.5 air-quality monitoring added as a second layer, since the same residents exposed to noise are exposed to particulate pollution, and the same physical node can carry both sensors; (3) a public web platform so the data is actually *used* — by citizens deciding where to live, and by authorities deciding where to act.

---

## 3. The Problem Statement

- Urban residents are continuously exposed to traffic noise, horn use, construction activity, and amplified/loudspeaker sound.
- Regulatory noise limits exist in India but monitoring is spatially sparse — a few official stations cannot represent an entire city.
- Complaints are **reactive**: a citizen typically reports a problem only after prolonged exposure, with no continuous evidence of when/where the problem recurs.
- Enforcement teams have no efficient way to know **where to patrol** — today it depends entirely on someone noticing, complaining, and an officer being dispatched blind.
- Children, elderly people, patients, and students in hospitals/schools/old-age homes are disproportionately affected by noise-linked health issues, yet these zones aren't specially or continuously monitored today.
- Residents have no easy way to know the particulate exposure of a neighborhood before choosing to live, work, or send children to school there.

**The gap this project fills:** a dense, low-cost, continuously-running monitoring layer around residential and sensitive areas, combining objective measurement, spatial context, historical trends, and source classification — feeding both citizens and enforcement authorities.

---

## 4. Who This Is For (Target Audience & Buyers)

| User / stakeholder | Who they are | What they get / why they'd pay |
|---|---|---|
| **Residents / citizens** | People living in or considering moving to a monitored area | Understand current & historical noise/air conditions; compare areas; report problems; track complaint status |
| **Parents / caregivers** | Families evaluating schools, hospitals, or old-age homes | Environmental conditions around sensitive facilities |
| **Municipal corporations (primary buyer)** | City government / Smart City program office | Fewer wasted patrol trips (officers know where to actually go), stronger compliance evidence, better use of limited enforcement staff |
| **Police / designated noise-enforcement authorities** | District Magistrates, Police Commissioners/SPs/DySPs — the legally defined enforcement authorities under India's Noise Rules | A prioritized, evidence-backed list of where to send patrols/verification, instead of acting blind on raw complaints |
| **State Pollution Control Boards / CPCB** | Technical monitoring bodies | Extended monitoring reach without funding their own capital-heavy Class-1 station network |
| **Real estate developers & property platforms** | Companies listing residential property | License the data feed or sell a "verified quiet/clean neighbourhood" badge — a genuine marketing differentiator |
| **Schools & hospitals** | Institutions with duty-of-care obligations | Compliance evidence, campus wellness reporting, possible CSR/grant eligibility |
| **System administrators / municipal IT** | Whoever runs the network day-to-day | Sensor health, calibration status, uptime, zone configuration |
| **Urban planners (long-term)** | City planning / Smart City departments | Aggregate exposure data for planning decisions |

**Deployment geography:** metropolitan and urban India, specifically zoned **residential areas** and **sensitive zones**. Industrial and commercial zones are explicitly **out of scope** — they already carry higher legal noise tolerances and a different enforcement model, so they add complexity without serving this project's core purpose.

---

## 5. What VayuNaad Is — and Is Not

**IS:** a dense environmental **screening** network; a **hotspot detection** system; a **source-classification and prioritization** system; a **citizen information platform**; a **decision-support system** for authorities.

**Is NOT:** a replacement for certified regulatory sound-level meters; a system that can prove exactly who/which house caused a noise; a device that computes the official AQI from one PM2.5 sensor; a system that records private conversations; an automatic fine-issuing mechanism; a medical tool that declares a neighborhood "healthy."

**The one sentence that must never be violated anywhere in the system:** *the network detects, classifies, and prioritizes — a human, authorized officer with certified equipment verifies before any enforcement action.*

---

## 6. Regulatory & Measurement Basis (India)

Daytime = 06:00–22:00, nighttime = 22:00–06:00.

| Zone | Day limit | Night limit |
|---|---|---|
| Industrial | 75 dB(A) Leq | 70 dB(A) Leq |
| Commercial | 65 dB(A) Leq | 55 dB(A) Leq |
| **Residential** | **55 dB(A) Leq** | **45 dB(A) Leq** |
| **Silence Zone** | **50 dB(A) Leq** | **40 dB(A) Leq** |

**Silence zones** are government-declared and can extend at least 100 m around hospitals, educational institutions, and courts. **Enforcement authority is legally defined** (District Magistrates, Police Commissioners, designated police officers), which means VayuNaad's alert-routing target is a real, legally grounded workflow, not an invented one.

**Important rule:** the legal threshold applied to any reading is always the threshold of the **zone where the sensor sits** — the exposure point — never the zone the sound originally came from. Regulation protects the listener, not the source, so a sound drifting in from a nearby commercial street is still judged by the residential limit if that's where it's being heard.

---

## 7. System Architecture Overview

Five layers: **sensing → edge processing → wireless communication → central analytics → user/authority interfaces.**

```mermaid
flowchart TB
    subgraph Sensing["1. Sensing Layer"]
        A1[Streetlight-mounted Sensor Node]
    end
    subgraph Edge["2. Edge Processing - on the node itself"]
        B1[A-weighting + DSP]
        B2[Noise statistics: LAeq, Lmax, L10, L90]
        B3[Worker 1 - Perception AI: sound classification]
    end
    subgraph Comm["3. Wireless Communication Layer"]
        C1[LoRaWAN radio -to- Shared Gateway]
    end
    subgraph Central["4. Central Analytics"]
        D1[(Database)]
        D2[Worker 2 - Reasoning AI: threshold + persistence check]
        D3[Worker 3 - Learned Prioritization: priority score]
        D4[Worker 4 - Generative AI: plain-English insight text]
    end
    subgraph UI["5. Interfaces"]
        E1[Citizen Web App]
        E2[Authority Command Center]
        E3[Admin System Console]
    end

    A1 --> B1 --> B2 --> B3 --> C1 --> D1
    D1 --> D2 --> D3 --> D4
    D4 --> E1
    D4 --> E2
    D1 --> E3
```

**Core architectural decision:** low-cost nodes give **high spatial coverage**; certified Class-1 instruments remain the **verification layer**, used only when an authority needs legally valid evidence. This hybrid model is what makes cheap sensors defensible instead of legally risky.

---

## 8. AI Architecture — The Four-Worker Model

Think of the AI as four workers on an assembly line, each adding something smarter to what the last one produced.

**Worker 1 — "What sound is this?" (Perception AI).** Instead of training a sound-recognition model from zero — which needs a huge labeled dataset you don't have time to build — use **YAMNet**, a free, pretrained model from Google that already recognizes 521 everyday sound types (car, truck, siren, jackhammer, drilling, music, dog bark, speech, rain). Feed it your recorded audio; it returns probabilities. Map the relevant ones into your five categories: Traffic, Horn, Construction, Amplified Music, Siren. *(Optional stretch goal: fine-tune a small extra layer on 30–60 minutes of your own local street recordings per category — this is called transfer learning, and it's realistic in a few days, not months.)*

**Worker 2 — "Does this actually matter?" (Reasoning AI).** A rule-checker: is this louder than the zone/time legal limit, and has it lasted long enough to count as persistent rather than a passing vehicle? This is an **expert system** — a genuine, textbook category of AI, not deep learning, and it's fine to say so plainly.

**Worker 3 — "How urgent is this?" (Learned Prioritization).** Instead of hand-picking weights for the priority score, train a small real model (logistic regression or a decision tree — trains in minutes on a laptop) on constructed example events. This is genuinely trained and explainable — you can inspect which factors it weighs most.

**Worker 4 — "Explain it in plain English" (Generative AI).** This produces the kind of text the web dashboard shows — *"AI Insight: Unusual noise activity detected,"* *"Repeated high-noise events during nighttime."* You hand a language model the structured facts (zone, time, sound type, duration, corroboration count) and it writes the sentence. Cheap, real, and matches the interface.

```
Audio captured
      ↓
[Worker 1] Perception AI (YAMNet, pretrained) — "what sound is this?"
      ↓
[Worker 2] Reasoning AI — "does it break the rule for this zone/time?"
      ↓
[Worker 3] Learned Prioritization (small trained model) — "how urgent?"
      ↓
[Worker 4] Generative AI — "explain it in one sentence for the screen"
      ↓
Shown on the web app as: "AI Insight", "AI Confidence", "AI Priority"
```

---

## 9. Sensor Node Hardware — Fixed Component List with Rates

The node needs to physically capture sound and PM2.5, process them locally, and send only the *results* — never raw audio — over the wireless link.

```mermaid
flowchart TB
    SL[Streetlight Pole] --> BR[Vibration-isolating mounting bracket]
    BR --> MIC[Microphone behind rain-hood + wind screen]
    BR --> AQ[PM2.5 sensor with protected air inlet]
    MIC --> EL[ESP32-S3: DSP + Worker 1 AI]
    AQ --> EL
    EL --> RADIO[LoRa radio module]
    RADIO -->|wireless, no cable| GW((Shared Gateway))
    BAT[Battery + charge controller] --> EL
    PWR[Streetlight circuit - night only] --> BAT
```

### 9.1 Prototype node (build 3 of these)

| Part | Purpose | Price (₹) |
|---|---|---|
| ESP32-S3 dev board | Brain — reads sensors, runs DSP + Worker 1 | 600–900 |
| INMP441 MEMS microphone | Captures sound | 350–400 |
| Sensirion SPS30 | PM2.5/PM10 (a genuinely industrial-grade part, already used in real commercial air-quality products) | 3,300–3,600 |
| RAK3172-class LoRa module | Wireless link to gateway | 900–1,300 |
| DHT22 temperature/humidity sensor | Weather correction/context | 150–250 |
| Small rechargeable battery + charge controller | Fixes the daytime power gap | 500–800 |
| Basic weatherproof enclosure + wind/rain screen | Protects electronics, lets sound through | 500–1,000 |
| Wiring, mounting hardware, misc | — | 300–500 |
| **Total per prototype node** | | **≈ ₹6,600 – ₹8,750** |

Plus one basic demo gateway: ₹8,000–15,000.

### 9.2 Commercial-grade node (real municipal pilot)

| Part | Upgrade | Price (₹) |
|---|---|---|
| Measurement-grade MEMS mic (Infineon IM69D130-class) | Flatter, more accurate frequency response | 800–1,200 |
| SPS30 | Same part — already industrial-grade | 3,300–3,600 |
| RAK4630 / SX1262-based LoRa module | Better range, lower power | 1,200–1,800 |
| ESP32-S3 + custom PCB | More reliable/compact than a hobby dev board | 700–1,200 |
| IP66 enclosure + hydrophobic acoustic membrane | Same waterproof-vent tech used in real outdoor sound meters | 2,500–4,000 |
| Vibration-isolating bracket | Stops pole vibration/hum contaminating the mic | 600–1,000 |
| Larger battery + optional solar trickle-charge | More reliable power buffer | 1,500–2,500 |
| Tamper switch + misc | | 500–800 |
| **Total per commercial node** | | **≈ ₹11,100 – ₹16,100** |

**Shared LoRaWAN gateway (real deployment):** ₹25,000–45,000, each one serving **100–300 nodes**.

**Reference-grade instrument (verification layer only, not deployed at every node):** ~₹25,000 (handheld Class-1) up to ~₹4.5 lakh (professional station) — a city needs a small handful of these, not one per sensor.

---

## 10. Wireless Communication — Node to Gateway, No Cables

Every node has a small built-in radio chip and talks **wirelessly** to one shared gateway box — there is **zero cable between any two sensor nodes.**

```
Node A  \
Node B   \
Node C ---→ (radio waves, no cable) → Gateway → (single cable/SIM) → Internet → Server
Node D   /
Node E  /
```

This is a **star topology**: many nodes, one hub, no wiring between the spokes — the same basic pattern already used for smart water meters and smart streetlights in Indian cities.

**Why this is the affordable choice (the part worth explaining clearly):** the expensive part of "going online" is the SIM card / data plan, not the radio chip itself. If every node had its own SIM, you'd pay for hundreds of separate mobile connections. With one shared gateway, you pay for **one internet connection per 100–300 nodes** — like splitting one Wi-Fi bill across a whole building instead of everyone buying their own mobile data.

**Verified India-specific detail:** LoRaWAN in India legally operates on the **865–867 MHz band ("IN865")**, license-free for this use, with transmissions capped at about 1% of airtime per hour per channel. A sensor sending a short reading every few minutes uses only a tiny fraction of that — this exact setup is already proven in India (a documented deployment of 2,000+ similar pollution sensors on this same band reported 98% successful delivery), so this is a working pattern, not a guess.

---

## 11. Mounting — Verified

- **Height:** 3.5–4.5 m on standard 6–9 m poles, consistent across every node, with a documented correction offset to translate that reading into an equivalent ground-level (1.2–1.5 m) reading, established once during calibration.
- **Vibration isolation:** the enclosure sits on a rubber/elastomer isolating bracket, not bolted directly to bare metal — without this, wind-sway and the streetlight's own internal buzz leak into the mic as fake noise.
- **Orientation:** sound opening faces sideways/slightly downward under a small rain-hood — never straight up, where rain and insects collect.
- **Distance from the streetlight's own electronics:** ≥0.5 m to avoid electrical interference and heat.
- **Bracket:** standard band-clamp pole bracket (100–300 mm pole diameter) — the same type already used for traffic cameras and small telecom antennas in Indian cities.
- **Tamper switch:** trips if the enclosure is opened/removed, feeding straight into the admin dashboard's sensor-health status.

---

## 12. Power Supply — Fixed

```
Streetlight circuit (power only from dusk to dawn, in many municipal setups)
        ↓
   Charging circuit
        ↓
Small rechargeable battery (buffer)
        ↓
Powers the node continuously — day and night
```
The battery only needs to bridge the ~10–12 daylight hours, since it's fully recharged again every night. A small, cheap addition that removes the risk of the sensor going dark every morning.

---

## 13. Sensor Spacing — the Calculation, Explained Simply

**The physics in one line:** every time you double the distance from a sound source, it gets about 6 dB quieter — the same sound energy spread over a bigger area.

**The goal:** a sensor should still clearly register a loud event (e.g. a 90 dB loudspeaker) from up to 100 m away, with enough margin above the 45 dB night limit that we trust it's real, not just background noise.

```
Loud event at the source = 90 dB (measured 1 m away)
Each doubling of distance = −6 dB

At 100 m away: 90 − 20·log₁₀(100) = 90 − 40 = 50 dB

50 dB is still 5 dB above the 45 dB night limit — enough margin to trust it's real.
```
So each sensor reliably "hears" a loud event up to **~100 m** away.

**Turning that into spacing:** for two neighboring sensors to both catch the same event (needed for the corroboration rule in §16), their 100 m detection circles need to overlap — which works out to **150–200 m apart** for ordinary residential streets.

**Dense apartment clusters need a different rule.** Sound actually *travels further* along a street between tall buildings (bouncing reduces the "quietening rate" to roughly 3–4 dB per doubling instead of 6) — but three other factors push toward **closer** spacing anyway: (1) walls block sound sideways, so a courtyard or the far side of a block may be unreachable by any street-facing sensor no matter how far sound carries along the street; (2) far more people live in the same footprint (200+ families per block vs. 20 on a low-rise street), so coverage-per-resident needs to be finer; (3) more overlapping simultaneous sounds close together make the AI's classification job harder with a wide-radius sensor.

**Rule for dense areas:** place by building structure instead of distance — one sensor per street-facing block face plus one per internal courtyard, which works out to roughly **60–100 m effective spacing**.

| Area type | Spacing rule | Sensors per km² |
|---|---|---|
| Ordinary residential (houses) | 150–200 m grid | ~30 nodes/km² |
| Dense apartment clusters | One per block face + courtyard (~60–100 m equivalent) | ~75–85 nodes/km² |

*(Presented honestly as an engineering starting estimate to be validated and adjusted with real field measurements during a pilot — not a guaranteed formula.)*

**Priority (denser-coverage) locations regardless of area type:** hospitals, schools, courts (silence zones), old-age homes, apartment clusters, major intersections, construction hotspots, event/religious venues, bus/rail terminals.

---

## 14. Noise Measurement & Event-Detection Logic

A single instantaneous dB spike is meaningless on its own (e.g., an ambulance passing at 88 dB doesn't mean the street is "illegally at 88 dB"). The node calculates **A-weighted environmental metrics** over time windows — **LAeq** (the primary metric compared against legal limits), plus **Lmax, L10, L90** for extra context — distinguishing a **transient event** (seconds), a **persistent elevated period** (sustained minutes), and **repeated exceedance** (recurring over days/weeks).

```mermaid
flowchart TD
    S1[Measure sound continuously] --> S2[Calculate LAeq/Lmax/L10/L90]
    S2 --> S3{Above the zone/time legal threshold?}
    S3 -- No --> S1
    S3 -- Yes --> S4[Estimate duration and persistence]
    S4 --> S5[Worker 1: source classification]
    S5 --> S6[Check neighboring sensors - see Section 16]
    S6 --> S7[Worker 3: compute priority score]
    S7 --> S8{Above the routing threshold?}
    S8 -- No --> S9[Logged only - visible in historical trends]
    S8 -- Yes --> S10[Routed to Authority Command Center]
```

**Rule that never changes:** classification adds context, it never erases a measurement. A legitimate siren is still logged as an acoustic event for the environmental record — it's just scored as low priority because it's short, has an identified legitimate source, and doesn't recur.

---

## 15. Real Audio-Capture Challenges — Built Into the Design

| Real-world problem | What happens if ignored | Where it's fixed |
|---|---|---|
| Wind hitting the mic | Sounds like constant rumble, drowns real events | Rain-hood + filter ignoring very low rumbling frequencies (§11) |
| Birds/insects on the sensor | Random spikes that look like events | 2-sensor corroboration rule (below) — a spike only one sensor sees gets ignored |
| Sound bouncing off buildings | Smears how long an event "looks" like it lasted | Averaged LAeq window instead of one instant peak |
| Multiple sounds at once (traffic + horn + music) | Confuses "what caused this" | Worker 1 gives probabilities for all likely sounds, plus an explicit "unknown/mixed" option |
| Electrical buzz from the streetlight | Constant background contamination | 0.5 m distance rule + vibration-isolating mount (§11) |
| Mic sensitivity drifting with heat/age | Readings become less accurate over months | Scheduled recalibration against a reference meter |
| Auto-leveling clipping real loud peaks | Loses the true peak of a real event | Fixed gain instead of aggressive auto-leveling |

---

## 16. Multi-Sensor Corroboration & Alert Priority — Reconciled

A single sensor can't reliably tell where a sound actually came from — reflections and distance distort a single reading. Given the spacing in §13, the corroboration rule is:

| Sensors confirming an event | Meaning | Effect |
|---|---|---|
| 1 sensor | Could be real, could be local interference | Logged, low confidence |
| **2 sensors (standard case at 150–200 m spacing)** | Reliable confirmation | **Standard bar for a confirmed event** |
| 3+ sensors | Unusually large event, or a denser zone | Bonus confidence boost, not a requirement |

**Full priority formula (Worker 3):** exceedance magnitude + duration + time of day + zone sensitivity + corroboration count + source classification confidence + recurrence at this location. Worked examples:

| Event | dB | Zone | Time | Duration | Source | Sensors confirming | Priority |
|---|---|---|---|---|---|---|---|
| A | 65 dB | Residential | 2:00 PM | 5 sec | Ambulance (91%) | 1 | **Low** |
| B | 62 dB | Residential | 11:45 PM | 30 min | Construction (87%) | 2 | **High** |
| C | 58 dB | Silence Zone | 10:30 PM | 15 min | Amplified music (86%) | 3 | **Very High** |

**Dashboard rule:** the system always reports events as occurring in a **monitoring sector**, never as "House #32 is causing illegal noise" — exact source localization is future scope, requiring precise time-sync and sensor geometry not built into v1.

---

## 17. Air Quality Layer

AQI is a *calculated index* from multiple pollutants — there's no single "AQI sensor." India's National AQI uses eight pollutants (PM10, PM2.5, NO₂, SO₂, CO, O₃, NH₃, Pb). **VayuNaad measures PM2.5** (optionally PM10) plus temperature/humidity for quality-control — and is always described as **"particulate exposure monitoring,"** never "AQI." Adding every gas sensor in v1 would introduce calibration complexity, drift, and cross-sensitivity that would erase the low-cost advantage — full multi-pollutant sensing is explicitly a later-phase upgrade.

---

## 18. Data Model

```mermaid
erDiagram
    ZONE {
        string zone_id PK
        string zone_type "Residential/Commercial/Industrial/Silence"
        float day_limit_db
        float night_limit_db
        polygon boundary
    }
    SENSOR {
        string sensor_id PK
        float latitude
        float longitude
        string zone_id FK
        string monitoring_category "Hospital/School/etc - optional"
        string status "Online/Offline/Maintenance"
        date last_calibration
        bool tamper_flag
    }
    NOISE_READING {
        string reading_id PK
        string sensor_id FK
        datetime timestamp
        float laeq
        float lmax
        float l10
        float l90
    }
    AIR_READING {
        string reading_id PK
        string sensor_id FK
        datetime timestamp
        float pm25
        float pm10
        float temperature
        float humidity
    }
    NOISE_EVENT {
        string event_id PK
        string sensor_id FK
        datetime start_time
        int duration_sec
        string source_class
        float confidence
        int corroborating_sensor_count
        float severity
    }
    ALERT {
        string alert_id PK
        string event_id FK
        float priority_score
        string status "Detected/Acknowledged/Under Verification/Action Taken/Resolved"
        string assigned_authority
        string resolution_notes
    }
    COMPLAINT {
        string complaint_id PK
        string citizen_id FK
        string category
        datetime submitted_at
        string location
        string status
        string linked_sensor_id FK "nullable"
        string linked_event_id FK
    }
    USER {
        string user_id PK
        string role "citizen/authority/admin"
        string name
        string contact
    }

    ZONE ||--o{ SENSOR : contains
    SENSOR ||--o{ NOISE_READING : produces
    SENSOR ||--o{ AIR_READING : produces
    SENSOR ||--o{ NOISE_EVENT : triggers
    NOISE_EVENT ||--o| ALERT : generates
    USER ||--o{ COMPLAINT : submits
    SENSOR ||--o{ COMPLAINT : "corroborates - optional"
    NOISE_EVENT ||--o{ COMPLAINT : "supports"
```

**Complaint fallback:** if `linked_sensor_id` is null (no sensor nearby), the complaint is stored with status "Unverified — no nearby sensor data," and still counts toward recurrence patterns at that location for future prioritization.

---

## 19. Enforcement Workflow

```mermaid
flowchart TD
    A[Sensor detects persistent anomaly] --> B[Neighboring sensor - 2+ - corroborates]
    B --> C[Worker 1 estimates source + confidence]
    C --> D[Worker 2 checks zone/time legal threshold]
    D --> E[Worker 3 generates priority score]
    E --> F[Worker 4 writes plain-English alert summary]
    F --> G[Authority Command Center receives alert]
    G --> H[Officer acknowledges]
    H --> I[Field verification with certified Class-1 instrument]
    I --> J{Confirmed?}
    J -- Yes --> K[Enforcement action / warning / closure]
    J -- No --> L[Alert dismissed - logged for model feedback]
    K --> M[Action recorded - before/after comparison shown]
```

The system **never self-enforces.** It tells an authorized officer *where* attention is most likely useful; the officer performs the legally appropriate verification and decision.

---

## 20. Technology Stack

| Layer | Technology |
|---|---|
| Sensor firmware | C/C++ on ESP32-S3 |
| Node-to-gateway protocol | LoRaWAN (IN865 band, India) |
| Gateway-to-cloud protocol | MQTT (TLS-secured, authenticated) |
| Backend | FastAPI (Python) or Node.js |
| Database | PostgreSQL + TimescaleDB (time-series readings) |
| Perception AI | YAMNet (pretrained), optional fine-tuning on local recordings |
| Prioritization AI | Small trained model — logistic regression / decision tree (scikit-learn) |
| Generative AI (insight text) | LLM API call fed structured event data |
| Mapping | Mapbox or OpenStreetMap |
| Notifications | Email / SMS / API integration |

---

## 21. Privacy & Cybersecurity

- **No raw audio retention or transmission, ever** — only numeric acoustic metrics and event metadata leave the device (this is why classification always happens on-device first).
- Unique device identity per node; TLS-secured communication; authenticated MQTT/HTTPS; encrypted credentials.
- Signed firmware and secure OTA updates.
- Role-based access control (citizen/authority/admin strictly separated).
- Audit logs for all authority/admin actions; sensor tamper detection (§11); data minimization and defined retention periods.

This matters both ethically and legally — India's DPDP Rules (notified November 2025, phased implementation) introduce requirements around responsible digital personal-data handling, directly relevant to an always-on residential microphone network.

---

## 22. Development Roadmap

```mermaid
flowchart LR
    P1[Phase 1: Proof of Concept - 1 calibrated node] --> P2[Phase 2: 3-node pilot]
    P2 --> P3[Phase 3: Field AI validation - real local recordings]
    P3 --> P4[Phase 4: Pilot deployment - 20-100 nodes]
    P4 --> P5[Phase 5: Municipal integration - authority workflows]
    P5 --> P6[Phase 6: Scale - manufacturing, OTA fleet, city-wide analytics]
```

---

## 23. Economic Feasibility — Step by Step

**Step 1 — One commercial-grade node:** ≈ **₹13,500** (middle of the §9.2 range).

**Step 2 — One shared gateway:** ≈ **₹35,000**, serving **200 nodes**.

**Step 3 — Spread the gateway cost across the nodes it serves:**
```
₹35,000 ÷ 200 nodes = ₹175 per node

(This is the part worth explaining clearly: the gateway is a one-time
shared cost, not a per-node cost — like splitting one Wi-Fi bill across
a whole apartment building instead of everyone buying their own mobile
data plan.)
```

**Step 4 — Installation, software, and yearly maintenance:**
```
Installation + mounting hardware per node   ≈ ₹1,500
Cloud server + database (shared, per node)  ≈ ₹300/year
Calibration + maintenance (per node)        ≈ ₹800/year
```

**Step 5 — Total realistic cost per node, year one:**
```
Node hardware:            ₹13,500
Share of gateway cost:       ₹175
Installation:               ₹1,500
Software + maintenance:     ₹1,100
────────────────────────────────
Total (year 1):          ≈ ₹16,275 per node
```

**Step 6 — Realistic 100-node pilot:**
```
100 nodes × ₹16,275              = ₹16,27,500
+ 1 extra gateway (redundancy)   =    ₹35,000
+ contingency/spares (10%)       =  ₹1,62,000
──────────────────────────────────────────────
Total realistic pilot cost       ≈ ₹18–19 lakh
```

### 23.1 Who pays, and why it's worth it

- **Municipal corporation:** today, complaints get slow, blind manual visits. This system tells officers, before they leave the office, which cases are real, urgent, and ongoing — saving the officer time that is the municipality's actual recurring cost, far exceeding the one-time ₹18–19 lakh pilot investment over time.
- **Real estate platforms:** license the data feed or sell a "Verified Quiet Neighbourhood" badge on listings.
- **Schools/hospitals:** compliance evidence + genuine wellness/CSR value.

**Break-even framing:** the honest way to present ROI without inventing a specific revenue figure is cost-avoidance — fewer wasted patrol trips and faster complaint resolution, set against a municipality's existing enforcement/compliance budget, which is typically far larger than a one-time pilot cost of this size.

---

## 24. Key Risks & Mitigations

| Risk | Mitigation |
|---|---|
| Cheap sensor not legally conclusive | Screening layer only; certified reference instrument for enforcement |
| False positives (sirens, traffic, wind, birds) | AI confidence + duration + 2-sensor corroboration (§16) |
| Daytime power loss on switched circuits | Battery buffer, charged nightly (§12) |
| Building reflections / source ambiguity | Report a monitoring sector, never an exact address |
| Sensor drift | Scheduled reference calibration |
| Humidity affecting PM sensor | Humidity logging + quality flags |
| High connectivity cost | Shared LoRaWAN gateway model, not per-node SIM (§10) |
| Privacy concerns | No raw audio, ever — on-device classification only |
| Overclaiming AQI | Labeled "particulate exposure indicator," never "AQI" |
| Automatic-enforcement concerns | Human-authorized verification always required before action |
| No sensor near a complaint | Explicit "unverified" fallback state, still tracked (§18) |

---

## 25. Reference Notes

- Noise Pollution (Regulation and Control) Rules, 2000 — Government of India / India Code.
- CPCB — Noise Pollution Rules, ambient noise monitoring materials, National Air Quality Index methodology.
- Kerala Environment Department — implementation orders for noise rules (state-level enforcement-authority example).
- WPC (Wireless Planning & Coordination, Dept. of Telecommunications) — IN865 LoRaWAN band regulations (865–867 MHz, license-exempt, ~1%/hour duty cycle).
- Commercial environmental-monitoring vendors (Oizom, Kunak) — referenced for hardware/mounting architecture validation.
- India's DPDP (Digital Personal Data Protection) Rules, notified November 2025, phased implementation.
- Google's YAMNet — open, pretrained audio-event classification model (AudioSet-trained, 521 classes).

**Disclaimer:** this is an engineering design reference, not legal advice or a certification statement. Before real deployment, final hardware, calibration procedure, data policy, municipal electrical integration, and enforcement workflow should be validated with the relevant authority and qualified technical professionals.
