-- latest row for every currency, used by the dashboard
with latest as (
    select currency_code, max(rate_date) as rate_date
    from {{ ref('fct_fx_rates_daily') }}
    group by currency_code
)

select
    fct.*,
    dim.currency_name,
    dim.is_main_currency
from {{ ref('fct_fx_rates_daily') }} as fct
inner join latest
    on latest.currency_code = fct.currency_code
    and latest.rate_date = fct.rate_date
inner join {{ ref('dim_currency') }} as dim
    on dim.currency_code = fct.currency_code
