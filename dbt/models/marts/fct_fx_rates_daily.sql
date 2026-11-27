-- one row per day and currency
-- lag(x, 5) = the rate 5 business days ago (about 1 week)
-- 21 business days is about 1 month, 63 about 3 months, 252 about 1 year

with rates as (
    select rate_date, currency_code, mid_rate_pln
    from {{ ref('stg_fx_rates') }}
),

previous_rates as (
    select
        rate_date,
        currency_code,
        mid_rate_pln,
        lag(mid_rate_pln, 1) over (partition by currency_code order by rate_date) as rate_1d_ago,
        lag(mid_rate_pln, 5) over (partition by currency_code order by rate_date) as rate_7d_ago,
        lag(mid_rate_pln, 21) over (partition by currency_code order by rate_date) as rate_30d_ago,
        lag(mid_rate_pln, 63) over (partition by currency_code order by rate_date) as rate_90d_ago,
        lag(mid_rate_pln, 252) over (partition by currency_code order by rate_date) as rate_1y_ago,
        first_value(mid_rate_pln) over (
            partition by currency_code, year(rate_date) order by rate_date
        ) as first_rate_of_year
    from rates
),

changes as (
    select
        *,
        mid_rate_pln / rate_1d_ago - 1 as change_1d,
        ln(mid_rate_pln / rate_1d_ago) as log_return
    from previous_rates
)

select
    rate_date,
    currency_code,
    mid_rate_pln,
    change_1d,
    mid_rate_pln / rate_7d_ago - 1 as change_7d,
    mid_rate_pln / rate_30d_ago - 1 as change_30d,
    mid_rate_pln / rate_90d_ago - 1 as change_90d,
    mid_rate_pln / rate_1y_ago - 1 as change_1y,
    mid_rate_pln / first_rate_of_year - 1 as ytd_change,
    avg(mid_rate_pln) over (
        partition by currency_code order by rate_date rows between 6 preceding and current row
    ) as avg_7d,
    avg(mid_rate_pln) over (
        partition by currency_code order by rate_date rows between 29 preceding and current row
    ) as avg_30d,
    -- volatility = standard deviation of daily returns, scaled to one year (252 business days)
    stddev(log_return) over (
        partition by currency_code order by rate_date rows between 29 preceding and current row
    ) * sqrt(252) as volatility_30d
from changes
