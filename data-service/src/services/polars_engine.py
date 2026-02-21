import polars as pl
import io
import json
from typing import List, Dict, Any, Optional


class PolarsEngine:

    # -------------------------------------------------------------------------
    # Catalogue of available operations
    # -------------------------------------------------------------------------
    OPERATIONS = {
        "filter": {
            "label": "Filter Rows",
            "category": "Transform",
            "description": "Keep only rows that match a condition.",
            "params": [
                {"name": "column", "type": "column", "label": "Column"},
                {
                    "name": "operator",
                    "type": "select",
                    "label": "Condition",
                    "options": ["equals", "not_equals", "greater_than", "less_than",
                                "contains", "not_contains", "is_null", "is_not_null"],
                },
                {"name": "value", "type": "string", "label": "Value", "optional": True},
            ],
        },
        "rename_column": {
            "label": "Rename Column",
            "category": "Transform",
            "description": "Rename a column to a new name.",
            "params": [
                {"name": "old_name", "type": "column", "label": "Original Name"},
                {"name": "new_name", "type": "string", "label": "New Name"},
            ],
        },
        "drop_column": {
            "label": "Drop Column",
            "category": "Transform",
            "description": "Remove a column from the dataset.",
            "params": [
                {"name": "column", "type": "column_multi", "label": "Column(s) to Drop"},
            ],
        },
        "select_columns": {
            "label": "Select Columns",
            "category": "Transform",
            "description": "Keep only the specified columns.",
            "params": [
                {"name": "columns", "type": "column_multi", "label": "Columns to Keep"},
            ],
        },
        "fill_null": {
            "label": "Fill Null",
            "category": "Clean",
            "description": "Replace null/missing values in a column.",
            "params": [
                {"name": "column", "type": "column", "label": "Column"},
                {"name": "fill_value", "type": "string", "label": "Fill Value"},
            ],
        },
        "cast_type": {
            "label": "Cast Type",
            "category": "Transform",
            "description": "Change the data type of a column.",
            "params": [
                {"name": "column", "type": "column", "label": "Column"},
                {
                    "name": "to_type",
                    "type": "select",
                    "label": "Target Type",
                    "options": ["Int64", "Float64", "Utf8", "Boolean", "Date", "Datetime"],
                },
            ],
        },
        "sort": {
            "label": "Sort",
            "category": "Transform",
            "description": "Sort the dataset by one or more columns.",
            "params": [
                {"name": "column", "type": "column", "label": "Sort By"},
                {
                    "name": "ascending",
                    "type": "select",
                    "label": "Order",
                    "options": ["ascending", "descending"],
                },
            ],
        },
        "drop_duplicates": {
            "label": "Drop Duplicates",
            "category": "Clean",
            "description": "Remove duplicate rows, optionally on specific columns.",
            "params": [
                {"name": "subset", "type": "column_multi", "label": "Subset Columns (optional)", "optional": True},
            ],
        },
        "aggregate": {
            "label": "Aggregate",
            "category": "Aggregate",
            "description": "Group rows and compute aggregations.",
            "params": [
                {"name": "group_by", "type": "column_multi", "label": "Group By Columns"},
                {"name": "agg_col", "type": "column", "label": "Aggregate Column"},
                {
                    "name": "agg_fn",
                    "type": "select",
                    "label": "Function",
                    "options": ["sum", "mean", "count", "min", "max", "std", "first", "last"],
                },
                {"name": "result_col", "type": "string", "label": "Result Column Name"},
            ],
        },
        "add_column": {
            "label": "Add Column",
            "category": "Transform",
            "description": "Add a new computed column using a Polars expression string.",
            "params": [
                {"name": "new_col_name", "type": "string", "label": "New Column Name"},
                {"name": "expression", "type": "string", "label": "Expression (e.g. col_a * 2)"},
            ],
        },
        "join": {
            "label": "Join",
            "category": "Combine",
            "description": "Join this dataset with another dataset.",
            "params": [
                {"name": "right_dataset_id", "type": "dataset", "label": "Dataset to Join"},
                {"name": "left_on", "type": "column", "label": "Left Key Column"},
                {"name": "right_on", "type": "string", "label": "Right Key Column"},
                {
                    "name": "how",
                    "type": "select",
                    "label": "Join Type",
                    "options": ["inner", "left", "outer", "cross"],
                },
            ],
        },
    }

    # -------------------------------------------------------------------------
    # Load data
    # -------------------------------------------------------------------------
    @staticmethod
    def load_data(file_content: bytes, filename: str) -> pl.DataFrame:
        lower = filename.lower()
        if lower.endswith(".csv"):
            # Try to detect common delimiters or fallback
            # We try UTF-8 first for sampling, then latin-1 if it fails
            try:
                sample = file_content[:2000].decode("utf-8")
            except UnicodeDecodeError:
                sample = file_content[:2000].decode("latin-1", errors="ignore")
            
            separator = ","
            if sample.count(";") > sample.count(","):
                separator = ";"
            
            # Polars expects UTF-8. If the content is not UTF-8,
            # we try to decode and re-encode, or use ignore_errors.
            encodings = ["utf-8", "latin-1"]
            
            last_err = None
            for enc in encodings:
                try:
                    data = file_content
                    if enc != "utf-8":
                        # If not utf-8, decode and re-encode to utf-8 bytes for polars
                        text = file_content.decode(enc, errors="replace")
                        data = text.encode("utf-8")
                    
                    # 1. Standard attempt with detected separator
                    try:
                        return pl.read_csv(
                            io.BytesIO(data),
                            separator=separator,
                            infer_schema_length=10000,
                            truncate_ragged_lines=True
                        )
                    except Exception:
                        # 2. If structural failure (like "not properly escaped"), 
                        # try disabling quote parsing. This handles messy legacy data.
                        return pl.read_csv(
                            io.BytesIO(data),
                            separator=separator,
                            quote_char=None,
                            infer_schema_length=10000,
                            truncate_ragged_lines=True
                        )
                except Exception as e:
                    last_err = e
                    continue
            
            # Final fallback if all failed: try with common separator but ignore everything
            try:
                return pl.read_csv(
                    io.BytesIO(file_content),
                    separator=separator,
                    infer_schema_length=0,
                    ignore_errors=True,
                    truncate_ragged_lines=True
                )
            except Exception:
                raise last_err or Exception("Failed to parse CSV with any encoding or structure")
        elif lower.endswith((".xlsx", ".xls")):
            return pl.read_excel(io.BytesIO(file_content))
        elif lower.endswith(".parquet"):
            return pl.read_parquet(io.BytesIO(file_content))
        elif lower.endswith(".json"):
            return pl.read_json(io.BytesIO(file_content))
        else:
            raise ValueError(f"Unsupported file type: {filename}")

    # -------------------------------------------------------------------------
    # Apply a single step
    # -------------------------------------------------------------------------
    @staticmethod
    def apply_step(df: pl.DataFrame, step: Dict[str, Any]) -> pl.DataFrame:
        t = step.get("type", "")
        p = step.get("params", {})

        if t == "filter":
            col = p.get("column")
            op = p.get("operator")
            val = p.get("value")
            if op == "equals":
                df = df.filter(pl.col(col).cast(pl.Utf8) == str(val))
            elif op == "not_equals":
                df = df.filter(pl.col(col).cast(pl.Utf8) != str(val))
            elif op == "greater_than":
                df = df.filter(pl.col(col) > _try_num(val))
            elif op == "less_than":
                df = df.filter(pl.col(col) < _try_num(val))
            elif op == "contains":
                df = df.filter(pl.col(col).cast(pl.Utf8).str.contains(str(val)))
            elif op == "not_contains":
                df = df.filter(~pl.col(col).cast(pl.Utf8).str.contains(str(val)))
            elif op == "is_null":
                df = df.filter(pl.col(col).is_null())
            elif op == "is_not_null":
                df = df.filter(pl.col(col).is_not_null())

        elif t == "rename_column":
            df = df.rename({p["old_name"]: p["new_name"]})

        elif t == "drop_column":
            cols = p.get("column", [])
            if isinstance(cols, str):
                cols = [cols]
            df = df.drop(cols)

        elif t == "select_columns":
            cols = p.get("columns", [])
            if isinstance(cols, str):
                cols = [cols]
            df = df.select(cols)

        elif t == "fill_null":
            col = p.get("column")
            val = p.get("fill_value", "")
            df = df.with_columns(pl.col(col).fill_null(pl.lit(val)))

        elif t == "cast_type":
            col = p.get("column")
            to_type = p.get("to_type", "Utf8")
            dtype_map = {
                "Int64": pl.Int64, "Float64": pl.Float64, "Utf8": pl.Utf8,
                "Boolean": pl.Boolean, "Date": pl.Date, "Datetime": pl.Datetime,
            }
            dtype = dtype_map.get(to_type, pl.Utf8)
            df = df.with_columns(pl.col(col).cast(dtype, strict=False))

        elif t == "sort":
            col = p.get("column")
            asc = p.get("ascending", "ascending") == "ascending"
            df = df.sort(col, descending=not asc)

        elif t == "drop_duplicates":
            subset = p.get("subset") or None
            if isinstance(subset, str):
                subset = [subset] if subset else None
            if subset == []:
                subset = None
            df = df.unique(subset=subset)

        elif t == "aggregate":
            group_by = p.get("group_by", [])
            if isinstance(group_by, str):
                group_by = [group_by]
            agg_col = p.get("agg_col")
            agg_fn = p.get("agg_fn", "sum")
            result_col = p.get("result_col", f"{agg_fn}_{agg_col}")
            fn_map = {
                "sum": pl.col(agg_col).sum(),
                "mean": pl.col(agg_col).mean(),
                "count": pl.col(agg_col).count(),
                "min": pl.col(agg_col).min(),
                "max": pl.col(agg_col).max(),
                "std": pl.col(agg_col).std(),
                "first": pl.col(agg_col).first(),
                "last": pl.col(agg_col).last(),
            }
            agg_expr = fn_map.get(agg_fn, pl.col(agg_col).sum()).alias(result_col)
            df = df.group_by(group_by).agg(agg_expr)

        elif t == "add_column":
            new_col_name = p.get("new_col_name", "new_col")
            expression = p.get("expression", "")
            # Safe eval: only allow simple arithmetic on columns
            expr = _parse_expression(expression, new_col_name)
            if expr is not None:
                df = df.with_columns(expr)

        # join is handled externally (needs right df)

        return df

    # -------------------------------------------------------------------------
    # Apply full chain of steps (no join support — joins handled in API)
    # -------------------------------------------------------------------------
    @staticmethod
    def apply_steps(df: pl.DataFrame, steps: List[Dict[str, Any]]) -> pl.DataFrame:
        for step in steps:
            if step.get("type") != "join":
                df = PolarsEngine.apply_step(df, step)
        return df

    # -------------------------------------------------------------------------
    # Preview helper
    # -------------------------------------------------------------------------
    @staticmethod
    def get_preview(df: pl.DataFrame, limit: int = 50) -> Dict[str, Any]:
        preview_df = df.head(limit)
        rows = []
        for row in preview_df.iter_rows(named=True):
            rows.append({k: (None if v is None else str(v) if not isinstance(v, (int, float, bool)) else v)
                         for k, v in row.items()})
        return {
            "columns": df.columns,
            "rows": rows,
            "total_rows": len(df),
            "dtypes": {col: str(dtype) for col, dtype in zip(df.columns, df.dtypes)},
            "shape": {"rows": df.height, "cols": df.width},
        }

    @staticmethod
    def df_to_csv_bytes(df: pl.DataFrame) -> bytes:
        buf = io.BytesIO()
        df.write_csv(buf)
        return buf.getvalue()


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _try_num(val: Any):
    try:
        return float(val)
    except Exception:
        return val


def _parse_expression(expression: str, alias: str):
    """Very simple safe expression parser: col_a + col_b, col_a * 2, etc."""
    import re
    try:
        # Replace column names with pl.col(...)
        tokens = re.split(r"(\s*[\+\-\*/]\s*)", expression)
        parts = []
        for tok in tokens:
            tok = tok.strip()
            if tok in ("+", "-", "*", "/", ""):
                parts.append(tok)
            elif re.match(r"^-?\d+(\.\d+)?$", tok):
                parts.append(pl.lit(float(tok)))
            else:
                parts.append(pl.col(tok))

        if not parts:
            return None

        result = parts[0]
        i = 1
        while i < len(parts) - 1:
            op = parts[i]
            right = parts[i + 1]
            if op == "+":
                result = result + right
            elif op == "-":
                result = result - right
            elif op == "*":
                result = result * right
            elif op == "/":
                result = result / right
            i += 2

        return result.alias(alias)
    except Exception:
        return None
