---
title: "Rescuing a national housing platform — from failing in production to provincial launch"
short_title: "Rescuing a national housing platform"
seo_title: "Rescuing a national housing platform | Krzysztof Rogowski"
description: >-
  A high-visibility housing and homelessness data platform was failing in production
  two years into development. Within about three months it was stabilised, then
  re-architected, de-risked for Azure and launched to municipal agencies across the
  province.
order: 3
descriptor: "Provincial housing and homelessness platform"
role: "Senior BI Solution Architect & Strategic Advisor"
sector: "Public sector · Housing & social services"
metrics:
  - value: "~3 months"
    label: "from failing to stable"
  - value: "60 days"
    label: "to restore stakeholder confidence"
  - value: "First"
    label: "Azure proof of concept in the department"
  - value: "Provincial"
    label: "launch to municipal agencies"
card_metric: "~3 months to stabilise"
card_summary: >-
  A failing, high-visibility housing and homelessness platform stabilised in about
  three months, re-architected, de-risked for the cloud and launched to municipal
  agencies across the province.
diagram: "/assets/img/work/local-data-warehouse.jpg"
diagram_width: 665
diagram_height: 653
diagram_alt: >-
  Reference architecture: an on-premises data warehouse with SSIS and OLAP semantic
  models, served through Power BI and a SharePoint portal, with Azure DevOps and
  Active Directory for management and governance.
diagram_caption: "Reference pattern — an on-premises warehouse with semantic models and a SharePoint portal. Not a client diagram."
stack: ["Power BI", "Azure DevOps", "SharePoint", "SSAS Tabular", "SQL Server", "Azure Data Factory", "Synapse", "CI/CD"]
scope: >-
  Turnaround leadership across architecture, delivery and stakeholder confidence. I
  led a cross-functional team of developers and QA, owned the stabilisation plan and
  the architectural rework, co-led the cloud advocacy and proof of concept, and
  worked with programme leadership, security teams and municipal partners.
tradeoff: >-
  Stabilise before re-architecting. The structural flaws were visible early, but a
  big-bang rebuild would have deepened the trust deficit and risked the launch window.
  I spent the first phase restoring stability and confidence, then reworked the model
  underneath a working system. For the cloud proof of concept I proposed anonymised
  aggregation: less granularity in the test, but a risk profile the security team
  could approve.
business_outcome: >-
  A platform that went from failing in production to a provincial launch to municipal
  agencies, praised for usability and transparency. Funding allocation became
  transparent, manual Excel-based reporting was replaced, and the department had a
  stable, high-performance Tabular model and a documented cloud roadmap to build on.
after_me: >-
  Internal staff took ownership of the platform and its release process. They
  inherited CI/CD pipelines, formal QA and UAT environments, a data catalogue and
  business glossary, a stable Tabular model and a documented Azure roadmap — the
  foundation to manage and extend the asset independently.
---

## The challenge

Two years into development, a high-visibility housing and homelessness data platform was failing in production. It was meant to replace manual, Excel-based reporting for funding and assistance programmes; instead it was burdened by brittle design and a lack of governance.

- **An optics crisis.** The failure was eroding stakeholder trust. Restoring confidence had to come before anything else.
- **A cloud deadlock.** Leadership viewed the cloud as high-risk, and the path to Azure was blocked by internal politics and security concerns.

## What I did

### Stabilise first

My first priority was to stabilise the existing environment within 60 days and restore confidence while diagnosing the deeper structural flaws in the data mart. Within three months the system moved from “failed” to “functional”. I then led a full architectural rework, replacing flawed database designs with a model aligned to actual business requirements.

### Break the cloud deadlock

To unlock Azure adoption, I co-led a strategic advocacy effort: benchmarking peer institutions and proposing an anonymised aggregation strategy that showed the breach risk was minimal. It secured the department’s first Azure proof of concept.

### Make the data transparent

I architected a Transparency Portal on SharePoint, giving municipal partners a data catalogue, business glossary and self-service reporting. Complex data-sharing agreements became simpler, and funding allocation became transparent for the first time.

### Professionalise delivery

Cross-functional developers and QA were brought into a formal release lifecycle: CI/CD pipelines and proper QA and UAT environments replaced emergency coding.

## The outcome

- **Successful provincial launch** — the platform went live to external municipal agencies and was praised for usability and transparency.
- **Organisational maturity** — a documented cloud roadmap and a stable, high-performance Tabular (SSAS) model left in place.
- **A clean exit** — with the framework built and the team stabilised, the platform was transitioned to internal staff to manage independently.
