"""
Zillow Data Extractor

Downloads and processes Zillow Home Value Index (ZHVI) and 
Zillow Observed Rent Index (ZORI) data.
"""
import pandas as pd
import requests
from io import StringIO
from datetime import datetime
from typing import Optional, Dict, List, Tuple
import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from config import config, TOP_METROS


def download_csv(url: str, save_path: Optional[str] = None) -> pd.DataFrame:
    """Download CSV from URL and return as DataFrame"""
    print(f"Downloading from {url}...")
    response = requests.get(url)
    response.raise_for_status()
    
    df = pd.read_csv(StringIO(response.text))
    
    if save_path:
        df.to_csv(save_path, index=False)
        print(f"Saved raw data to {save_path}")
    
    return df


def normalize_metro_name(name: str) -> str:
    """
    Normalize metro names for matching across sources.
    Zillow uses format: "Phoenix-Mesa-Chandler, AZ"
    We want: "Phoenix, AZ"
    """
    if not isinstance(name, str):
        return ""
    
    # Get the first city before any hyphen
    parts = name.split(",")
    if len(parts) < 2:
        return name
    
    state = parts[-1].strip()
    city_part = parts[0]
    
    # Take first city (before hyphen)
    first_city = city_part.split("-")[0].strip()
    
    return f"{first_city}, {state}"


def extract_zhvi(save_raw: bool = True) -> pd.DataFrame:
    """
    Extract Zillow Home Value Index data.
    Returns DataFrame with columns: metro_name, period_date, zhvi_value
    """
    save_path = os.path.join(config.RAW_DIR, "zillow_zhvi.csv") if save_raw else None
    df = download_csv(config.ZILLOW_ZHVI_URL, save_path)
    
    # Columns are: RegionID, SizeRank, RegionName, RegionType, StateName, then date columns
    # Date columns are in format: YYYY-MM-DD
    
    # Filter to metro level only
    df = df[df["RegionType"] == "msa"].copy()
    
    # Get date columns (they start with digits)
    date_cols = [col for col in df.columns if col[0].isdigit()]
    
    # Melt to long format
    id_vars = ["RegionID", "RegionName", "StateName"]
    df_long = df.melt(
        id_vars=id_vars,
        value_vars=date_cols,
        var_name="period_date",
        value_name="zhvi_value"
    )
    
    # Add normalized metro name
    df_long["metro_name"] = df_long["RegionName"].apply(normalize_metro_name)
    
    # Convert date string to date
    df_long["period_date"] = pd.to_datetime(df_long["period_date"]).dt.date
    
    # Filter to top metros
    df_long = df_long[df_long["metro_name"].isin(TOP_METROS)]
    
    # Select final columns
    result = df_long[["metro_name", "period_date", "zhvi_value"]].copy()
    result = result.dropna(subset=["zhvi_value"])
    result = result.sort_values(["metro_name", "period_date"])
    
    print(f"Extracted {len(result)} ZHVI records for {result['metro_name'].nunique()} metros")
    
    return result


def extract_zori(save_raw: bool = True) -> pd.DataFrame:
    """
    Extract Zillow Observed Rent Index data.
    Returns DataFrame with columns: metro_name, period_date, zori_value
    """
    save_path = os.path.join(config.RAW_DIR, "zillow_zori.csv") if save_raw else None
    df = download_csv(config.ZILLOW_ZORI_URL, save_path)
    
    # Similar structure to ZHVI
    df = df[df["RegionType"] == "msa"].copy()
    
    date_cols = [col for col in df.columns if col[0].isdigit()]
    
    id_vars = ["RegionID", "RegionName", "StateName"]
    df_long = df.melt(
        id_vars=id_vars,
        value_vars=date_cols,
        var_name="period_date",
        value_name="zori_value"
    )
    
    df_long["metro_name"] = df_long["RegionName"].apply(normalize_metro_name)
    df_long["period_date"] = pd.to_datetime(df_long["period_date"]).dt.date
    df_long = df_long[df_long["metro_name"].isin(TOP_METROS)]
    
    result = df_long[["metro_name", "period_date", "zori_value"]].copy()
    result = result.dropna(subset=["zori_value"])
    result = result.sort_values(["metro_name", "period_date"])
    
    print(f"Extracted {len(result)} ZORI records for {result['metro_name'].nunique()} metros")
    
    return result


def extract_zillow_combined(save_raw: bool = True) -> pd.DataFrame:
    """
    Extract and combine ZHVI and ZORI data.
    Returns DataFrame with columns: metro_name, period_date, zhvi_value, zori_value
    """
    zhvi = extract_zhvi(save_raw)
    zori = extract_zori(save_raw)
    
    # Merge on metro_name and period_date
    combined = pd.merge(
        zhvi,
        zori,
        on=["metro_name", "period_date"],
        how="outer"
    )
    
    # Calculate price-to-rent ratio where both values exist
    mask = combined["zhvi_value"].notna() & combined["zori_value"].notna()
    combined.loc[mask, "price_to_rent_ratio"] = (
        combined.loc[mask, "zhvi_value"] / (combined.loc[mask, "zori_value"] * 12)
    ).round(2)
    
    # Save processed
    if save_raw:
        output_path = os.path.join(config.PROCESSED_DIR, "zillow_combined.csv")
        combined.to_csv(output_path, index=False)
        print(f"Saved combined data to {output_path}")
    
    print(f"Combined dataset: {len(combined)} records")
    
    return combined


def get_latest_metrics(df: pd.DataFrame) -> pd.DataFrame:
    """
    Get the latest metrics for each metro.
    Also calculates YoY change.
    """
    # Get most recent date for each metro
    latest = df.groupby("metro_name")["period_date"].max().reset_index()
    latest.columns = ["metro_name", "latest_date"]
    
    # Join to get latest values
    result = pd.merge(
        latest,
        df,
        left_on=["metro_name", "latest_date"],
        right_on=["metro_name", "period_date"]
    )
    
    # Calculate YoY change
    for metro in result["metro_name"].unique():
        latest_date = result.loc[result["metro_name"] == metro, "period_date"].iloc[0]
        year_ago = pd.Timestamp(latest_date) - pd.DateOffset(years=1)
        
        # Find closest date to year ago
        metro_data = df[df["metro_name"] == metro].copy()
        metro_data["date_diff"] = abs(pd.to_datetime(metro_data["period_date"]) - year_ago)
        closest_row = metro_data.loc[metro_data["date_diff"].idxmin()]
        
        if closest_row["zhvi_value"] and result.loc[result["metro_name"] == metro, "zhvi_value"].iloc[0]:
            yoy_change = (
                (result.loc[result["metro_name"] == metro, "zhvi_value"].iloc[0] - closest_row["zhvi_value"]) 
                / closest_row["zhvi_value"] * 100
            )
            result.loc[result["metro_name"] == metro, "zhvi_yoy_change"] = round(yoy_change, 2)
    
    return result


if __name__ == "__main__":
    print("=" * 60)
    print("Zillow Data Extraction")
    print("=" * 60)
    
    # Extract combined data
    combined = extract_zillow_combined()
    
    # Get latest metrics
    latest = get_latest_metrics(combined)
    
    print("\n" + "=" * 60)
    print("Latest Metrics Sample:")
    print("=" * 60)
    print(latest[["metro_name", "zhvi_value", "zori_value", "price_to_rent_ratio", "zhvi_yoy_change"]].head(10))
    
    # Show date range
    print(f"\nData range: {combined['period_date'].min()} to {combined['period_date'].max()}")
