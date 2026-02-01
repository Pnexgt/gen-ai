"""
Query Validator
NEVER blocks valid questions
"""

from typing import Dict, Any, Tuple, Optional


class QueryValidator:
    def __init__(self, metrics: Dict[str, Any]):
        self.metrics = metrics

    def validate(self, intent: str) -> Tuple[bool, Optional[str]]:
        """
        Returns:
        (True, None) → allowed
        (False, reason) → blocked with explanation
        """

        missing_count = sum(self.metrics.get("missing", {}).values())
        duplicates = self.metrics.get("duplicates", 0)
        severity = self.metrics.get("severity", {})

        has_issues = (
            missing_count > 0
            or duplicates > 0
            or len(severity.get("critical", [])) > 0
            or len(severity.get("moderate", [])) > 0
            or len(severity.get("minor", [])) > 0
        )

        # Intents that REQUIRE issues
        if intent in {"FIX", "PRIORITY", "SEVERITY", "IMPACT"}:
            if not has_issues:
                return False, "there are no data quality issues in this dataset"

        return True, None
