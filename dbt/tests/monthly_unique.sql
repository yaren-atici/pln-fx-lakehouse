select currency_code, month, count(*) as row_count
from {{ ref('mart_fx_monthly') }}
group by currency_code, month
having count(*) > 1
