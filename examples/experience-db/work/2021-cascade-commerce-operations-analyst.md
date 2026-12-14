---
id: 2021-cascade-commerce-operations-analyst
category: work
title: Operations Analyst
organization: Cascade Commerce
location: Portland, OR, USA
start_date: "2021-01"
end_date: "2023-03"
skills:
  - SQL
  - Python
  - Tableau
  - Forecasting
  - Stakeholder Communication
domains:
  - ecommerce
  - supply-chain
  - operations-analytics
status: needs-followup
last_updated: 2026-03-15
---

# Operations Analyst — Cascade Commerce

## Context

Member of a five-person Business Operations & Analytics team supporting regional fulfillment and inventory planning for a direct-to-consumer home-goods retailer. Worked closely with warehouse supervisors, merchandising planners, and customer-support leads to monitor order fulfillment SLAs and weekly inventory health.

## Contributions & Evidence

### Weekly SKU Demand Forecasting & Reorder Alerting

- **Problem / Goal:** Seasonal stockouts on top-selling SKUs forced expedited air-freight reorders and drove recurring customer-support backlogs because merchandising planners relied on manual spreadsheet rollups updated every two weeks.
- **Personal Action & Ownership:** Replaced the manual spreadsheet workflow with an automated SQL and Python pipeline that aggregated 24 months of order history, lead times, and promotional calendars into weekly SKU-level demand forecasts. Built a Tableau exception view flagging items projected to breach safety stock within 21 days and walked merchandising planners through weekly triage meetings.
- **Tools & Skills:** SQL, Python (pandas, scikit-learn), Tableau, Forecasting, Stakeholder Communication.
- **Outcome / Scope Proxy:** Covered ~650 active SKUs on a weekly cadence across four merchandising planners, eliminated ~6 hours/week of manual spreadsheet prep, and reduced urgent out-of-stock escalations during the Q4 2022 holiday season (exact stockout percentage reduction not yet verified — see Open Gaps).

### Regional Fulfillment SLA Monitoring Dashboard

- **Problem / Goal:** Warehouse managers lacked same-day visibility into pick-and-pack bottlenecks, causing missed carrier cutoff times during promotional spikes.
- **Personal Action & Ownership:** Consolidated order-lifecycle timestamps from the warehouse management database into hourly SLA tracking tables and built a Tableau operational dashboard segmented by carrier, shift, and bottleneck stage. Partnered with floor supervisors to define escalation thresholds for orders approaching carrier cutoff.
- **Tools & Skills:** SQL, Tableau, Stakeholder Communication.
- **Outcome / Scope Proxy:** Used daily by warehouse leads and operations managers during morning standups across regional distribution sites (exact site count and on-time shipment SLA improvement still to be confirmed — see Open Gaps).

## Open Gaps

- Confirm the exact Q4 2022 stockout rate reduction (before vs. after) from archived operations review notes.
- Verify how many regional warehouses were covered in the initial SLA dashboard rollout and the confirmed on-time shipment SLA percentage change.
