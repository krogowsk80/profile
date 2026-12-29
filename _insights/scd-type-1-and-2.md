---
title: "Architecting slowly changing dimensions (SCD Type 1 & Type 2) for modern data platforms"
seo_title: "SCD Type 1 & Type 2 for modern data platforms | Krzysztof Rogowski"
description: >-
  How to decide what history is worth keeping, design SCD metadata columns, and
  handle the edge cases — time zones, late-arriving data and soft deletes — that
  break point-in-time reporting.
order: 1
topic: "Data modelling"
reading_time: "8 min read"
---

In my 20+ years architecting enterprise data solutions — from legacy on-premises environments to modern cloud data lakehouses such as Azure Databricks and Redshift — few topics generate as much debate as historical data tracking.

Whether you are building the Silver validation layer of a medallion architecture or designing the final Gold dimensional tables for enterprise reporting, you need a bulletproof strategy for how your data changes over time. If your dimensional models cannot accurately answer the question, “What did this record look like three years ago?”, your reporting is fundamentally flawed.

This brings us to the core of data warehousing methodology: Slowly Changing Dimensions (SCDs), and specifically the logic for Type 1 and Type 2 changes based on business keys.

Here is how I architect these solutions for scale, performance and data integrity.

## The core philosophy: what needs to be tracked?

At its simplest, SCD logic is about defining exactly which changes need to be tracked in a table, given the business keys for an entity. Not all data is created equal, and treating every minor update as a historical event will bloat your data warehouse and hurt query performance.

I divide changes into two categories.

### Type 1: the overwrite (non-business-critical)

Type 1 changes are used when we do not need to preserve the history of an attribute. This is typically reserved for corrections to data entry errors or changes to non-business-critical fields.

**Example:** a customer’s first name was entered as “Jonh” instead of “John”. We do not need a historical record showing that we once thought his name was Jonh. We simply overwrite the value with the correct spelling.

### Type 2: the historical track (business-critical)

Type 2 changes are the lifeblood of accurate point-in-time reporting. When a business-critical attribute changes, we preserve the old record and create a new one to reflect the current state.

**Example:** a customer changes their street address. If they place an order today, we need to know their current address. But if we run a regional sales report for 2022, that order must be tied to their old address. Type 2 logic lets both realities exist at once.

## The anatomy of an SCD table

To manage this time-travelling act, we cannot rely only on the data provided by the source system. We inject our own architectural metadata into the dimension tables. For every table that tracks Type 2 history, I require the following control columns:

- `record_start_effective_dt` — the timestamp when this version of the record became active.
- `record_end_effective_dt` — the timestamp when this version ceased to be active.
- `current_ind` — a quick-reference indicator (usually an integer) that flags the currently active record.
- `last_update_dt` — the timestamp of the most recent modification to the row (essential for tracking Type 1 updates on a Type 2 row).
- `create_dt` — the exact timestamp the row was physically inserted into the database.
- `rec_type_cd` — a custom record type code I add to classify the nature of the row or the ingestion pattern that created it.

<figure class="prose-figure">
  <img src="{{ '/assets/img/insights/medallion-lifecycle.jpg' | relative_url }}" alt="Diagram of a medallion architecture: source system data flows through ingestion and raw write into a Bronze raw table, then validation, cleaning and standardising into a Silver table, then business logic and dimensional modelling into a Gold star schema; a lower panel shows how a single order record is transformed at each layer." width="1200" height="553" loading="lazy">
  <figcaption>Figure 1 — The medallion lifecycle: raw data in Bronze, validated and standardised in Silver, modelled into star schemas in Gold.</figcaption>
</figure>

## Executing the logic at scale

When a new file or stream arrives from the source system, the ETL/ELT engine — whether that is PySpark on Databricks, Azure Data Factory or dbt on Redshift — must compare the incoming business keys against the target table.

### Initialising the first record

When a brand-new business key appears, we insert it. But what do we use for `record_start_effective_dt`?

It is tempting to use the record creation date from the source system. My experience has shown that this can be dangerous. With older legacy systems, changes at the source often do not occur in the expected chronological order, and late-arriving data can wreak havoc on your timelines.

Because of this, I prefer to initialise the very first record of a new entity with a default start date of `1900-01-01`. This acts as a catch-all, ensuring we always have a valid value for the record going back in time, and preventing outer-join failures in the BI layer when historical fact records pre-date the source system’s creation timestamp. The `record_end_effective_dt` for this active record is set to the maximum viable date, typically `9999-12-30`.

### Handling a Type 1 change

If the incoming data shows a change only to a Type 1 attribute (for example, the first-name correction), the engine performs a simple update. We overwrite the first-name field and update `last_update_dt` to `CURRENT_TIMESTAMP`. The start and end effective dates remain untouched.

### Handling a Type 2 change

If the incoming data shows a change to a Type 2 attribute (for example, the street address), the engine performs a precise surgical operation:

1. **Expire the existing record.** Take the currently active record (where `record_end_effective_dt` is `9999-12-30`) and update its end date to the time the change occurred in the source system.
2. **Apply a small offset.** To prevent overlapping timelines and ensure that a `BETWEEN` query does not pull two records for the same instant, I subtract a fraction of a millisecond from the expiration date.
3. **Insert the new record.** Insert the new row with the updated address. Set `record_start_effective_dt` to the time the change occurred in the source system and `record_end_effective_dt` to `9999-12-30`.
4. **Update the indicators.** Flip the old record’s `current_ind` to indicate it is historical and set the new record’s `current_ind` to active.

## Real-world edge cases

In a perfect world, the logic above runs flawlessly. In enterprise environments, the world is rarely perfect. Here are two significant edge cases to architect for.

### 1. Time zones

Data does not respect geography. If your source system is a legacy application running in Toronto time (EST/EDT) but your target data warehouse is configured to UTC, a change that happens at 10:00 PM in Toronto actually happens at 2:00 AM the next day in UTC.

If you do not explicitly handle time zone conversions during SCD processing, `record_start_effective_dt` will drift, leading to mismatched joins with fact tables. Explicit conversion to UTC must happen at the ingestion layer before the SCD merge logic ever fires.

### 2. Deletes at source: soft deletes

What happens when a record is deleted in the source system? Hard-deleting data in a warehouse is generally an architectural sin. We need to preserve the history while ensuring the BI layer knows the entity no longer exists in the operational system.

I handle soft deletes in one of two ways, depending on the constraints of the consumption layer:

- **The multi-state flag.** Use `current_ind` as a small integer to track state: `1` for the current, active record; `2` for a historical Type 2 version; `3` for a record soft-deleted at source.
- **The explicit indicator.** If the reporting layer needs simpler boolean logic, add a dedicated `deleted_ind` column. When a delete is detected, `current_ind` stays `1` (it is still the most current state of that record) and `deleted_ind` is set to true.

## Conclusion

Data modelling is not just about drawing boxes and lines; it is about writing the rules of reality for your organisation’s history. By implementing rigorously designed SCD Type 1 and Type 2 logic — accounting for millisecond overlaps, time zone drift and soft deletes — you build a foundation that analysts and data scientists can actually trust.

Next in this series: [how these dimension tables meet massive fact tables, and the architectural decisions behind performant star schemas]({{ '/insights/star-schema-design/' | relative_url }}).
