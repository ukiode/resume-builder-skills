---
id: 2023-northstar-health-senior-product-analyst
category: work
title: Senior Product Analyst
organization: Northstar Health
location: Portland, OR, USA
start_date: "2023-04"
end_date: present
skills:
  - SQL
  - dbt
  - Python
  - A/B Experimentation
  - Event Taxonomy
  - Dimensional Modeling
  - Looker
  - Stakeholder Communication
domains:
  - digital-health
  - b2b2c-saas
  - product-analytics
status: complete
last_updated: 2026-03-15
---

# Senior Product Analyst — Northstar Health

## Context

Embedded product analyst supporting three cross-functional patient-portal squads (Onboarding, Care Navigation, and Messaging) at a mid-stage digital health company serving ~180,000 monthly active patients across employer-sponsored clinics. Reported to the Head of Data and partnered daily with three Product Managers, two Engineering Managers, and a Design Lead.

## Contributions & Evidence

### Patient Onboarding Funnel Redesign & Experimentation

- **Problem / Goal:** Only 54% of invited patients completed account verification and booked their first primary-care visit within 14 days, and inconsistent client-side telemetry prevented squads from isolating where drop-off occurred.
- **Personal Action & Ownership:** Audited all web and mobile onboarding events, authored a standardized 28-event tracking specification with mobile and frontend engineers, and built staging and funnel-mart models in dbt. Analyzed cohort drop-off to identify insurance-card upload as the primary friction point, then designed the A/B experiment (sample-size power analysis, primary activation metric, and support-ticket guardrail metrics) for a deferred-verification flow and presented the launch recommendation to product leadership.
- **Tools & Skills:** SQL, dbt, Python (statsmodels, pandas), Event Taxonomy, A/B Experimentation, Looker, Stakeholder Communication.
- **Outcome / Scope Proxy:** Lifted 14-day patient activation from 54% to 63% (+9 percentage points, statistically significant at p < 0.01 across ~42,000 experiment participants) with zero increase in clinic-billing support tickets; the event taxonomy standard was subsequently adopted by two additional product squads.

### Self-Serve Core Metrics Layer in dbt & Looker

- **Problem / Goal:** Product Managers and Operations Leads spent hours reconciling conflicting definitions of active patients and appointment completion across 19 legacy dashboards, generating ~15 ad-hoc SQL requests per week.
- **Personal Action & Ownership:** Designed and implemented a unified star-schema mart layer (`dim_patients`, `fct_appointments`, `fct_onboarding_events`) in dbt with automated freshness, uniqueness, and referential-integrity tests. Migrated core KPIs into three governed Looker Explores, deprecated 12 redundant dashboards, and ran two hands-on enablement workshops for 14 PMs and ops partners.
- **Tools & Skills:** SQL, dbt, Dimensional Modeling, Looker, Stakeholder Communication.
- **Outcome / Scope Proxy:** Cut recurring ad-hoc SQL ticket volume from ~15/week to ~4/week within one quarter, reached 35+ weekly active internal users on the governed Explores, and reduced average warehouse query runtime on core product dashboards by ~40%.

## Raw Notes

- Mentored one junior product analyst who joined in Q1 2025 through SQL code reviews and experiment-design pairing.
- Internal write-up of the event taxonomy process was adapted into an engineering-blog post (not publicly archived).

## Open Gaps

None.
