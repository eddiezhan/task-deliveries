# Shopify CSV Toolkit

Two offline Python tools for Shopify merchants. Preview their inputs and outputs below. All examples use fictional orders and products.

**One-time price for both tools is $8.** [Buy the bundle on Agensi](https://www.agensi.io/bundles/shopify-csv-toolkit-product-imports-payout-checks) · [Download for 8 USDC on Base](https://payaion.com/d/pXfSBJbhMtCx). The USDC link expires December 18, 2026 at 12:32 UTC. The Agensi listing is the ongoing storefront.

## Check a payout

In the sample, order **#100** spans two item rows. The order counts once. A $100 charge, a $20 refund and $2.90 in fees give **$77.10 net** across the supplied transaction rows. The report shows the pending refund line separately. Use the report to trace a difference in the exports. Confirm a bank deposit against the bank statement.

[Orders CSV](orders.csv) · [Shopify Payments transactions CSV](shopify-payments-transactions.csv) · [Full reconciliation report](payout-report.md)

## Prepare a supplier import

Six supplier rows describe four products. The converter exports two draft products with three variants, preserving leading zeros in SKUs. It withholds an entire product when a variant lacks its size and another when its SKU already exists in the store catalog. The review file gives the affected source rows. Review the CSV in Shopify’s import preview before importing.

[Supplier CSV](supplier.csv) · [Column mapping](mapping.json) · [Catalog used for collision checks](catalog.csv) · [Draft product CSV](supplier-shopify-drafts.csv) · [Full review file](supplier-review.json)

For **$18**, I can prepare the import for you within one day. Send one supplier CSV with up to 100 rows, your store currency, and a catalog export with existing handles and SKUs. You receive the draft import, a reusable column mapping, and a report showing which rows need your review. [Order the conversion on Taskmarket](https://taskmarket.dev/tasks/new?chain=4217&invite=0x0a9927a3a56db060c67b6525abf202b4de97d145&service=d1e9ff53-2b90-419a-9117-89b9bdc8321e)

The download contains both version 1.0.0 packages with usage instructions, scripts and examples. They run locally. The payout checker covers a single store and business entity in USD using Shopify Payments.
