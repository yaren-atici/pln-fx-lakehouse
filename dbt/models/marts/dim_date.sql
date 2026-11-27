-- one row for every calendar day between the first and last rate
with all_days as (
    select unnest(generate_series(min(rate_date), max(rate_date), interval 1 day))::date as date_day
    from {{ ref('stg_fx_rates') }}
),

nbp_days as (
    select distinct rate_date from {{ ref('stg_fx_rates') }}
)

select
    all_days.date_day,
    year(all_days.date_day) as year,
    quarter(all_days.date_day) as quarter,
    month(all_days.date_day) as month,
    strftime(all_days.date_day, '%Y-%m') as year_month,
    isodow(all_days.date_day) >= 6 as is_weekend,
    nbp_days.rate_date is not null as is_nbp_day
from all_days
left join nbp_days on nbp_days.rate_date = all_days.date_day
