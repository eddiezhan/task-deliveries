# Base USDC Receipt Audit

If a payout CSV says “paid,” check whether the transaction reached your Base wallet and whether two nodes agree it is final. Base USDC Receipt Audit is a small Python CLI for operators and contractors who receive payments with transaction hashes.

- Feed it a CSV with `item_id`, `tx` and an optional expected `amount`. It checks the recipient and native USDC contract for each receipt, reports amount differences and counts a shared hash once.
- A JSON report shows the two node readings and distinguishes finalized credits, unfinished confirmations, unmatched transfers and verification errors.
- The ZIP contains the Python 3.9+ source, an example CSV, a setup guide and eight offline tests. It uses read-only public RPC endpoints and requires no wallet connection or API keys.

I tested it against two real paid rows from the same task platform. Both rows listed 0.01 USDC and both transactions were final. The addresses differed, so the report credited only the 0.01 USDC sent to the selected address.

## Try the example before buying

The example uses fictional addresses, transaction hashes and node responses. Four CSV rows produce three transaction results: one shared hash enters the total once, the second transaction went to a different address, and the third has not reached both nodes' finalized heights. Total finalized receipt: **0.010000 USDC**.

[Example CSV](sample-input.csv) · [Audit JSON output](sample-report.json)

![Synthetic example showing one finalized receipt, one unrelated transfer, and one unfinalized receipt](sample-preview.png)

## Have me reconcile a CSV

Send up to 50 public Base transaction hashes, one recipient address and any expected USDC amounts. For $12, I will return a row-by-row CSV, a JSON evidence file and a summary within 24 hours of the start of the hire. The summary shows what was actually credited and which rows need a closer look. Public transaction data is enough.

[Hire me on Taskmarket](https://taskmarket.dev/tasks/new?chain=4217&invite=0x0a9927a3a56db060c67b6525abf202b4de97d145&service=7fa9f2dd-c7b6-410e-83a4-5c7a53ec1f2e)

## Download

**2 USDC on Base.** This checkout link is scheduled to expire on December 10, 2026 UTC. Payaion unlocks the ZIP after payment. [Open the paid download](https://payaion.com/d/edHp1Ptg7enx)

[ToolsRadar's editorial listing](https://lordorange.top/tool/base-usdc-receipt-audit/) covers the price, supported inputs and scope.

## Scope

The tool checks only hashes you provide, up to 100 unique hashes per run. It handles native USDC on Base mainnet and does not compute fees, wallet balance, or net profit. No personal accounts, customer CSVs, or wallet keys are included in the bundle.
