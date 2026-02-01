"""
Dataset Analyzer
Runs ONCE and returns RAW METRICS (not text!)
"""
import pandas as pd
import numpy as np
import time
from typing import Dict, Any


def analyze_dataset(file_path: str) -> Dict[str, Any]:
    start_time = time.time()

    df = pd.read_csv(file_path)

    rows = len(df)
    columns = len(df.columns)

    # Missing values
    missing_values = df.isnull().sum().to_dict()
    missing_percent = (df.isnull().sum() / rows * 100).to_dict()

    # Duplicates
    duplicates = int(df.duplicated().sum())
    duplicate_percent = float(duplicates / rows * 100) if rows else 0.0

    # Column types
    column_types = df.dtypes.astype(str).to_dict()
    numeric_columns = df.select_dtypes(include=[np.number]).columns.tolist()
    categorical_columns = df.select_dtypes(include=["object"]).columns.tolist()

    statistics = {}
    outliers = {}

    for col in numeric_columns:
        col_data = df[col].dropna()
        if col_data.empty:
            continue

        statistics[col] = {
            "mean": float(col_data.mean()),
            "median": float(col_data.median()),
            "std": float(col_data.std()),
            "min": float(col_data.min()),
            "max": float(col_data.max()),
        }

        q1, q3 = col_data.quantile([0.25, 0.75])
        iqr = q3 - q1
        lower, upper = q1 - 1.5 * iqr, q3 + 1.5 * iqr

        outlier_count = int(((col_data < lower) | (col_data > upper)).sum())
        if outlier_count > 0:
            outliers[col] = outlier_count

    metrics = {
        "rows": rows,
        "columns": columns,
        "column_names": df.columns.tolist(),
        "column_types": column_types,
        "numeric_columns": numeric_columns,
        "categorical_columns": categorical_columns,
        "missing": {k: int(v) for k, v in missing_values.items() if v > 0},
        "missing_percent": {k: float(v) for k, v in missing_percent.items() if v > 0},
        "duplicates": duplicates,
        "duplicate_percent": round(duplicate_percent, 2),
        "outliers": outliers,
        "statistics": statistics,
        "memory_usage_mb": round(df.memory_usage(deep=True).sum() / 1024 / 1024, 2),
    }

    severity = {"critical": [], "moderate": [], "minor": []}

    for col, pct in metrics["missing_percent"].items():
        if pct > 50:
            severity["critical"].append(col)
        elif pct > 10:
            severity["moderate"].append(col)
        else:
            severity["minor"].append(col)

    if duplicates > 0:
        severity["minor"].append("duplicates")

    metrics["severity"] = severity

    health_score = 100
    health_score -= len(severity["critical"]) * 30
    health_score -= len(severity["moderate"]) * 10
    health_score -= len(severity["minor"]) * 2
    health_score -= min(duplicate_percent, 20)

    metrics["health_score"] = max(0, int(health_score))

    # 🔑 CRITICAL FLAGS FOR UI + AGENT
    metrics["analysis_complete"] = True
    metrics["recommendations_ready"] = False
    metrics["analysis_time_sec"] = round(time.time() - start_time, 2)

    return metrics
