select *
from {{ ref('fct_fx_rates_daily') }}
where mid_rate_pln <= 0
