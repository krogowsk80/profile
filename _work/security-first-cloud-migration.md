---
title: "Architecting a security-first cloud migration for national social services"
short_title: "Security-first cloud migration"
seo_title: "Security-first cloud migration for national social services | Krzysztof Rogowski"
description: >-
  How a national social-services department moved hundreds of millions of records to
  a governed Azure Databricks lakehouse — its first production workload on Azure —
  without opening direct cloud-to-on-premises database access.
order: 1
descriptor: "National social-services department"
role: "Solution Architect & Technical Lead"
sector: "Public sector · Social services"
metrics:
  - value: "Hundreds of millions"
    label: "of records in the lakehouse"
  - value: "First"
    label: "production workload on Azure for the department"
  - value: "Dozens"
    label: "of legacy models consolidated"
  - value: "Hundreds"
    label: "of users served"
card_metric: "Hundreds of millions of records"
card_summary: >-
  A national social-services department’s first production workload on Azure: two
  decades of sensitive data moved into a governed Databricks lakehouse without
  opening direct cloud-to-on-premises access.
diagram: "/assets/img/work/databricks-lakehouse.jpg"
diagram_width: 961
diagram_height: 654
diagram_alt: >-
  Reference architecture: Azure Data Factory and Databricks process bronze, silver and
  gold layers in Azure Blob Storage, served through Power BI and governed by Azure
  DevOps, Key Vault and Active Directory.
diagram_caption: "Reference pattern — the Azure Databricks medallion lakehouse. Not a client diagram."
stack: ["Azure Databricks", "Delta Lake", "Unity Catalog", "Oracle GoldenGate", "Azure Data Factory", "Databricks Workflows", "Azure DevOps", "CI/CD"]
scope: >-
  Architecture and technical leadership end to end: the ingestion pattern, medallion
  layering, orchestration framework and security model. I led a cross-functional team
  of architects, engineers, analysts and testers, and co-led the technical defence of
  the design to the department’s architecture review boards. Stakeholders spanned
  programme leadership, security, privacy and those review boards.
tradeoff: >-
  Security over speed. Direct cloud-to-on-premises database access was prohibited, so
  I chose change data capture (Oracle GoldenGate) into a decoupled cloud ingestion
  path rather than asking for an exception. That added replication complexity and
  initially limited us to daily synchronisation, but it unlocked the cloud without
  weakening the production security posture — and kept the design ready for
  near-real-time later.
business_outcome: >-
  The department’s first production workload on Azure, delivered as a pattern other
  initiatives could reuse. Dozens of fragmented reporting models became unified star
  schemas; hundreds of millions of records were served through a governed lakehouse
  with PII masked from general users; reporting moved from maintenance exhaustion to
  an automated, monitored pipeline.
after_me: >-
  A documented operating model: CI/CD pipelines via Databricks Bundles and Azure
  DevOps, an orchestration framework with error handling and alerting, and a
  comprehensive project wiki as living documentation. The team could release, monitor
  and extend the platform without me — and the architecture became the department’s
  reference for moving sensitive workloads to Azure.
---

## The challenge

A national social-services department held two decades of sensitive social-services data across several lines of business. Strict security policies prohibited direct database access from the cloud to on-premises systems. The existing estate — a fragmented mix of Oracle, Cognos and legacy ETL — was suffering from maintenance exhaustion: dozens of disparate reporting models served external partner agencies, and every change added risk.

The department needed a route into Azure that security and privacy teams could approve, not an exception to the rules.

## What I did

### A security-first ingestion path

Rather than argue for direct access, I designed around the policy. Oracle GoldenGate change data capture (CDC) synchronises production data to the cloud without opening cloud-to-on-premises database access — daily at launch, with the design ready for near-real-time change propagation.

### A medallion lakehouse on Databricks and Unity Catalog

- **Silver layer:** high-performance Delta tables for a wide estate of source tables, including a master table with hundreds of millions of rows carrying full Type 2 slowly changing dimension history for a complete audit trail.
- **Gold layer:** dozens of legacy reporting models consolidated into a unified set of star schemas, drastically reducing maintenance overhead.
- **Governance:** Unity Catalog and dynamic data masking shield PII from general users while keeping it available to authorised staff.

### Native orchestration where no scheduler existed

With no third-party scheduling tool in place, I architected an orchestration framework on Azure Data Factory and Databricks Workflows, with automated notifications and error handling built in.

### Engineering rigour and the architecture defence

- Co-led the technical defence of the solution to the department’s architecture review boards, meeting compliance, legal and performance benchmarks.
- Introduced CI/CD with Databricks Bundles and Azure DevOps.
- Established a project wiki as living documentation for the department’s future initiatives.

## The outcome

- **First on Azure:** the first project in the department to reach production on Azure.
- **Scale and performance:** hundreds of millions of records managed in a governed, automated lakehouse serving hundreds of users.
- **Consolidation:** a brittle, fragmented reporting environment replaced by a scalable, governed cloud ecosystem built on unified star schemas.
