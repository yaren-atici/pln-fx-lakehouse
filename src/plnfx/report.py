"""Weekly summary as a markdown file."""

from datetime import date

import duckdb

from plnfx import config


def percent(value):
    if value is None:
        return "n/a"
    return f"{value * 100:+.2f}%"


def write_report():
    con = duckdb.connect(str(config.WAREHOUSE_PATH), read_only=True)
    rows = con.sql("""
        select currency_code, rate_date, mid_rate_pln, change_7d, change_30d, ytd_change, volatility_30d
        from marts.mart_fx_snapshot
        where is_main_currency
        order by currency_code
    """).fetchall()
    con.close()

    lines = [f"# PLN weekly summary - {date.today()}", ""]
    lines.append("| Pair | Rate | 7d | 30d | YTD | 30d volatility |")
    lines.append("|---|---|---|---|---|---|")
    for code, _, rate, change_7d, change_30d, ytd, vol in rows:
        vol_text = "n/a" if vol is None else f"{vol * 100:.1f}%"
        lines.append(
            f"| {code}/PLN | {rate:.4f} | {percent(change_7d)} | {percent(change_30d)} | {percent(ytd)} | {vol_text} |"
        )

    report_dir = config.DATA_DIR / "reports"
    report_dir.mkdir(parents=True, exist_ok=True)
    path = report_dir / f"weekly_summary_{date.today()}.md"
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return path
