select
    cast(rate_date as date) as rate_date,
    currency_code,
    currency_name,
    cast(mid_rate_pln as double) as mid_rate_pln,
    nbp_table_no,
    source
from {{ source('silver', 'fx_rates') }}
