<!--
Delivery copy for https://github.com/sdemitre/Manhattan-Sentinel
Cursor cannot push to that repository. Paste everything below this comment
over README.md in Manhattan-Sentinel.
-->

# Symptom Reporting NYC

A lightweight, privacy-first web app for collecting structured symptom reports by Manhattan ZIP code and surfacing live suspected clusters for public health review.

**Repository:** [sdemitre/Manhattan-Sentinel](https://github.com/sdemitre/Manhattan-Sentinel)

## Overview

Symptom Reporting NYC is a static frontend prototype for clinical-style surveillance intake. Users submit ZIP-based symptom reports; the dashboard aggregates counts, highlights exposure context, and flags suspected clusters when the same symptom appears **three or more times in the same ZIP within seven days**.

No backend or account system is required. Reports persist in the browser via `localStorage`.

## Features

### Rapid intake form

- Manhattan ZIP code selector (**38 ZIPs**, `10001`–`10040` in the current list)
- Multi-select symptom checklist (**42 symptoms** across clinical, respiratory, neurological, and mental-health signs)
- Timing method: symptom onset date **or** days symptomatic
- Age range, preferred language, and pre-existing condition
- Exposure context plus optional environmental toxin checklist and free-text exposure details
- Contact-with-similar-symptoms question
- Emergency-room style screening: urgent concerns, travel, COVID exposure, pregnancy, immunocompromised status, allergies, medications, and temperature
- Optional notes field

### Surveillance dashboard

- Metrics for total reports, active clusters, and monitored ZIPs
- Top symptom volume bars
- 7-day report trend chart
- Live signal cards for cluster watch, exposure review, and intake trend
- Aggregates by symptom and by ZIP
- Recent reports list with urgent and exposure badges

### Map and alert views

- Leaflet map of NYC / Manhattan neighborhoods (OpenStreetMap tiles)
- Suspected cluster alerts (same symptom + ZIP, ≥3 reports in 7 days)
- Featured ZIP alert grid with severity cues: **no activity** (0), **elevated** (1), **critical** (≥2)

### Privacy-first design

- No names, addresses, or other direct identifiers in the form
- Data stays in the local browser (`manhattan-symptom-reports-v1`)
- Prototype only — production use still needs privacy and compliance review

## Tech stack

| Layer | Technology |
| --- | --- |
| Structure | HTML5 (`index.html`) |
| Styling | CSS (`styles.css`) |
| Logic | Vanilla JavaScript (`app.js`) |
| Maps | [Leaflet](https://leafletjs.com/) + OpenStreetMap |
| Storage | Browser `localStorage` |
| Hosting model | Static files only |

## Project structure

```text
Manhattan-Sentinel/
├── index.html    # Intake form + surveillance UI
├── app.js        # Report model, aggregation, charts, maps, persistence
├── styles.css    # NYC-themed clinical dashboard styling
├── PRD.md        # Product requirements
└── README.md     # This file
```

## Run locally

Requirements: a modern browser and Python 3 (or any static file server).

```bash
git clone https://github.com/sdemitre/Manhattan-Sentinel.git
cd Manhattan-Sentinel
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000).

You can also open `index.html` directly, but serving over HTTP is recommended so map tiles and browser APIs behave consistently.

## How to use

1. Choose a Manhattan ZIP code.
2. Select one or more symptoms.
3. Set timing (onset date or days symptomatic).
4. Complete age, exposure, condition, language, and contact fields.
5. Optionally complete ER screening and notes.
6. Click **Save report**.
7. Review the dashboard metrics, cluster alerts, maps, and recent activity.

Clearing site data for the origin removes saved reports.

## Cluster detection logic

For reports from the last **7 days**:

1. Group by `ZIP + symptom`.
2. Treat a group as a **suspected cluster** when it has **3 or more** reports.
3. Surface clusters in the live alerts list and active-cluster metric.

Featured ZIP alert cells use simple volume thresholds:

| Reports in ZIP | Severity |
| --- | --- |
| 0 | No activity |
| 1 | Elevated |
| ≥2 | Critical |

## Data model (local)

Each saved report includes approximately:

- `id`, `zipCode`, `timestamp`
- `symptoms[]`, timing fields (`timingMode`, `onsetDate` or `durationDays`)
- `ageRange`, `precondition`, `exposure`, `toxins[]`, `exposureDetails`
- `contactWithSimilar`, `notes`
- `screening` object (urgent flags, travel, COVID exposure, pregnancy, immuno, allergies, medications, temperature)

Storage key: `manhattan-symptom-reports-v1`

## Product docs

See [`PRD.md`](./PRD.md) for goals, users, scope, acceptance criteria, and planned enhancements (server persistence, real ZIP boundaries, export, richer analytics).

A fuller delivery draft also lives in this workspace at [`docs/symptom-reporting-nyc-PRD.md`](./symptom-reporting-nyc-PRD.md) for paste into `Manhattan-Sentinel/PRD.md`.

## Disclaimer

This application is a **demo / prototype** for public-health workflow exploration. It is **not** a medical device, does **not** provide diagnosis or treatment advice, and should **not** be used as a substitute for emergency or clinical care. If someone may be experiencing a medical emergency, call local emergency services.

## License

No license file is currently published in this repository. Add one before redistributing if needed.
