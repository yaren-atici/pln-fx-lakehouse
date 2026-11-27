-- every currency should have only one rate per day
select rate_date, currency_code, count(*) as row_count
from {{ ref('fct_fx_rates_daily') }}
group by rate_date, currency_code
having count(*) > 1
