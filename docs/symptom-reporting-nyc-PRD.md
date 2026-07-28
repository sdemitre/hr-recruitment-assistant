<!--
Delivery copy for https://github.com/sdemitre/Manhattan-Sentinel
Cursor cannot push to that repository. Paste everything below this comment
over PRD.md in Manhattan-Sentinel.
-->

# Product Requirements Document (PRD)

**Product:** Symptom Reporting NYC  
**Also known as:** Manhattan Sentinel  
**Document status:** Draft for stakeholder review  
**Version:** 1.1  
**Last updated:** 2026-07-28  
**Source application:** [sdemitre/Manhattan-Sentinel](https://github.com/sdemitre/Manhattan-Sentinel)  
**Note on naming:** The product is branded **Symptom Reporting NYC**. The live implementation repository is `Manhattan-Sentinel`. A GitHub path named `Symptom-Reporting-NYC` is not currently published under this owner.

---

## 1. Executive summary

Symptom Reporting NYC is a privacy-first, static web prototype for ZIP-level symptom surveillance in Manhattan. Residents or intake staff submit structured symptom reports; a clinical-style dashboard aggregates volume, highlights exposure context, and flags **suspected clusters** when the same symptom appears three or more times in the same ZIP within seven days.

The product is intentionally lightweight: HTML/CSS/vanilla JavaScript, Leaflet maps, and browser `localStorage`. It is a **demo / workflow exploration tool**, not a medical device and not a substitute for emergency or clinical care.

---

## 2. Problem statement

Public health and clinic teams need a low-friction way to:

1. Capture structured symptom and exposure signals without collecting unnecessary identifiers.
2. See emerging geographic patterns quickly (ZIP + symptom).
3. Review urgent screening flags alongside volume trends.

Existing EHR and surveillance systems are often heavy, credentialed, and slow to stand up for training, demos, or field pilots. Symptom Reporting NYC fills that gap with a runnable static prototype that demonstrates intake → aggregation → alert review in one page.

---

## 3. Goals and non-goals

### 3.1 Goals

| ID | Goal | Success signal |
| --- | --- | --- |
| G1 | Enable rapid Manhattan ZIP-based symptom intake | User can submit a valid report in under 2 minutes |
| G2 | Surface suspected clusters for operational review | Clusters (≥3 reports, same ZIP + symptom, 7 days) appear in live alerts |
| G3 | Keep direct personal identifiers out of the form | No name, address, DOB, phone, or email fields |
| G4 | Present an NYC-themed clinical surveillance UI | Dashboard shows metrics, charts, map, alerts, and recent activity |
| G5 | Run without a backend for prototype use | Works via static hosting or `python3 -m http.server` |

### 3.2 Non-goals (current release)

- Diagnosis, triage scoring that routes care, or treatment recommendations
- HIPAA/BAA-ready production compliance claims
- Multi-borough or citywide official ZIP boundary GIS
- User accounts, roles, or multi-tenant auth
- Server-side persistence, audit logs, or inter-agency data exchange
- Real-time push notifications to DOHMH or hospitals

---

## 4. Users and jobs to be done

### 4.1 Primary users

| Persona | Job to be done |
| --- | --- |
| **Public health analyst** | Monitor ZIP/symptom clusters and exposure context during a demo or tabletop exercise |
| **Clinic / field intake staff** | Capture structured symptom reports without logging into a full EHR |
| **Product / program stakeholder** | Review alert trends and ZIP activity to evaluate the surveillance workflow concept |

### 4.2 Secondary users

| Persona | Job to be done |
| --- | --- |
| **Community health worker** | Submit reports on behalf of residents using preferred language and exposure context |
| **Engineering / student teammate** | Extend the static prototype (maps, storage, analytics) for a next iteration |

---

## 5. Product scope

### 5.1 In scope (current product)

- Single-page static app: intake form + surveillance dashboard + maps
- Manhattan ZIP selector (38 ZIPs: `10001`–`10040` as implemented)
- Multi-select symptom checklist (42 symptoms across clinical, respiratory, neurological, and mental-health signs)
- Timing via onset date **or** days symptomatic
- Demographics/context: age range, preferred language, pre-existing condition
- Exposure context, optional environmental toxin checklist, free-text exposure details
- Contact-with-similar-symptoms question
- ER-style screening block (urgent concerns, travel, COVID exposure, pregnancy, immunocompromised status, allergies, medications, temperature)
- Optional notes
- Dashboard metrics, charts, live signals, aggregates, recent reports
- Leaflet NYC/Manhattan neighborhood maps
- Suspected cluster alerts and featured ZIP severity grid
- Local persistence via `localStorage` (`manhattan-symptom-reports-v1`)

### 5.2 Out of scope (future)

- Authenticated multi-user backend
- Official GeoJSON ZIP polygons and choropleth heatmaps
- Export (CSV/PDF), shareable alert digests, email/SMS
- Full UI localization beyond a language preference field
- Integration with NYC Open Data, Syndromic Surveillance, or EHR APIs

---

## 6. User flows

### 6.1 Submit a symptom report

1. Open the app (static host or local server).
2. Choose Manhattan ZIP.
3. Select one or more symptoms (required).
4. Choose timing method and complete onset date or duration days.
5. Complete age range, pre-existing condition, exposure, language, and contact fields.
6. Optionally complete toxin checklist, exposure details, ER screening, and notes.
7. Click **Save report**.
8. App validates at least one symptom, persists to `localStorage`, refreshes dashboard, and resets the form.

### 6.2 Review surveillance dashboard

1. View total reports, active clusters, and monitored ZIP counts.
2. Inspect top symptom volume bars and 7-day intake trend.
3. Read live signal cards (cluster watch, exposure review, intake trend).
4. Review suspected cluster list, symptom/ZIP aggregates, and recent reports (urgent / exposure badges).

### 6.3 Explore geography

1. View Leaflet neighborhood markers (hero + main map).
2. Review featured ZIP alert cells (severity by report volume).
3. Click a featured ZIP cell to open ZIP detail (counts, top symptoms, screening summary).

---

## 7. Functional requirements

### 7.1 Intake form

| ID | Requirement | Priority |
| --- | --- | --- |
| F-I1 | Provide Manhattan ZIP dropdown with the implemented ZIP list | Must |
| F-I2 | Allow multi-select of symptoms from the full checklist | Must |
| F-I3 | Require at least one symptom before save | Must |
| F-I4 | Support timing modes: onset date **or** days symptomatic (1–14), with conditional required fields | Must |
| F-I5 | Capture age range, pre-existing condition, preferred language, exposure context, contact-with-similar | Must |
| F-I6 | Allow multi-select environmental toxins and free-text exposure details | Should |
| F-I7 | Capture ER-style screening: urgent concerns, travel, COVID exposure, pregnancy, immuno, allergies, medications, temperature | Should |
| F-I8 | Allow optional free-text notes | Should |
| F-I9 | Show clear status messaging on validation failure and successful save | Must |
| F-I10 | Do not collect name, street address, phone, email, or exact DOB | Must |

### 7.2 Surveillance dashboard

| ID | Requirement | Priority |
| --- | --- | --- |
| F-D1 | Show metrics: total reports, active clusters, monitored ZIPs | Must |
| F-D2 | Show top symptom volume chart (top 5) | Must |
| F-D3 | Show 7-day daily report trend chart | Must |
| F-D4 | Show live signal cards for cluster watch, exposure review, and trend direction | Should |
| F-D5 | Aggregate counts by symptom and by ZIP | Must |
| F-D6 | List recent reports (latest 8) with timing, context, urgent badge, and exposure badge | Must |

### 7.3 Clusters and ZIP alerts

| ID | Requirement | Priority |
| --- | --- | --- |
| F-C1 | Detect suspected clusters: same ZIP + symptom, ≥3 reports in rolling 7 days | Must |
| F-C2 | Sort and display clusters in a live alerts list | Must |
| F-C3 | Featured ZIP grid severity: 0 = no activity, 1 = elevated, ≥2 = critical | Must |
| F-C4 | ZIP detail panel with report count, severity, top symptoms, and screening summary | Should |

### 7.4 Maps

| ID | Requirement | Priority |
| --- | --- | --- |
| F-M1 | Render Leaflet + OpenStreetMap views centered on Manhattan | Must |
| F-M2 | Show neighborhood markers/popups on hero and neighborhood maps | Should |

### 7.5 Persistence

| ID | Requirement | Priority |
| --- | --- | --- |
| F-P1 | Persist reports under `manhattan-symptom-reports-v1` in `localStorage` | Must |
| F-P2 | Reload reports on page load and sync across same-origin tabs via `storage` events | Must |
| F-P3 | Assign each report a unique `id` and `timestamp` | Must |

---

## 8. Data model

Each saved report is a JSON object approximately shaped as:

```json
{
  "id": "uuid",
  "zipCode": "10001",
  "timestamp": 1710000000000,
  "symptoms": ["Fever", "Cough"],
  "symptom": "Fever, Cough",
  "timingMode": "onsetDate | durationDays",
  "onsetDate": "2026-07-20",
  "durationDays": 0,
  "ageRange": "30-49",
  "precondition": "Asthma",
  "exposure": "Workplace",
  "toxins": ["Mold"],
  "toxin": "Mold",
  "exposureDetails": "optional free text",
  "contactWithSimilar": "Yes | No | Unknown",
  "notes": "optional free text",
  "screening": {
    "urgent": ["Severe chest pain"],
    "travel": "Yes | No",
    "covidExposure": "Yes | No",
    "pregnant": "Yes | No | ''",
    "immuno": "Yes | No",
    "allergies": "string",
    "medications": "string",
    "temperature": "string"
  }
}
```

**Storage key:** `manhattan-symptom-reports-v1`  
**Lifetime:** Browser-local until the user clears site data for the origin.

---

## 9. Cluster and severity logic

### 9.1 Suspected cluster

For reports with `timestamp` within the last **7 days**:

1. Expand each report’s `symptoms[]`.
2. Group by key `ZIP::symptom`.
3. Mark a group as a **suspected cluster** when `count >= 3`.
4. Surface clusters in the active-cluster metric and live alerts list.

### 9.2 Featured ZIP severity

| Reports in featured ZIP | Severity label |
| --- | --- |
| 0 | No activity |
| 1 | Elevated |
| ≥2 | Critical |

Featured ZIPs in the current prototype: `10001`, `10002`, `10003`, `10010`, `10011`, `10013`, `10016`, `10022`.

---

## 10. Non-functional requirements

| ID | Category | Requirement |
| --- | --- | --- |
| NF1 | Architecture | Static frontend only (HTML/CSS/JS); no required application server |
| NF2 | Dependencies | Leaflet via CDN; OpenStreetMap tiles; no backend API |
| NF3 | Browser support | Modern evergreen browsers (Chrome, Firefox, Safari, Edge) |
| NF4 | Local run | Servable with `python3 -m http.server 8000` (or equivalent static server) |
| NF5 | Privacy posture | Minimize identifiers; data stays in the local browser for the prototype |
| NF6 | Performance | Dashboard re-render after save should feel immediate for hundreds of local reports |
| NF7 | Accessibility | Semantic form labels; map regions expose ARIA labels where implemented |
| NF8 | Safety messaging | Product copy must state this is not emergency care or a medical device |

---

## 11. Privacy, safety, and compliance

### 11.1 Privacy principles (prototype)

- Collect only fields needed for surveillance-style review (ZIP, symptoms, coarse age band, exposure, screening).
- Avoid direct identifiers (name, address, phone, email, exact DOB).
- Keep data client-side in `localStorage` for the prototype.

### 11.2 Explicit disclaimers

- Demo / prototype for public-health **workflow exploration**.
- **Not** a medical device.
- Does **not** provide diagnosis or treatment advice.
- **Not** a substitute for emergency services; call local emergency services when needed.
- Any production deployment requires privacy, security, and compliance review before claiming formal compliance (e.g., HIPAA).

### 11.3 Production gap analysis (known)

| Gap | Why it matters |
| --- | --- |
| Browser-only storage | Data is device-bound, not durable or shareable across teams |
| No auth / audit trail | Cannot attribute or control access |
| Free-text fields | Notes/allergies/meds may contain unintended PHI |
| CDN map tiles | Network dependency and third-party content policy considerations |

---

## 12. UX requirements

- NYC-themed clinical dashboard aesthetic (blue-forward alert palette).
- Clear hero framing: product name, short purpose statement, privacy note.
- Form validation that reveals timing fields only for the selected mode.
- Compact panels for metrics, charts, alerts, aggregates, and recent activity.
- Visual badges for **Urgent** and **Possible exposure** on recent reports.
- Maps should remain readable on desktop; mobile should remain usable for intake (responsive viewport meta already present).

---

## 13. Tech stack

| Layer | Technology |
| --- | --- |
| Structure | HTML5 (`index.html`) |
| Styling | CSS (`styles.css`) |
| Logic | Vanilla JavaScript (`app.js`) |
| Maps | Leaflet + OpenStreetMap |
| Storage | Browser `localStorage` |
| Hosting model | Static files |

### Repository layout (current)

```text
Manhattan-Sentinel/
├── index.html    # Intake form + surveillance UI
├── app.js        # Report model, aggregation, charts, maps, persistence
├── styles.css    # NYC-themed clinical dashboard styling
├── PRD.md        # Product requirements (repository copy)
└── README.md     # Run instructions and feature summary
```

---

## 14. Success metrics

| Metric | Target (prototype evaluation) |
| --- | --- |
| Time to first successful report | ≤ 2 minutes for a first-time user with sample data |
| Cluster detection correctness | Manual test cases where 3 identical ZIP+symptom reports in 7 days create an alert |
| Data retention | Reports survive reload; clearing site data removes them |
| Zero-identifier intake | Checklist audit confirms no direct ID fields |
| Stakeholder comprehension | Reviewers can explain cluster rule and ZIP severity without reading code |

---

## 15. Risks and assumptions

| Risk / assumption | Mitigation |
| --- | --- |
| Users assume the app is clinical decision support | Strong disclaimer copy in UI and docs |
| `localStorage` loss or shared-device leakage | Document clearing data; future auth + server storage |
| Symptom list duplication / UX clutter across checkbox groups | Consolidate checklist in a later UX pass |
| Featured ZIP grid ≠ full Manhattan coverage | Document featured ZIPs; expand grid or use real boundaries later |
| OSM/Leaflet CDN unavailable offline | Bundle assets or document online requirement |

---

## 16. Roadmap / future enhancements

### Phase 2 — Operability

- Server-side persistence and role-based authentication
- Export (CSV/JSON) and shareable alert summaries
- Deduplicate/reorganize symptom taxonomy

### Phase 3 — Geography and analytics

- Real NYC ZIP boundary GeoJSON and choropleth severity
- Richer analytics: exposure patterns, screening heat, age-band breakdowns
- Multi-borough expansion beyond Manhattan

### Phase 4 — Production readiness

- Privacy/compliance review, retention policy, audit logging
- Accessibility audit (WCAG) and multilingual UI
- Optional integrations with official surveillance feeds

---

## 17. Acceptance criteria (current prototype)

The product is accepted for demo use when all of the following are true:

1. A user can save a report with ZIP, ≥1 symptom, timing, age, condition, exposure, language, and contact fields.
2. Saved reports appear in metrics, aggregates, trend chart, and recent list after reload.
3. Three reports with the same ZIP and overlapping symptom within 7 days create a suspected cluster alert.
4. Featured ZIP cells reflect inactive / elevated / critical severity by volume.
5. Leaflet maps render when network access to OSM tiles is available.
6. No direct identifier fields are present in the intake form.
7. README documents how to run locally and states the prototype disclaimer.

---

## 18. Open questions

1. Should preferred language drive UI localization in Phase 2, or remain a data field only?
2. Should cluster thresholds be configurable (e.g., ≥5 reports / 3 days) for tabletop exercises?
3. Is Manhattan-only scope intentional for the next release, or should Brooklyn/Queens ZIPs be added immediately?
4. Which organization owns privacy review if this moves beyond a classroom/demo prototype?

---

## 19. Document history

| Version | Date | Change |
| --- | --- | --- |
| 1.0 | Prior | Initial short PRD in `Manhattan-Sentinel/PRD.md` |
| 1.1 | 2026-07-28 | Expanded PRD aligned to implemented features (screening, toxins, Leaflet maps, cluster rules, privacy gaps, roadmap) |

---

## Appendix A — Symptom inventory (implemented)

Abdominal pain, Anxiety, Bleeding, Blurred vision, Chest pain, Chills, Confusion, Cough, Depression, Diarrhea, Difficulty speaking, Difficulty walking, Dizziness, Excessive sweating, Eye irritation, Fainting, Fatigue, Fever, Headache, High fever, Itching, Loss of appetite, Loss of smell, Loss of taste, Muscle aches, Nasal congestion, Nausea, Night sweats, Numbness, Palpitations, Rash, Runny nose, Seizure, Shortness of breath, Sneezing, Sore throat, Swelling, Tingling, Unintentional weight loss, Vomiting, Weakness, Wheezing.

## Appendix B — Run locally

```bash
git clone https://github.com/sdemitre/Manhattan-Sentinel.git
cd Manhattan-Sentinel
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000).
