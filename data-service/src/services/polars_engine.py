import polars as pl
import io
import requests
from typing import List, Dict, Any
from src.core import config

class PolarsEngine:
    @staticmethod
    def load_data(file_content: bytes, file_type: str) -> pl.DataFrame:
        if file_type == "csv":
            return pl.read_csv(io.BytesIO(file_content))
        elif file_type in ["xls", "xlsx"]:
            return pl.read_excel(io.BytesIO(file_content))
        else:
            raise ValueError(f"Unsupported file type: {file_type}")

    @staticmethod
    def apply_transformations(df: pl.DataFrame, steps: List[Dict[str, Any]]) -> pl.DataFrame:
        for step in steps:
            step_type = step.get("type")
            
            if step_type == "rename_column":
                old_name = step.get("old_name")
                new_name = step.get("new_name")
                if old_name and new_name:
                    df = df.rename({old_name: new_name})
            
            elif step_type == "drop_column":
                column = step.get("column")
                if column:
                    df = df.drop(column)
            
            elif step_type == "filter":
                column = step.get("column")
                operator = step.get("operator")
                value = step.get("value")
                # Basic filtering logic
                if operator == "equals":
                    df = df.filter(pl.col(column) == value)
            
            # Add more transformations as needed
            
        return df

    @staticmethod
    def get_preview(df: pl.DataFrame, limit: int = 10) -> Dict[str, Any]:
        return {
            "columns": df.columns,
            "data": df.head(limit).to_dicts(),
            "schema": str(df.schema)
        }
