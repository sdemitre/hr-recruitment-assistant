# Week 8 Assessment — Relay AI Customer Inbox Triage

This branch delivers the Week 8 technical assessment for **Relay AI’s Customer Inbox Triage** app (upstream: [jimenezatmit/l2assessment](https://github.com/jimenezatmit/l2assessment)).

## Where the work lives

All application code, tests, and the written assessment are under:

**[`customer-inbox-triage/`](./customer-inbox-triage/)**

| Artifact | Path |
|---|---|
| Findings + top 3 improvements | [`customer-inbox-triage/ASSESSMENT.md`](./customer-inbox-triage/ASSESSMENT.md) |
| Improved urgency scorer | [`customer-inbox-triage/src/utils/urgencyScorer.js`](./customer-inbox-triage/src/utils/urgencyScorer.js) |
| Routing templates | [`customer-inbox-triage/src/utils/templates.js`](./customer-inbox-triage/src/utils/templates.js) |
| LLM categorization | [`customer-inbox-triage/src/utils/llmHelper.js`](./customer-inbox-triage/src/utils/llmHelper.js) |
| Regression tests | `cd customer-inbox-triage && npm run test:triage` |

## Quick start

```bash
cd customer-inbox-triage
npm install
npm run test:triage
cp .env.example .env.local   # add Groq key for live LLM calls
npm run dev
```

## Note on GitHub remotes

Changes were developed against the public `l2assessment` fork. This environment can push to the connected repository (`hr-recruitment-assistant`), so the complete improved app is published here for review.
