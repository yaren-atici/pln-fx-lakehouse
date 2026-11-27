select
    cast(price_date as date) as price_date,
    cast(gold_price_pln_per_g as double) as gold_price_pln_per_g,
    source
from {{ source('silver', 'gold_prices') }}
