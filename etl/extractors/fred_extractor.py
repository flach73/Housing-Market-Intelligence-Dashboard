"""
FRED (Federal Reserve Economic Data) Extractor

Extracts mortgage rates and other economic indicators from FRED API.
Requires free API key from https://fred.stlouisfed.org/docs/api/api_key.html
"""
import pandas as pd
import requests
from datetime import datetime, timedelta
from typing import Optional, List
import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from config import config


# FRED Series IDs
SERIES = {
    "MORTGAGE30US": "30-Year Fixed Rate Mortgage Average",
    "MORTGAGE15US": "15-Year Fixed Rate Mortgage Average",
    "FEDFUNDS": "Federal Funds Effective Rate",
    "CPIAUCSL": "Consumer Price Index",
    "UNRATE": "Unemployment Rate",
}


def fetch_fred_series(
    series_id: str,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    api_key: Optional[str] = None
) -> pd.DataFrame:
    """
    Fetch a single series from FRED API.
    
    Args:
        series_id: FRED series ID (e.g., "MORTGAGE30US")
        start_date: Start date in YYYY-MM-DD format
        end_date: End date in YYYY-MM-DD format
        api_key: FRED API key (uses config if not provided)
    
    Returns:
        DataFrame with columns: date, value
    """
    api_key = api_key or config.FRED_API_KEY
    
    if not api_key:
        raise ValueError(
            "FRED API key required. Get one free at: "
            "https://fred.stlouisfed.org/docs/api/api_key.html"
        )
    
    # Default to 5 years of data
    if not start_date:
        start_date = (datetime.now() - timedelta(days=5*365)).strftime("%Y-%m-%d")
    if not end_date:
        end_date = datetime.now().strftime("%Y-%m-%d")
    
    params = {
        "series_id": series_id,
        "api_key": api_key,
        "file_type": "json",
        "observation_start": start_date,
        "observation_end": end_date,
    }
    
    print(f"Fetching FRED series: {series_id} ({SERIES.get(series_id, 'Unknown')})")
    
    response = requests.get(config.FRED_BASE_URL, params=params)
    response.raise_for_status()
    
    data = response.json()
    observations = data.get("observations", [])
    
    if not observations:
        print(f"  Warning: No data returned for {series_id}")
        return pd.DataFrame(columns=["date", "value"])
    
    df = pd.DataFrame(observations)
    df["date"] = pd.to_datetime(df["date"]).dt.date
    df["value"] = pd.to_numeric(df["value"], errors="coerce")
    
    # Drop missing values (FRED uses "." for missing)
    df = df.dropna(subset=["value"])
    
    print(f"  Retrieved {len(df)} observations from {df['date'].min()} to {df['date'].max()}")
    
    return df[["date", "value"]]


def extract_mortgage_rates(
    api_key: Optional[str] = None,
    save_raw: bool = True
) -> pd.DataFrame:
    """
    Extract mortgage rates from FRED.
    Returns DataFrame with columns: period_date, mortgage_30yr_rate, mortgage_15yr_rate
    """
    api_key = api_key or config.FRED_API_KEY
    
    # Get 30-year rate
    rate_30 = fetch_fred_series("MORTGAGE30US", api_key=api_key)
    rate_30 = rate_30.rename(columns={"value": "mortgage_30yr_rate"})
    
    # Get 15-year rate
    rate_15 = fetch_fred_series("MORTGAGE15US", api_key=api_key)
    rate_15 = rate_15.rename(columns={"value": "mortgage_15yr_rate"})
    
    # Merge
    combined = pd.merge(
        rate_30,
        rate_15,
        on="date",
        how="outer"
    )
    combined = combined.rename(columns={"date": "period_date"})
    combined = combined.sort_values("period_date")
    
    if save_raw:
        output_path = os.path.join(config.PROCESSED_DIR, "mortgage_rates.csv")
        combined.to_csv(output_path, index=False)
        print(f"Saved mortgage rates to {output_path}")
    
    return combined


def extract_economic_indicators(
    api_key: Optional[str] = None,
    save_raw: bool = True
) -> pd.DataFrame:
    """
    Extract economic indicators (unemployment, CPI, etc.) from FRED.
    """
    api_key = api_key or config.FRED_API_KEY
    
    # Unemployment
    unemployment = fetch_fred_series("UNRATE", api_key=api_key)
    unemployment = unemployment.rename(columns={"value": "unemployment_rate"})
    
    # Fed Funds Rate
    fed_rate = fetch_fred_series("FEDFUNDS", api_key=api_key)
    fed_rate = fed_rate.rename(columns={"value": "fed_funds_rate"})
    
    # Merge
    combined = pd.merge(
        unemployment,
        fed_rate,
        on="date",
        how="outer"
    )
    combined = combined.rename(columns={"date": "period_date"})
    combined = combined.sort_values("period_date")
    
    if save_raw:
        output_path = os.path.join(config.PROCESSED_DIR, "economic_indicators.csv")
        combined.to_csv(output_path, index=False)
        print(f"Saved economic indicators to {output_path}")
    
    return combined


def get_current_mortgage_rate(api_key: Optional[str] = None) -> dict:
    """
    Get the most recent mortgage rates.
    Returns dict with rate_30yr, rate_15yr, as_of_date
    """
    api_key = api_key or config.FRED_API_KEY
    
    # Just get last month of data
    start = (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d")
    
    rate_30 = fetch_fred_series("MORTGAGE30US", start_date=start, api_key=api_key)
    rate_15 = fetch_fred_series("MORTGAGE15US", start_date=start, api_key=api_key)
    
    return {
        "rate_30yr": rate_30["value"].iloc[-1] if len(rate_30) > 0 else None,
        "rate_15yr": rate_15["value"].iloc[-1] if len(rate_15) > 0 else None,
        "as_of_date": rate_30["date"].iloc[-1] if len(rate_30) > 0 else None,
    }


# Alternative: Hardcoded fallback if no API key
def get_fallback_mortgage_rates() -> pd.DataFrame:
    """
    Fallback mortgage rate data if FRED API is unavailable.
    Uses historical data that can be manually updated.
    """
    print("Using fallback mortgage rate data (no API key provided)")
    
    # Sample data - update periodically
    data = {
        "period_date": pd.date_range(start="2020-01-01", end="2024-12-01", freq="MS"),
        "mortgage_30yr_rate": [
            3.72, 3.45, 3.50, 3.31, 3.23, 3.13, 2.98, 2.94, 2.89, 2.81, 2.77, 2.68,  # 2020
            2.74, 2.81, 3.08, 3.06, 2.96, 2.98, 2.87, 2.84, 2.88, 3.07, 3.10, 3.11,  # 2021
            3.45, 3.76, 4.17, 5.10, 5.23, 5.70, 5.30, 5.22, 6.11, 6.90, 6.61, 6.42,  # 2022
            6.27, 6.32, 6.60, 6.27, 6.43, 6.71, 6.84, 7.07, 7.31, 7.62, 7.44, 6.82,  # 2023
            6.69, 6.77, 6.87, 6.99, 7.06, 6.92, 6.78, 6.47, 6.18, 6.32, 6.84, 6.91,  # 2024
        ][:len(pd.date_range(start="2020-01-01", end="2024-12-01", freq="MS"))],
    }
    
    df = pd.DataFrame(data)
    df["mortgage_15yr_rate"] = df["mortgage_30yr_rate"] - 0.65  # Approximate spread
    df["period_date"] = df["period_date"].dt.date
    
    return df


if __name__ == "__main__":
    print("=" * 60)
    print("FRED Data Extraction")
    print("=" * 60)
    
    api_key = config.FRED_API_KEY
    
    if api_key:
        # Extract with API
        rates = extract_mortgage_rates(api_key)
        indicators = extract_economic_indicators(api_key)
        
        print("\n" + "=" * 60)
        print("Current Rates:")
        print("=" * 60)
        current = get_current_mortgage_rate(api_key)
        print(f"30-Year Rate: {current['rate_30yr']}%")
        print(f"15-Year Rate: {current['rate_15yr']}%")
        print(f"As of: {current['as_of_date']}")
    else:
        print("\nNo FRED API key found. Using fallback data.")
        print("Get a free key at: https://fred.stlouisfed.org/docs/api/api_key.html")
        
        rates = get_fallback_mortgage_rates()
        print(f"\nFallback data: {len(rates)} monthly records")
        print(rates.tail())
