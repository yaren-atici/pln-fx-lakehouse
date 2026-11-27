-- NBP does not publish rates on Saturday or Sunday
select *
from {{ ref('fct_fx_rates_daily') }}
where isodow(rate_date) in (6, 7)
