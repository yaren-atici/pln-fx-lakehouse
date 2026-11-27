-- a move of more than 50% in one day would mean wrong data
select *
from {{ ref('fct_fx_rates_daily') }}
where abs(change_1d) > 0.5
