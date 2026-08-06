# EcoBin — Smart Waste Management Platform

A digital solution that makes municipal waste management **smarter, more efficient, and environmentally sustainable** by connecting smart bins, citizens, collection crews, and authorities on a single platform.

## What's in this prototype

| File | Purpose |
| --- | --- |
| `index.html` | Marketing / landing page |
| `login.html` | Login, registration, and demo sign-in |
| `dashboard.html` | Main application (all modules) |
| `css/styles.css` | Design system |
| `js/auth.js` | Authentication core (localStorage-based) |
| `js/login.js` | Login / register page logic |
| `js/dashboard.js` | Dashboard data + rendering |

**No server or build tools required.** Open `index.html` in any browser and everything works.

---

## How to run & login

1. Open `index.html`.
2. Click **Login / Sign up**.
3. Sign in with any of these:

| Email | Password | Role |
| --- | --- | --- |
| `demo@ecobin.city` | `demo123` | Citizen (demo) |

Or click **"Continue with demo account"** for one-click access.
You can also **Create an account** (choose Citizen / Crew / Authority role).

4. You land on the **Dashboard** — every sidebar item switches to a new page/section.

> Logging in stores a session in the browser (localStorage). `dashboard.html` refuses access and redirects to `login.html` if no session exists. **Log out** clears the session.

---

## Modules implemented

1. **Smart bin monitoring** — live fill levels, temperature, zone filter, critical/offline counts, overflow alerts.
2. **Route optimization** — dynamic daily route that only visits bins needing service; regenerate button; distance/cost savings.
3. **Waste segregation assistance** — color-coded guides (wet / dry / hazardous / reject) + **AI waste classifier** demo.
4. **Citizen complaint management** — report an issue form + tracked complaint queue.
5. **Recycling reward system** — points wallet, earn rules, redeemable perks.
6. **Real-time monitoring dashboard** — overview with live KPIs, charts, risk table.
7. **Analytics & reporting** — waste composition, cost trend, CSV export.
8. **AI-based waste classification (bonus)** — photo classifier simulation with confidence scores.

---

## Problem Analysis

**Stakeholders & their pain points:**

| Stakeholder | Problem |
| --- | --- |
| Municipal authority | No visibility into bin status → bins overflow or are emptied when empty (wasted fuel, labour). No data for policy. |
| Collection crew | Fixed routes ignore actual demand → long hours, repeated visits. |
| Citizen | No easy channel to report issues; unclear how to segregate; no incentive to recycle. |
| Environment | Overflow, illegal dumping, poor segregation → pollution and higher landfill volumes. |

**Root causes**
- Bins are monitored manually or not at all.
- Routes are static ("every bin, every day") regardless of fill.
- Waste segregation is left to individual knowledge.
- There is no feedback loop or incentive for citizens.

---

## Proposed Solution — EcoBin

Closed-loop system:

```
IoT sensor ──> fill level ──> central platform ──> dynamic route ──> crew collects
    ^                                              │
    └──────── reward points <── verified drop <────┘
```

- **Sense:** low-cost IoT fill sensors on every bin (ultrasonic + temp).
- **Optimize:** a route engine rebuilds collection routes from live data (nearest-neighbour with priority weighting for critical bins).
- **Engage:** citizens report issues, learn segregation (AI classifier), and earn points.
- **Incentivize:** points redeemable for tax discounts, bill credits, vouchers.
- **Decide:** analytics/reporting dashboards for authorities.

**Expected impact:** 30–40% lower collection cost, fewer overflows, higher recycling rate, and stronger citizen participation.

---

## Database Design

The prototype uses `localStorage` for auth. In production, the schema below (relational) maps directly.

**users** — citizens, crew, authorities
| column | type | notes |
| --- | --- | --- |
| id | UUID | PK |
| name | varchar | |
| email | varchar | unique |
| password_hash | varchar | bcrypt |
| role | enum | citizen / crew / authority |
| phone | varchar | |
| address | text | |
| points | int | recycling wallet |
| created_at | timestamp | |

**bins**
| column | type | notes |
| --- | --- | --- |
| id | varchar | e.g. `4-01` |
| zone_id | FK | zones table |
| lat / lng | decimal | location |
| bin_type | enum | wet / dry / mixed |
| capacity_l | int | |
| installed_at | timestamp | |

**bin_readings**
| column | type | notes |
| --- | --- | --- |
| id | bigserial | PK |
| bin_id | FK | |
| fill_percent | int | |
| temperature | int | |
| battery | int | |
| status | enum | online / offline |
| recorded_at | timestamp | index for time series |

**zones**
| column | type | notes |
| --- | --- | --- |
| id | int | PK |
| name | varchar | |
| boundary_geojson | jsonb | |

**collection_routes**
| column | type | notes |
| --- | --- | --- |
| id | UUID | PK |
| truck_id | FK | |
| date | date | |
| distance_km | decimal | |
| optimized | boolean | |
| created_at | timestamp | |

**route_stops** — join: route_id, bin_id, stop_order, planned/actual arrival.

**complaints**
| column | type | notes |
| --- | --- | --- |
| id | UUID | PK |
| user_id | FK | reporter |
| type | enum | |
| lat/lng | decimal | |
| description | text | |
| photo_url | text | |
| status | enum | open / assigned / in_progress / resolved |
| crew_id | FK | assigned crew |
| created_at / resolved_at | timestamp | |

**recycle_drops** — user_id, bin_id, weight_kg, verified_by (crew), points_awarded, dropped_at.

**point_transactions** — user_id, amount, type (earn/redeem), description, created_at.

**predictions** — id, image_url, model_id, class (wet/dry/hazard/reject), confidence, created_at.

Suggested indexes: `bin_readings(bin_id, recorded_at)`, `bins(zone_id)`, `complaints(status)`. Use PostGIS for geo queries; Redis for live fill cache; MQTT for sensor ingest.

---

## 5-Minute Presentation outline

1. **Hook (30s)** — "Every day, trucks visit empty bins while others overflow." Show a real pain point (overflowing bin photo or stat).
2. **Problem (45s)** — cost, pollution, no visibility, no citizen channel. Use the stakeholder table.
3. **Solution demo (2 min)** — live walkthrough: login → overview KPIs → bin monitoring → regenerate route → AI classifier → complaint → rewards → analytics/export.
4. **Database & tech (45s)** — show the schema diagram + sensor → platform → route data flow.
5. **Impact & future (45s)** — quantified savings, roadmap (real IoT via MQTT, real ML model, mobile app, SMS alerts).
6. **Close (15s)** — "EcoBin turns waste data into a cleaner, cheaper, greener city."

**Demo tips**
- Use **demo@ecobin.city / demo123** or the one-click demo button.
- Pre-pick a page to show first (Overview is safest).
- The **"Regenerate route"** button visibly changes the route — great live proof.
- The **AI classifier** buttons make an instant, visual wow-moment.
