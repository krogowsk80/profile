---
title: "An approach to handling data quality in ETL pipelines"
seo_title: "Handling data quality in ETL pipelines | Krzysztof Rogowski"
description: >-
  A structured approach to data quality in ETL pipelines: profiling, translation
  rule mapping tables, Type 2 corrections, issue logging, reporting and external API
  enrichment.
order: 4
topic: "Data engineering"
reading_time: "7 min read"
---

Data quality is the cornerstone of any successful data-driven initiative. Accurate, complete and reliable data is essential for analytics, decision-making and operational processes. This article outlines an approach to handling data quality issues — invalid city names, missing or incorrect postal codes, inconsistent field values — in modern ETL pipelines.

Where a third-party data quality utility is available, it is usually worth using it, following your organisation’s guidelines and best practices. When you build your own rules, this is the structure I recommend.

## 1. Use data profiling to identify issues

Before addressing data quality issues, you need to understand your data. Data profiling uncovers not only data types and volumes, but also patterns, anomalies and valid value ranges for each field. The list of valid values then becomes the basis for data quality rules.

Actions to take:

- Identify valid values for fields such as city names or postal codes.
- Detect missing, null or out-of-range values.
- Highlight inconsistencies such as misspelled categories (for example, “Mal” instead of “Male”).

## 2. Define a data quality translation rule mapping table

Standardising corrections is crucial for repeatability and transparency. A **data quality translation rule mapping table** does this by explicitly documenting every transformation.

Key fields to include:

- **Column Name** — the field to correct (for example, `CITY`).
- **Source Name** — the origin of the data (for example, `Customer_Survey`).
- **Source Value** — the invalid or inconsistent value (for example, `toront`).
- **Target Value** — the corrected value (for example, `Toronto`).
- **Create Date** — when the rule was defined.
- **Enabled Flag** — whether the rule is active.

This approach ensures consistent corrections across ETL processes. Deploy the table in your ETL schema or a dedicated data quality schema.

### Example: creating a Delta table for data quality rules in Databricks

To manage data quality rules efficiently, store them in a Delta table for versioning, scalability and query performance. In practice, the rules should live in a table, CSV or JSON file, loaded into a DataFrame and cached for performance. For simplicity, this example builds a small DataFrame directly.

```python
from pyspark.sql.types import StructType, StructField, StringType, DateType, BooleanType

# Define the schema for the data quality rules
rules_schema = StructType([
    StructField("column_name", StringType(), True),
    StructField("source_name", StringType(), True),
    StructField("source_value", StringType(), True),
    StructField("target_value", StringType(), True),
    StructField("create_date", DateType(), True),
    StructField("enabled_flag", BooleanType(), True)
])

# Create a sample dataset of data quality rules
rules_data = [
    ("CITY", "external_source", "toront", "Toronto", "2024-12-01", True),
    ("CITY", "external_source", "toronto", "Toronto", "2024-12-01", True),
]

# Create a DataFrame with the sample data
df_dq_rules = spark.createDataFrame(rules_data, schema=rules_schema)
```

## 3. Integrate data quality rules into ETL processes

Incorporate the translation rules as a step in your ETL pipeline. Load original data rows into a staging table and apply corrections in subsequent processing.

For example, a function that applies a translation rule:

```python
def translate_dq_rule(dfSrc, strSrcColumn, dfDqTranslation):
    """
    Arguments:
        dfSrc: DataFrame pointing to the data to be corrected.
        strSrcColumn: Column in dfSrc to look up against source_value.
        dfDqTranslation: DataFrame with data quality translations.
    Result:
        DataFrame with the data quality translation applied for the given field.
    Sample:
        dfSrc = translate_dq_rule(dfSrc, "CITY", dfDqTranslation)
    """
    # Apply translation
    # TODO: join dfSrc to dfDqTranslation on strSrcColumn = source_value
    return dfSrc
```

Recommended practices:

- Apply corrections as **Type 2 Slowly Changing Dimensions (SCD)** to preserve the original row and track changes. This gives a complete audit trail of both raw and corrected data.
- Keep data quality transformations in a separate library file with other user-defined functions (UDFs) so they can be shared across notebooks and projects. For example, you can import a library notebook with `%run ../../libs/nt_library_DataQuality`.

## 4. Track data quality issues

Enhance the ETL process to log every data quality issue detected during loading. Keep detailed records or generate summary reports showing the number of issues per field.

Benefits:

- Transparency into the health of your dataset.
- Visibility of recurring issues that need systemic fixes, such as data entry errors.

## 5. Generate data quality reports

Set up regular reporting on key data quality metrics:

- The number of corrections applied by field.
- Trends in data quality over time.
- New or unexpected values in categorical columns.

These reports help teams monitor improvements and address emerging problems.

## 6. Leverage external APIs for advanced corrections

For fields such as addresses, enrich your data through external APIs. A postal service API, for example, can validate and correct addresses against authoritative databases.

Best practices:

- Maintain a mapping of API corrections for review and approval, to prevent overcorrection.
- Use APIs selectively on high-value fields to balance cost and quality.

An example workflow for address validation:

1. **Original data:** load raw records into a staging table.
2. **Profile data:** identify invalid or incomplete addresses.
3. **Enrich data:** query the API for potential corrections.
4. **Review and approve:** put a manual review step in place for corrections where it is needed.
5. **Apply corrections:** update the data as a Type 2 change in the main table.

## Conclusion

Handling data quality issues requires a structured, scalable approach. Data profiling, rule-based transformations, external APIs and detailed reporting all help organisations improve the accuracy and reliability of their datasets. With these steps built into the ETL pipeline, you are well equipped to tackle complex data quality problems and turn them into better business outcomes.
