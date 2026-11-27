-- cross rates between the main currencies, for example EUR/TRY = EUR/PLN divided by TRY/PLN
with main_rates as (
    select rate_date, currency_code, mid_rate_pln
    from {{ ref('fct_fx_rates_daily') }}
    where currency_code in ('EUR', 'USD', 'GBP', 'CHF', 'TRY')
)

select
    base.rate_date,
    base.currency_code || '/' || quote.currency_code as pair,
    base.currency_code as base_currency,
    quote.currency_code as quote_currency,
    base.mid_rate_pln / quote.mid_rate_pln as cross_rate
from main_rates as base
inner join main_rates as quote
    on quote.rate_date = base.rate_date
    and quote.currency_code != base.currency_code
