---
type: match-brief
application_slug: 2026-04-civicpulse-senior-product-analyst
company: CivicPulse
role: Senior Product Analyst
job_description: job-description.md
fit_tier: Strong Fit
source_entries:
  - 2023-northstar-health-senior-product-analyst
  - 2021-cascade-commerce-operations-analyst
  - 2024-civic-transit-delay-explorer
  - 2022-portland-data-for-good-chapter-co-lead
  - 2017-pacific-state-university-bs-applied-statistics
  - 2024-open-analytics-council-certified-analytics-engineer
standalone_skills_referenced:
  - Apache Airflow
last_updated: 2026-04-15
---

# Match Brief: Senior Product Analyst — CivicPulse

## Fit Summary & Verdict

**Fit Tier:** `Strong Fit`

Jordan Alvarez is a strong, well-aligned candidate for CivicPulse's Senior Product Analyst role. Their recent work at Northstar Health directly demonstrates every core Must-Have requirement—production **dbt** dimensional modeling, governed **Looker** Explores, 28-event taxonomy ownership, and A/B experimentation that lifted 14-day activation from 54% to 63%—while their civic-tech project (`2024-civic-transit-delay-explorer`) and mentorship leadership (`2022-portland-data-for-good-chapter-co-lead`) reinforce domain alignment. Primary risks are minor: Apache Airflow is only a foundational **Standalone Skill**, and two historical metrics in the earlier Cascade Commerce entry remain unverified under **Open Gaps**.

## Requirement Matrix

### Must-Have Requirements

| Requirement | Coverage | Evidence (Entry IDs & Evidence Blocks) | Notes & Honest Framing |
| --- | --- | --- | --- |
| 4+ years in product, operations, or analytics engineering | Direct | `2023-northstar-health-senior-product-analyst` (Apr 2023–Present); `2021-cascade-commerce-operations-analyst` (Jan 2021–Mar 2023) | Over 5 years of combined analytics experience across B2B2C digital health and e-commerce operations. |
| Advanced SQL and production dbt (staging/mart layering, dimensional modeling, automated tests) | Direct | `2023-northstar-health-senior-product-analyst` — *Self-Serve Core Metrics Layer in dbt & Looker*; `2024-civic-transit-delay-explorer` — *End-to-End Open Transit Telemetry Pipeline & Interactive Route Explorer*; `2024-open-analytics-council-certified-analytics-engineer` — *Certification Exam & Production Architecture Validation* | Built star-schema marts (`dim_patients`, `fct_appointments`, `fct_onboarding_events`) with automated freshness, uniqueness, and referential-integrity tests; cut ad-hoc SQL tickets from ~15/wk to ~4/wk. |
| Designing and analyzing A/B experiments (power analysis, guardrails, cohort evaluation) | Direct | `2023-northstar-health-senior-product-analyst` — *Patient Onboarding Funnel Redesign & Experimentation*; `2017-pacific-state-university-bs-applied-statistics` — *Senior Capstone: Experimental Evaluation of Student Advising Outreach* | Ran power analysis, primary activation metric, and support-ticket guardrails across ~42,000 participants (+9 pp activation lift, p < 0.01). |
| Event taxonomy ownership and governed Looker self-serve dashboards | Direct | `2023-northstar-health-senior-product-analyst` — *Patient Onboarding Funnel Redesign & Experimentation* & *Self-Serve Core Metrics Layer in dbt & Looker* | Authored a 28-event web/mobile tracking spec adopted by 2 additional squads; migrated KPIs into 3 governed Looker Explores (35+ WAU). |
| Cross-functional stakeholder communication with PMs, engineers, and leadership | Direct | `2023-northstar-health-senior-product-analyst` — *Patient Onboarding Funnel Redesign & Experimentation*; `2021-cascade-commerce-operations-analyst` — *Weekly SKU Demand Forecasting & Reorder Alerting*; `2022-portland-data-for-good-chapter-co-lead` — *Quarterly Nonprofit Data Clinics & Junior Analyst Mentorship* | Partnered daily with 3 PMs, 2 EMs, and Design Lead; ran enablement workshops for 14 PMs/ops partners. |

### Nice-to-Have Requirements

| Requirement | Coverage | Evidence (Entry IDs & Evidence Blocks) | Notes & Honest Framing |
| --- | --- | --- | --- |
| Python (`pandas`, `statsmodels`) for statistical modeling or pipelines | Direct | `2023-northstar-health-senior-product-analyst` — *Patient Onboarding Funnel Redesign & Experimentation*; `2021-cascade-commerce-operations-analyst` — *Weekly SKU Demand Forecasting & Reorder Alerting*; `2024-civic-transit-delay-explorer` — *End-to-End Open Transit Telemetry Pipeline & Interactive Route Explorer* | Used `statsmodels` and `pandas` for experiment analysis, `scikit-learn` for SKU forecasting, and scheduled Python GTFS-Realtime ingestion. |
| Civic-tech, digital health, or public-sector SaaS background | Direct | `2023-northstar-health-senior-product-analyst`; `2024-civic-transit-delay-explorer`; `2022-portland-data-for-good-chapter-co-lead` | Combines ~180k MAU digital health product analytics with public transit GTFS-Realtime telemetry and local civic/nonprofit clinics. |
| Familiarity with Apache Airflow for orchestration | Partial / Transferable | Standalone Skill — supporting only (`Apache Airflow` in `skills.md`) | Completed self-paced orchestration labs and reviewed DAG conventions with data-platform teammates; never claim production Airflow ownership in experience bullets. |
| Mentoring junior analysts or cross-team enablement | Direct | `2023-northstar-health-senior-product-analyst` (Raw Notes); `2022-portland-data-for-good-chapter-co-lead` — *Quarterly Nonprofit Data Clinics & Junior Analyst Mentorship* | Mentored a junior product analyst via SQL code reviews and experiment-design pairing; matched 18 early-career volunteers with senior mentors across 6 clinics. |

## Open Gaps Audit (Ranked by JD Impact)

| Impact | Entry ID | Open Gap | Why It Matters for This JD | Suggested Action |
| --- | --- | --- | --- | --- |
| Low | `2021-cascade-commerce-operations-analyst` | Confirm exact Q4 2022 stockout rate reduction (before vs. after) | Quantifies business impact of earlier forecasting work if highlighted on the resume. | Omit unverified stockout % in `resume.md` and use confirmed scope proxies (~650 SKUs, ~6 hrs/week saved); run `resume-builder-interview` if exact figures are recovered. |
| Low | `2021-cascade-commerce-operations-analyst` | Verify number of regional warehouses and confirmed on-time shipment SLA % change | Adds concrete operational scale to the SLA dashboard bullet. | Frame strictly around confirmed daily standup adoption by warehouse leads unless verified via `resume-builder-interview`. |

> **Handoff Note:** If you recover archived operations notes from Cascade Commerce, run `resume-builder-interview` to close these gaps before drafting; otherwise, omit unverified percentages and rely on confirmed scope proxies.

## Keyword & Terminology Map

| JD Term | Experience Database Equivalent | Grounded Evidence (Entry IDs) | Alignment Guidance |
| --- | --- | --- | --- |
| Dimensional models & semantic metric layers | Star-schema mart layer (`dim_patients`, `fct_appointments`, `fct_onboarding_events`) and governed Looker Explores | `2023-northstar-health-senior-product-analyst`, `2024-open-analytics-council-certified-analytics-engineer` | Highlight star-schema marts, automated dbt tests, and Looker Explores together as a unified self-serve metrics layer. |
| A/B experiments (power analysis, guardrails) | Sample-size power analysis, primary activation metric, support-ticket guardrails | `2023-northstar-health-senior-product-analyst`, `2017-pacific-state-university-bs-applied-statistics` | Emphasize end-to-end experiment design—power analysis, guardrail selection, and leadership launch readout—not just post-hoc p-values. |
| Event-tracking specifications | 28-event web/mobile tracking specification | `2023-northstar-health-senior-product-analyst` | Use "event taxonomy" and "28-event tracking specification" with mobile/frontend engineers to match JD phrasing verbatim. |
| Civic-tech & public-sector analytics | GTFS-Realtime public transit pipeline and Portland Data for Good clinics | `2024-civic-transit-delay-explorer`, `2022-portland-data-for-good-chapter-co-lead` | Feature `Civic Transit Delay Explorer` in Selected Projects to underscore genuine civic-tech domain interest. |

## Prioritized Positioning Plan

- **Recommended Narrative Angle:** Position Jordan Alvarez as a product-minded **Senior Product Analyst & Analytics Engineer** who pairs governed **dbt + Looker** metric architecture with rigorous **A/B experimentation** and proven civic-tech domain commitment.
- **Lead Experience Entries & Evidence Blocks:**
  1. `2023-northstar-health-senior-product-analyst` — Lead with both *Patient Onboarding Funnel Redesign & Experimentation* and *Self-Serve Core Metrics Layer in dbt & Looker*, plus the junior analyst mentorship note.
  2. `2021-cascade-commerce-operations-analyst` — Condense to 2 crisp bullets (*Weekly SKU Demand Forecasting & Reorder Alerting* and *Regional Fulfillment SLA Monitoring Dashboard*) using confirmed scope proxies only.
  3. `2024-civic-transit-delay-explorer` — Include under Selected Projects to showcase solo dbt/Python civic-tech execution.
  4. `2022-portland-data-for-good-chapter-co-lead` — Include briefly (or weave into Leadership/Community) to reinforce mentorship and nonprofit/civic alignment within the 1-page budget.
  5. `2017-pacific-state-university-bs-applied-statistics` and `2024-open-analytics-council-certified-analytics-engineer` — Compact Education & Credentials section.
- **Skills Section Strategy:** Feature **Proven Skills** (`SQL`, `dbt`, `A/B Experimentation`, `Event Taxonomy`, `Dimensional Modeling`, `Python`, `Looker`, `Data Visualization`, `Git`, `Tableau`) prominently. Include `Apache Airflow` strictly in `## Skills` as supporting familiarity—never in work or project bullets.
- **Framing Guardrails:** Do not invent Cascade Commerce stockout percentages, warehouse counts, or SLA % deltas; do not claim production Airflow orchestration experience; keep the compiled resume strictly to 1 page per `industry-guide.md`.
