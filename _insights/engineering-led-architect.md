---
title: "The engineering-led architect: performance optimisation in the modern lakehouse"
seo_title: "The engineering-led architect: lakehouse performance | Krzysztof Rogowski"
description: >-
  Performance breakthroughs come from architecture as often as code. Two real fixes:
  decoupling a synchronous ingestion pipeline from compute, and cutting Gold-layer
  processing time with better DAGs, MERGE statements and layout.
order: 3
topic: "Architecture leadership"
reading_time: "8 min read"
---

In this series we have covered historical tracking (SCD logic) and the physical realities of star schema design. But what happens when your data models are pristine, your logic is sound, and your data platform still misses its morning SLAs?

Performance optimisation is often misunderstood as purely a coding exercise — add an index here, tweak a `WHERE` clause there. Query tuning matters, but true performance breakthroughs come from an architectural perspective. A senior data architect must be able to identify bottlenecks caused by poor pipeline design as easily as they can read a Spark execution plan.

Over 20+ years in enterprise data architecture, I have found that performance issues usually fall into one of two categories: macro-level flow constraints and micro-level modelling or query constraints. Here is how I approach both.

## The macro-level: fixing poor high-level design

Sometimes the code is not the problem; the traffic control is. I was brought in to rescue a massive medallion architecture load process spanning hundreds of tables. The business was failing to meet its morning SLA for executive reporting.

The Bronze and Silver layers were struggling to process delta records. Because the legacy Oracle source system allowed hard deletes, we could not rely on simple watermark-column extracts; entire multi-gigabyte tables — some with millions of extremely wide records — had to be ingested into Silver for full-table comparisons. Introducing a change data capture tool such as Oracle GoldenGate was not an option because of legacy infrastructure constraints.

### Identifying the true bottleneck

When I audited the process, I did not start by rewriting SQL. I looked at the orchestration.

The pipeline was designed synchronously. Because of integration-server constraints, it extracted a handful of tables at a time. The orchestrator would extract a batch of tables from Oracle to Bronze and then immediately trigger the Silver transformations on Databricks for that batch.

The fatal flaw: the orchestrator waited for the Databricks Silver load to finish before extracting the next batch. The integration server — the bottleneck — sat completely idle while Databricks, a highly scalable distributed compute engine, did the Silver processing. They were starving their own pipeline.

### The architectural fix: decoupling the flow

I remodelled the orchestration without changing a single line of transformation code or altering the physical data models.

I implemented an asynchronous, decoupled queue pattern. The integration server’s only job was to keep extracting a handful of tables at a time. As soon as one table finished extracting to Bronze, it handed a token to a Databricks workflow waiting in the cloud, and the integration server immediately picked up the next table in the queue.

At all times, the integration server ran at full capacity while Databricks scaled clusters to handle the incoming Silver transformations in parallel.

<figure class="prose-figure">
  <img src="{{ '/assets/img/insights/sequential-vs-async.jpg' | relative_url }}" alt="Diagram comparing a sequential data pipeline — extraction, transfer and staging, transformation, loading, with idle time between stages — against an optimised decoupled asynchronous pipeline where continuous extractions feed a scalable cloud compute engine and parallel transformations." width="1200" height="565" loading="lazy">
  <figcaption>Figure 1 — A sequential pipeline leaves upstream and downstream stages idle while waiting for each other; a decoupled, asynchronous flow keeps both busy.</figcaption>
</figure>

**The result:** the Bronze and Silver load process fell by roughly 70% — from most of the working day to a few hours. No table optimisation, no code changes, no underlying architecture overhaul — just a fundamental correction of the high-level data flow.

## The micro-level: modelling and query optimisation

Once the macro-level flow is decoupled and humming, attention turns to the Gold layer, where data modelling and query execution plans dictate performance.

In the same project, Gold-layer processing was taking several hours on its own. With the orchestration fixed, the Spark compute was still thrashing. Targeted optimisations roughly halved it.

### Eradicating redundant MERGE statements

In a Delta Lake or Databricks environment, `MERGE` statements are powerful but expensive: they scan the target table, rewrite files and update the transaction log.

I found processes that executed multiple `MERGE` statements against the same target table in a single run — merging new inserts, then running a separate merge to expire SCD Type 2 records, for example. I refactored them into single, unified `MERGE` operations using complex `WHEN MATCHED` and `WHEN NOT MATCHED` clauses. Halving the number of target-table scans produced substantial I/O savings.

### Strategic caching and DAG optimisation

In complex Gold-layer transformations, intermediate datasets are often referenced several times — a staging table joined to three different dimensions, for instance. I optimised the Spark Directed Acyclic Graphs (DAGs) by strategically caching DataFrames that were reused across multiple downstream actions, preventing the cluster from recalculating the source extraction and initial transformations over and over.

I also migrated legacy, disjointed job triggers into unified Databricks Workflows. Enforcing task dependencies within a single workflow DAG eliminated cluster start-up overhead and let Databricks share compute resources across tasks.

### Partitioning and Z-ordering

As I discussed in the [star schema post]({{ '/insights/star-schema-design/' | relative_url }}), a model that looks perfect on paper can fail in production if the physical layout on disk is ignored.

For the largest fact tables, query performance requires aggressive partition pruning. But over-partitioning leads to the small-file problem in cloud storage. We set a strict partitioning strategy on `Month_ID` to keep file sizes healthy. For high-cardinality columns frequently used in `WHERE` clauses by the BI layer, such as `Client_ID`, we implemented Z-ordering (multi-dimensional clustering) on the Delta tables. This lets Databricks skip large amounts of irrelevant data during query execution, directly accelerating reporting.

## Conclusion: the holistic view

Optimising a modern data platform is a balancing act. If Gold-layer models are bloated with redundant strings, queries crawl. If `MERGE` statements are poorly written, clusters burn unnecessary compute. But even with perfect code and perfect models, a synchronous, poorly designed ingestion pipeline will make you miss SLAs.

A successful data architect does not just write SQL; they design the whole ecosystem. They make sure data flows smoothly from the source, lands cleanly in the lakehouse, and is modelled deliberately for the realities of the consumption layer. By optimising both the macro-flow and the micro-code, we gave the business its data back before the morning deadline every day.
