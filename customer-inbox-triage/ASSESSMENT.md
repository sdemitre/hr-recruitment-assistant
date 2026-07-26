# Week 8 Assessment — Customer Inbox Triage Improvements

**Product:** Relay AI — Customer Inbox Triage  
**Repo:** fork of [jimenezatmit/l2assessment](https://github.com/jimenezatmit/l2assessment)

## Testing the baseline

I ran the existing triage logic against the bundled sample messages and README examples. Several failures stood out immediately:

| Message | Old urgency | Expected | Old recommended action |
|---|---|---|---|
| `Database connection lost` | **Low** | High | Restart browser (wrong queue signal) |
| `Server down now` | **Low** | High | Restart browser |
| Long thank-you with many `!` | **High** | Low | FAQ link |
| CSV export feature request | Low | Low | **Ask user to check billing portal** |
| Payment failed + can't access dashboard | **Low** | High | Billing portal only |

Root causes were easy to spot in code: urgency used punctuation/length/time-of-day heuristics; Feature Request reused the Billing template; escalation keyed only on `message.length > 100`.

## Top 3 areas for improvement

### 1. Broken urgency scoring (highest impact) — **implemented**

**Problem:** Production outages like “Database connection lost” were marked Low because short messages were penalized. Praise with exclamation marks was marked High. ALL CAPS *reduced* urgency. Weekend/after-hours lowered urgency even for outages. For Relay AI, wrong priority is the most expensive failure — it delays real incidents and floods agents with false highs.

**Solution:** Replace punctuation/length/clock heuristics with content-aware scoring:
- Critical patterns (production down, DB connection lost, access locked out, security) → High
- Positive-only / feedback language → Low
- Optional customer-reported severity as a light secondary signal
- Escalation based on urgency + critical keywords, not message length

### 2. Incorrect routing / recommendation templates — **implemented**

**Problem:** `Feature Request` mapped to “Ask user to check billing portal.” Recommendations ignored urgency. Escalation only fired for long messages, so short emergencies never escalated.

**Solution:** Category × urgency action matrix with distinct playbooks for Billing, Technical, Feature Request, and General Inquiry, plus `shouldEscalate()` driven by urgency and critical content.

### 3. Weak / inconsistent LLM categorization — **implemented (prompt + parsing)**

**Problem:** The model prompt was a single vague sentence (`Categorize this...`) at temperature `0.7`, with fragile keyword scraping of free-form text. Hybrid messages (billing + access loss) were inconsistent.

**Solution:** Structured system prompt with explicit category definitions, low temperature (`0.1`), JSON output parsing, and hybrid-message guidance (prefer the category that blocks product usage). Mock fallback improved for offline/dev use.

## Why urgency was the primary bet

Relay AI’s SaaS value is helping small teams handle more volume without more headcount. Mis-prioritization directly breaks that promise: outages wait while thank-yous jump the queue. Fixing urgency + routing gives the largest immediate lift for agent efficiency and customer trust.

## New test examples (post-change)

| Message | Urgency | Category (mock) | Escalate | Recommended action (summary) |
|---|---|---|---|---|
| `Database connection lost` | High | Technical Problem | Yes | On-call engineering |
| `Server down now` | High | Technical Problem | Yes | On-call engineering |
| Thank-you / praise with `!` | Low | General Inquiry | No | FAQ / standard info |
| CSV export feature request | Low | Feature Request | No | Product backlog (not billing) |
| Payment failed + can't access dashboard | High | Technical Problem | Yes | Escalate / restore access |
| `What are your business hours?` | Low | General Inquiry | No | FAQ |
| `OUR ENTIRE PRODUCTION SITE IS DOWN` | High | Technical Problem | Yes | On-call engineering |

## How to verify locally

```bash
npm install
npm run test:triage   # deterministic unit checks (no API key)
npm run dev           # optional UI at http://localhost:5173
```
