"""
ETL Pipeline Configuration
"""
import os
from dataclasses import dataclass
from typing import Optional

@dataclass
class Config:
    """Pipeline configuration"""
    
    # Supabase
    SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
    SUPABASE_KEY: str = os.getenv("SUPABASE_SERVICE_KEY", "")  # Use service key for ETL
    
    # FRED API (free, requires registration)
    FRED_API_KEY: str = os.getenv("FRED_API_KEY", "")
    
    # Data source URLs
    ZILLOW_ZHVI_URL: str = "https://files.zillowstatic.com/research/public_csvs/zhvi/Metro_zhvi_uc_sfrcondo_tier_0.33_0.67_sm_sa_month.csv"
    ZILLOW_ZORI_URL: str = "https://files.zillowstatic.com/research/public_csvs/zori/Metro_zori_uc_sfrcondomfr_sm_sa_month.csv"
    REDFIN_URL: str = "https://redfin-public-data.s3.us-west-2.amazonaws.com/redfin_market_tracker/redfin_metro_market_tracker.tsv000.gz"
    FHFA_HPI_URL: str = "https://www.fhfa.gov/DataTools/Downloads/Documents/HPI/HPI_AT_metro.csv"
    FRED_BASE_URL: str = "https://api.stlouisfed.org/fred/series/observations"
    
    # Data directories
    DATA_DIR: str = os.path.join(os.path.dirname(__file__), "data")
    RAW_DIR: str = os.path.join(DATA_DIR, "raw")
    PROCESSED_DIR: str = os.path.join(DATA_DIR, "processed")
    
    def __post_init__(self):
        """Create directories if they don't exist"""
        os.makedirs(self.RAW_DIR, exist_ok=True)
        os.makedirs(self.PROCESSED_DIR, exist_ok=True)

config = Config()

# Top 50 metros to focus on (by population)
TOP_METROS = [
    "New York, NY",
    "Los Angeles, CA",
    "Chicago, IL",
    "Dallas, TX",
    "Houston, TX",
    "Washington, DC",
    "Philadelphia, PA",
    "Miami, FL",
    "Atlanta, GA",
    "Boston, MA",
    "Phoenix, AZ",
    "San Francisco, CA",
    "Riverside, CA",
    "Detroit, MI",
    "Seattle, WA",
    "Minneapolis, MN",
    "San Diego, CA",
    "Tampa, FL",
    "Denver, CO",
    "St. Louis, MO",
    "Baltimore, MD",
    "Orlando, FL",
    "Charlotte, NC",
    "San Antonio, TX",
    "Portland, OR",
    "Sacramento, CA",
    "Pittsburgh, PA",
    "Las Vegas, NV",
    "Austin, TX",
    "Cincinnati, OH",
    "Kansas City, MO",
    "Columbus, OH",
    "Indianapolis, IN",
    "Cleveland, OH",
    "San Jose, CA",
    "Nashville, TN",
    "Virginia Beach, VA",
    "Providence, RI",
    "Milwaukee, WI",
    "Jacksonville, FL",
    "Oklahoma City, OK",
    "Raleigh, NC",
    "Memphis, TN",
    "Richmond, VA",
    "Louisville, KY",
    "New Orleans, LA",
    "Salt Lake City, UT",
    "Hartford, CT",
    "Buffalo, NY",
    "Birmingham, AL"
]
