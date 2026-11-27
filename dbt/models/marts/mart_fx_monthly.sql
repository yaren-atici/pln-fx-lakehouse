-- monthly summary per currency
-- arg_min(x, date) = value of x on the first date, arg_max(x, date) = value on the last date
select
    currency_code,
    date_trunc('month', rate_date)::date as month,
    arg_min(mid_rate_pln, rate_date) as open_rate,
    max(mid_rate_pln) as high_rate,
    min(mid_rate_pln) as low_rate,
    arg_max(mid_rate_pln, rate_date) as close_rate,
    avg(mid_rate_pln) as avg_rate,
    count(*) as business_days
from {{ ref('fct_fx_rates_daily') }}
group by currency_code, date_trunc('month', rate_date)
