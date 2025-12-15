-- Housing Market Intelligence Dashboard Schema
-- Run this in Supabase SQL Editor to set up the database

-- Enable RLS (Row Level Security) but allow public read access
-- since this is public data

-- Metro areas reference table
CREATE TABLE metros (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,           -- "Phoenix, AZ"
  zillow_region_id VARCHAR(50),
  redfin_region_id VARCHAR(50),
  fhfa_msa_code VARCHAR(20),
  cbsa_code VARCHAR(10),                -- Census CBSA code
  state VARCHAR(2),
  population INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Monthly housing metrics (main fact table)
CREATE TABLE housing_metrics (
  id SERIAL PRIMARY KEY,
  metro_id INTEGER REFERENCES metros(id) ON DELETE CASCADE,
  period_date DATE NOT NULL,            -- First of month
  
  -- Price metrics
  median_sale_price DECIMAL(12,2),
  median_list_price DECIMAL(12,2),
  median_price_per_sqft DECIMAL(8,2),
  zhvi_value DECIMAL(12,2),             -- Zillow Home Value Index
  
  -- Volume metrics
  homes_sold INTEGER,
  new_listings INTEGER,
  active_inventory INTEGER,
  
  -- Market speed
  median_days_on_market INTEGER,
  pct_sold_above_list DECIMAL(5,2),
  pct_price_drops DECIMAL(5,2),
  
  -- Rental metrics
  zori_value DECIMAL(8,2),              -- Zillow Rent Index
  
  -- Calculated fields
  price_to_rent_ratio DECIMAL(6,2),
  months_of_supply DECIMAL(4,2),
  
  source VARCHAR(20),                   -- 'zillow', 'redfin', 'combined'
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(metro_id, period_date, source)
);

-- Economic indicators (for affordability)
CREATE TABLE economic_indicators (
  id SERIAL PRIMARY KEY,
  metro_id INTEGER REFERENCES metros(id) ON DELETE CASCADE,
  period_date DATE NOT NULL,
  median_household_income DECIMAL(10,2),
  unemployment_rate DECIMAL(4,2),
  population_growth_yoy DECIMAL(5,2),
  source VARCHAR(20),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(metro_id, period_date)
);

-- National rates (mortgage, etc)
CREATE TABLE national_rates (
  id SERIAL PRIMARY KEY,
  period_date DATE NOT NULL UNIQUE,
  mortgage_30yr_rate DECIMAL(5,3),
  mortgage_15yr_rate DECIMAL(5,3),
  source VARCHAR(20),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for common queries
CREATE INDEX idx_housing_metrics_metro_date ON housing_metrics(metro_id, period_date DESC);
CREATE INDEX idx_housing_metrics_date ON housing_metrics(period_date DESC);
CREATE INDEX idx_metros_name ON metros(name);
CREATE INDEX idx_metros_state ON metros(state);
CREATE INDEX idx_economic_metro_date ON economic_indicators(metro_id, period_date DESC);

-- Enable Row Level Security
ALTER TABLE metros ENABLE ROW LEVEL SECURITY;
ALTER TABLE housing_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE economic_indicators ENABLE ROW LEVEL SECURITY;
ALTER TABLE national_rates ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access
CREATE POLICY "Allow public read access on metros"
  ON metros FOR SELECT
  USING (true);

CREATE POLICY "Allow public read access on housing_metrics"
  ON housing_metrics FOR SELECT
  USING (true);

CREATE POLICY "Allow public read access on economic_indicators"
  ON economic_indicators FOR SELECT
  USING (true);

CREATE POLICY "Allow public read access on national_rates"
  ON national_rates FOR SELECT
  USING (true);

-- Create a view for metros with latest metrics
CREATE OR REPLACE VIEW metros_with_latest AS
SELECT 
  m.*,
  hm.zhvi_value as latest_zhvi,
  hm.zori_value as latest_zori,
  hm.median_days_on_market as latest_dom,
  hm.active_inventory as latest_inventory,
  hm.price_to_rent_ratio as latest_ptr,
  hm.period_date as latest_period,
  -- Calculate YoY change
  ROUND(
    ((hm.zhvi_value - hm_prev.zhvi_value) / NULLIF(hm_prev.zhvi_value, 0) * 100)::numeric, 
    2
  ) as yoy_change
FROM metros m
LEFT JOIN LATERAL (
  SELECT * FROM housing_metrics 
  WHERE metro_id = m.id 
  ORDER BY period_date DESC 
  LIMIT 1
) hm ON true
LEFT JOIN LATERAL (
  SELECT zhvi_value FROM housing_metrics 
  WHERE metro_id = m.id 
    AND period_date = hm.period_date - INTERVAL '1 year'
  LIMIT 1
) hm_prev ON true;

-- Function to get metro time series
CREATE OR REPLACE FUNCTION get_metro_time_series(
  p_metro_id INTEGER,
  p_start_date DATE DEFAULT '2019-01-01',
  p_end_date DATE DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  period_date DATE,
  zhvi_value DECIMAL,
  zori_value DECIMAL,
  median_days_on_market INTEGER,
  active_inventory INTEGER,
  price_to_rent_ratio DECIMAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    hm.period_date,
    hm.zhvi_value,
    hm.zori_value,
    hm.median_days_on_market,
    hm.active_inventory,
    hm.price_to_rent_ratio
  FROM housing_metrics hm
  WHERE hm.metro_id = p_metro_id
    AND hm.period_date >= p_start_date
    AND hm.period_date <= p_end_date
  ORDER BY hm.period_date ASC;
END;
$$ LANGUAGE plpgsql;

-- Insert sample metros (top 50 US metros by population)
INSERT INTO metros (name, state, cbsa_code) VALUES
('New York, NY', 'NY', '35620'),
('Los Angeles, CA', 'CA', '31080'),
('Chicago, IL', 'IL', '16980'),
('Dallas, TX', 'TX', '19100'),
('Houston, TX', 'TX', '26420'),
('Washington, DC', 'DC', '47900'),
('Philadelphia, PA', 'PA', '37980'),
('Miami, FL', 'FL', '33100'),
('Atlanta, GA', 'GA', '12060'),
('Boston, MA', 'MA', '14460'),
('Phoenix, AZ', 'AZ', '38060'),
('San Francisco, CA', 'CA', '41860'),
('Riverside, CA', 'CA', '40140'),
('Detroit, MI', 'MI', '19820'),
('Seattle, WA', 'WA', '42660'),
('Minneapolis, MN', 'MN', '33460'),
('San Diego, CA', 'CA', '41740'),
('Tampa, FL', 'FL', '45300'),
('Denver, CO', 'CO', '19740'),
('St. Louis, MO', 'MO', '41180'),
('Baltimore, MD', 'MD', '12580'),
('Orlando, FL', 'FL', '36740'),
('Charlotte, NC', 'NC', '16740'),
('San Antonio, TX', 'TX', '41700'),
('Portland, OR', 'OR', '38900'),
('Sacramento, CA', 'CA', '40900'),
('Pittsburgh, PA', 'PA', '38300'),
('Las Vegas, NV', 'NV', '29820'),
('Austin, TX', 'TX', '12420'),
('Cincinnati, OH', 'OH', '17140'),
('Kansas City, MO', 'MO', '28140'),
('Columbus, OH', 'OH', '18140'),
('Indianapolis, IN', 'IN', '26900'),
('Cleveland, OH', 'OH', '17460'),
('San Jose, CA', 'CA', '41940'),
('Nashville, TN', 'TN', '34980'),
('Virginia Beach, VA', 'VA', '47260'),
('Providence, RI', 'RI', '39300'),
('Milwaukee, WI', 'WI', '33340'),
('Jacksonville, FL', 'FL', '27260'),
('Oklahoma City, OK', 'OK', '36420'),
('Raleigh, NC', 'NC', '39580'),
('Memphis, TN', 'TN', '32820'),
('Richmond, VA', 'VA', '40060'),
('Louisville, KY', 'KY', '31140'),
('Salt Lake City, UT', 'UT', '41620'),
('Hartford, CT', 'CT', '25540'),
('Birmingham, AL', 'AL', '13820'),
('Buffalo, NY', 'NY', '15380'),
('Rochester, NY', 'NY', '40380');
