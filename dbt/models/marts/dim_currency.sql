select
    currency_code,
    max(currency_name) as currency_name,
    min(rate_date) as first_date,
    max(rate_date) as last_date,
    currency_code in ('EUR', 'USD', 'GBP', 'CHF', 'TRY') as is_main_currency
from {{ ref('stg_fx_rates') }}
group by currency_code
