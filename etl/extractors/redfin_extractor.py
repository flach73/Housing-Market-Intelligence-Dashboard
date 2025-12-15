"""
Redfin Data Extractor

Downloads and processes Redfin market tracker data.
Provides: median sale price, homes sold, inventory, days on market, price drops
"""
import pandas as pd
import requests
import gzip
from io import BytesIO
from datetime import datetime
from typing import Optional
import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from config import config, TOP_METROS


def download_redfin_data(save_path: Optional[str] = None) -> pd.DataFrame:
    """
    Download and decompress Redfin market tracker data.
    Returns DataFrame with all metros and metrics.
    """
    print(f"Downloading Redfin data from {config.REDFIN_URL}...")
    
    response = requests.get(config.REDFIN_URL, stream=True)
    response.raise_for_status()
    
    # Decompress gzip
    compressed = BytesIO(response.content)
    with gzip.open(compressed, 'rt') as f:
        df = pd.read_csv(f, sep='\t')
    
    print(f"Downloaded {len(df)} records")
    
    if save_path:
        df.to_csv(save_path, index=False)
        print(f"Saved raw data to {save_path}")
    
    return df


def normalize_redfin_metro(name: str) -> str:
    """
    Normalize Redfin metro names to match our standard format.
    Redfin uses: "Phoenix, AZ metro area" or "Phoenix, AZ"
    We want: "Phoenix, AZ"
    """
    if not isinstance(name, str):
        return ""
    
    # Remove " metro area" suffix
    name = name.replace(" metro area", "").strip()
    
    return name


def extract_redfin_metrics(save_raw: bool = True) -> pd.DataFrame:
    """
    Extract and process Redfin market metrics.
    
    Returns DataFrame with columns:
    - metro_name
    - period_date
    - median_sale_price
    - median_list_price
    - median_price_per_sqft
    - homes_sold
    - new_listings
    - active_inventory
    - median_days_on_market
    - pct_sold_above_list
    - pct_price_drops
    - months_of_supply
    """
    save_path = os.path.join(config.RAW_DIR, "redfin_metro.csv") if save_raw else None
    df = download_redfin_data(save_path)
    
    # Filter to metro level
    # Redfin has: property_type, region_type
    df = df[df["region_type"] == "metro"].copy()
    
    # Filter to residential (all residential or single family)
    df = df[df["property_type"].isin(["All Residential", "Single Family Residential"])].copy()
    
    # Prefer "All Residential" where available
    df = df.sort_values(["region", "period_end", "property_type"])
    df = df.drop_duplicates(subset=["region", "period_end"], keep="first")
    
    # Normalize metro names
    df["metro_name"] = df["region"].apply(normalize_redfin_metro)
    
    # Filter to top metros
    df = df[df["metro_name"].isin(TOP_METROS)].copy()
    
    # Convert date
    df["period_date"] = pd.to_datetime(df["period_end"]).dt.date
    
    # Select and rename columns
    column_mapping = {
        "metro_name": "metro_name",
        "period_date": "period_date",
        "median_sale_price": "median_sale_price",
        "median_list_price": "median_list_price",
        "median_ppsf": "median_price_per_sqft",
        "homes_sold": "homes_sold",
        "new_listings": "new_listings",
        "inventory": "active_inventory",
        "median_dom": "median_days_on_market",
        "sold_above_list": "pct_sold_above_list",
        "price_drops": "pct_price_drops",
        "months_of_supply": "months_of_supply",
    }
    
    # Map available columns
    available_cols = {k: v for k, v in column_mapping.items() if k in df.columns or k == "metro_name" or k == "period_date"}
    
    # Create result with available columns
    result = df[list(available_cols.keys())].copy()
    result = result.rename(columns=available_cols)
    
    # Convert percentages (Redfin may report as decimals or percentages)
    for col in ["pct_sold_above_list", "pct_price_drops"]:
        if col in result.columns:
            # If values look like decimals (< 1), convert to percentage
            if result[col].max() < 2:
                result[col] = result[col] * 100
    
    # Sort
    result = result.sort_values(["metro_name", "period_date"])
    
    # Save processed
    if save_raw:
        output_path = os.path.join(config.PROCESSED_DIR, "redfin_metrics.csv")
        result.to_csv(output_path, index=False)
        print(f"Saved processed data to {output_path}")
    
    print(f"Extracted {len(result)} Redfin records for {result['metro_name'].nunique()} metros")
    
    return result


def get_latest_redfin_metrics(df: pd.DataFrame) -> pd.DataFrame:
    """
    Get the latest metrics for each metro from Redfin data.
    """
    latest_date = df.groupby("metro_name")["period_date"].max().reset_index()
    latest_date.columns = ["metro_name", "latest_date"]
    
    result = pd.merge(
        latest_date,
        df,
        left_on=["metro_name", "latest_date"],
        right_on=["metro_name", "period_date"]
    )
    
    return result


if __name__ == "__main__":
    print("=" * 60)
    print("Redfin Data Extraction")
    print("=" * 60)
    
    # Extract data
    metrics = extract_redfin_metrics()
    
    # Show sample
    print("\n" + "=" * 60)
    print("Latest Metrics Sample:")
    print("=" * 60)
    
    latest = get_latest_redfin_metrics(metrics)
    cols_to_show = ["metro_name", "period_date", "median_sale_price", "median_days_on_market", "active_inventory"]
    cols_available = [c for c in cols_to_show if c in latest.columns]
    print(latest[cols_available].head(10))
    
    print(f"\nData range: {metrics['period_date'].min()} to {metrics['period_date'].max()}")
