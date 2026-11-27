-- 1 troy ounce = 31.1034768 grams
with gold as (
    select * from {{ ref('stg_gold_prices') }}
),

usd as (
    select rate_date, mid_rate_pln from {{ ref('stg_fx_rates') }} where currency_code = 'USD'
),

eur as (
    select rate_date, mid_rate_pln from {{ ref('stg_fx_rates') }} where currency_code = 'EUR'
)

select
    gold.price_date,
    gold.gold_price_pln_per_g,
    gold.gold_price_pln_per_g * 31.1034768 as gold_price_pln_per_oz,
    gold.gold_price_pln_per_g * 31.1034768 / usd.mid_rate_pln as gold_price_usd_per_oz,
    gold.gold_price_pln_per_g * 31.1034768 / eur.mid_rate_pln as gold_price_eur_per_oz
from gold
left join usd on usd.rate_date = gold.price_date
left join eur on eur.rate_date = gold.price_date
