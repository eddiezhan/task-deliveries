# Shopify payout difference check

One store and business entity. USD Shopify Payments only. Results cover these files and cannot establish a debt or bank settlement.

Export coverage: unknown. Warnings: export_coverage_unverified.
Orders dates observed: 2026-10-01 to 2026-11-01.
Transactions dates observed: 2026-11-01 to 2026-11-02.

## Orders

| Order | Orders rows | Transaction rows | Status | Total / expected refund | Charges / refunds | Fee | Net | Pending rows / net | Differences | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| #100 | 2 | 2, 3 | pending | $100.00 / $20.00 | $100.00 / $20.00 | $2.90 | $77.10 | 3 / -$19.70 | $0.00 / $0.00 | — |
| WEB-101 | 4 | 4 | matched_in_files | $42.00 / $0.00 | $42.00 / $0.00 | $1.50 | $40.50 | — / $0.00 | $0.00 / $0.00 | — |
| #102 | 5 | — | not_seen | $15.00 / $0.00 | — / — | — | — | — / — | — / — | payment_not_seen_in_file, order_date_outside_observed_transactions |
| #103 | 6 | 5 | review | — / — | — / — | — | — | — / — | — / — | mixed_payment_method |
| #104 | 7 | 6 | review | $25.00 / $0.00 | — / — | — | — | — / — | — / — | unsupported_presentment_currency |

Ignored additional line-item rows: 3.

## Order issues

None.

## Transaction issues

| Rows | Order | Review | Status | Amount | Fee | Net |
| --- | --- | --- | --- | --- | --- | --- |
| 6 | #104 | unsupported_presentment_currency | — | — | — | — |

## Unmatched transactions

| Rows | Order | Review | Status | Amount | Fee | Net |
| --- | --- | --- | --- | --- | --- | --- |
| 8 | 999 | order_not_seen_in_orders | pending | $10.00 | $0.60 | $9.40 |

## Adjustments and other types

| Rows | Order | Review | Status | Amount | Fee | Net |
| --- | --- | --- | --- | --- | --- | --- |
| 7 | — | adjustment_or_other_type_requires_review | paid | -$2.00 | $0.00 | -$2.00 |
