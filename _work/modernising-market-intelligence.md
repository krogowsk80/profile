---
title: "Modernising market intelligence — and engineering discipline — for a national retailer"
short_title: "Modernising market intelligence"
seo_title: "Modernising market intelligence for a national retailer | Krzysztof Rogowski"
description: >-
  How a national retailer replaced an opaque, fixed-cost Synapse estate with a
  modular Databricks lakehouse — cutting projected infrastructure run cost by ~85%
  and giving the board market-share data it could finally trust.
order: 2
descriptor: "National retailer · Regulated market"
role: "Lead Solution Architect & Strategic Advisor"
sector: "Retail · Market intelligence"
metrics:
  - value: "~85%"
    label: "lower projected run cost"
  - value: "None → CI/CD"
    label: "from no version control to release pipelines"
  - value: "Board-ready"
    label: "market-share data for key provinces"
card_metric: "~85% lower run cost"
card_summary: >-
  A fixed-cost Synapse estate and untrusted market-share data replaced by a modular
  Databricks lakehouse, disciplined release management and board-ready reporting for
  key provinces.
diagram: "/assets/img/work/processing-pipeline.jpg"
diagram_width: 838
diagram_height: 471
diagram_alt: >-
  Reference architecture: a data processing pipeline moving data from REST APIs,
  Excel, JSON and CSV sources through processing services into databases, and out
  again through APIs and a Tabular cube.
diagram_caption: "Reference pattern — a data processing pipeline. Not a client diagram."
stack: ["Azure Databricks", "Delta Lake", "Azure Synapse", "Tidal", "Git", "CI/CD", "Power BI"]
scope: >-
  Architecture, modernisation blueprint and delivery standards, with technical
  direction and mentoring for the internal engineering team. I worked alongside
  platform and BI engineers and with the executive consumers of market-share
  reporting, and advised leadership on cost, tooling and sequencing.
tradeoff: >-
  Cost control versus variable spend. Moving from a fixed Synapse bill to
  consumption-based Databricks sharply lowered the projected run cost, but it traded a
  predictable invoice for spend that has to be governed through design, sizing and
  monitoring. I also chose to reuse existing Tidal licences for orchestration rather
  than introduce another new tool, and to simplify the model before migrating it
  rather than lifting it as-is.
business_outcome: >-
  Projected ~85% lower infrastructure run cost, from fixed monthly spend to
  consumption-based pricing. For the first time the executive team had a trusted Gold
  layer covering key provinces, with harmonised market share, pricing and inventory
  data to steer strategy.
after_me: >-
  An internal team that could release and extend the platform on its own: Git-based
  version control, CI/CD pipelines, reusable notebook and library patterns, and a
  documented medallion architecture. The relationship shifted from dependency to
  ownership, reducing the long-term need for external spend.
---

## The challenge

The retailer’s market-intelligence platform was expensive and untrusted at the same time. The legacy Azure Synapse environment carried a fixed monthly “legacy tax” while delivering outputs the board did not believe.

Two problems compounded each other:

- **Competitive blind spots.** The organisation bought external provider data to track competitor performance in a regulated market. Fragmented regional schemas and inconsistent calculation logic meant national sales, pricing and inventory could not be compared apples to apples.
- **Engineering chaos.** There was no version control. Production code lived only in production, non-production environments were out of sync, and the platform was a black box that needed constant manual intervention.

## What I did

### From layers to a medallion lakehouse

I moved the organisation from a brittle staging → integration → data mart model to a modern Databricks medallion architecture, designed around transparency and repeatability.

### Harmonising the market view

A unified Silver layer reconciled disparate provincial data streams so national sales, pricing and inventory could be compared on consistent definitions.

### Modular engineering

Generic notebook definitions and reusable function libraries replaced one-off scripts, giving the team a framework rather than a pile of jobs.

### Version control and release management

Git-based version control and a formal CI/CD process moved the team from “coding in production” to a professional release lifecycle.

### Cost-efficient orchestration

We kept existing Tidal licences for complex dependency scheduling and moved compute onto consumption-based Databricks, avoiding the Synapse overhead.

## The outcome

- **~85% lower projected run cost** — fixed monthly spend replaced by consumption-based Databricks pricing.
- **Board-ready analytics** — a high-integrity Gold layer for key provinces gave executives competitive intelligence they could rely on.
- **Ownership transferred** — the architecture and deployment pipelines were solid enough for the internal team to take full ownership, reducing long-term external spend.
