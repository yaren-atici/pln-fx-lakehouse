-- EUR/TRY multiplied by TRY/EUR should always be 1
select a.rate_date, a.pair
from {{ ref('mart_cross_rates') }} as a
inner join {{ ref('mart_cross_rates') }} as b
    on b.rate_date = a.rate_date
    and b.base_currency = a.quote_currency
    and b.quote_currency = a.base_currency
where abs(a.cross_rate * b.cross_rate - 1) > 0.000001
