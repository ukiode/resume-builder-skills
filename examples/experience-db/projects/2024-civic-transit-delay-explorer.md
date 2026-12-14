---
id: 2024-civic-transit-delay-explorer
category: projects
title: Civic Transit Delay Explorer
organization: Independent
location: Remote
start_date: "2024-06"
end_date: "2024-11"
skills:
  - Python
  - SQL
  - dbt
  - Data Visualization
  - Git
domains:
  - civic-tech
  - public-transit
  - open-data
status: complete
last_updated: 2026-03-15
---

# Civic Transit Delay Explorer

## Context

Independent open-source side project built to help local bus riders and transit advocates inspect route-level schedule reliability across time-of-day and weather conditions using public GTFS-Realtime feeds from a municipal transit agency.

## Contributions & Evidence

### End-to-End Open Transit Telemetry Pipeline & Interactive Route Explorer

- **Problem / Goal:** Public GTFS-Realtime vehicle-position feeds expire immediately and offer no historical view, making it difficult for commuters or civic groups to document chronic bus-route bunching and peak-hour delays.
- **Personal Action & Ownership:** Designed and built the full pipeline solo: wrote a scheduled Python ingestion script capturing 60-second vehicle snapshots into Parquet files, authored dbt staging and route-delay mart models with automated schema tests, and published a static interactive web dashboard showing headway variance, on-time performance by stop, and corridor comparisons. Documented data caveats and reproducible setup steps in the public README.
- **Tools & Skills:** Python, SQL, dbt, Data Visualization, Git.
- **Outcome / Scope Proxy:** Processed ~1.4 million vehicle-position observations across 32 bus routes over a 5-month window; shared with a local transit-advocacy coalition whose volunteers cited the corridor delay charts in two city-council public-comment briefs.

## Raw Notes

- Repository: `https://github.com/jordan-alvarez-example/civic-transit-delay-explorer`
- Live demo: `https://jordanalvarez.example.com/transit-explorer`

## Open Gaps

None.
