# Phase 2 — Forever product data audit (baseline: 2026-12-31)

## Scope and safety
This is a research baseline for the 53 live rows in `public.store_products`. No production product rows were modified during this audit. No Case Credit values were inferred, and no foreign-market prices were copied into the Saudi catalog.

Market records must be separated (SAU, ARE, USA, GBR, etc.). A global item number is an identity clue, not proof of local registration, availability, price, formulation, or CC.

## Live catalog baseline
- Live product rows: 53.
- Rows with no `productCode`: 16.
- Rows with `points = 0`: 23.
- No duplicates were reported in the earlier production audit for non-empty product codes.
- Product rows have names, prices and images, but these fields are not proof that the values match the current official Saudi catalog.

## Missing productCode — candidate official item numbers
The following numbers were found on official Forever pages. They are candidate identity matches for the matching product names; where the source is not the Saudi storefront, Saudi availability and local SKU must still be confirmed before updating production.

| Live row | Product | Official item number found | Evidence / status |
|---:|---|---:|---|
| 4 | Vitolize Women | 375 | Official USA product page; Saudi SKU confirmation pending |
| 13 | Forever Daily | 439 | Official USA product page; Saudi SKU confirmation pending |
| 32 | Aloe Berry Nectar | 034 | Official Saudi page; listed at SAR 193.82 and out of stock; live price is SAR 133 — mismatch |
| 33 | Aloe Peaches | 877 | Official USA product page; Saudi SKU/availability pending |
| 36 | Forever Active Pro-B | 610 | Official USA product page; Saudi SKU/availability pending |
| 37 | Forever Calcium | 206 | Official USA product page; Saudi SKU/availability pending |
| 38 | Forever Multi-Maca | 215 | Official USA product page; Saudi SKU/availability pending |
| 39 | Forever Kids | 354 | Official USA product page; Saudi SKU/availability pending |
| 40 | Forever Fields of Greens | 068 | Official USA product page; Saudi SKU/availability pending |
| 42 | Forever Nature-Min | 037 | Official USA product page; Saudi SKU/availability pending |
| 43 | Aloe Mango | 836 | Official USA product page; Saudi SKU/availability pending |
| 44 | Forever Marine Collagen | 613 | Official USA product page; Saudi SKU/availability pending |
| 45 | Forever Move | 551 | Official USA product page; Saudi SKU/availability pending |

Still unresolved from the sources reviewed:
- Row 34 — Forever Freedom
- Row 35 — ARGI+
- Row 41 — Absorbent-C

Do not write the candidate item numbers to production until local Saudi market verification is complete. Rows 34, 35 and 41 remain blank rather than guessed.

## Verified Saudi product-price examples and mismatches
The Saudi official storefront was reviewed on 2026-12-31. Examples:
- Avocado Face & Body Soap (#284): SAR 38.64 on the official Saudi product page; live catalog SAR 38.64 — matches.
- Forever Bright Toothgel (#028): SAR 39.20 official Saudi page; live catalog SAR 39.20 — matches.
- Aloe Activator (#612): SAR 77.29 official Saudi page; live catalog SAR 77.29 — matches.
- Aloe First (#040): SAR 101.19 official Saudi page; live catalog SAR 101.19 — matches.
- Aloe Berry Nectar (#034): SAR 193.82 official Saudi page, currently shown out of stock; live catalog SAR 133 — material mismatch. Keep hidden/disabled until availability and price are reconciled.
- The official Saudi product list also showed Forever Aloe Vera Gel at SAR 129.21, whereas the UAE storefront showed AED 114.07. These are separate market prices and must never be interchanged.

The full 53-row price reconciliation is not complete. The current database values should be treated as provisional until every item is matched against a current Saudi official product page or Saudi price list, including stock status and product size.

## Case Credits — critical unresolved source
- The Saudi company policy PDF updated 20 February 2026 defines CC as product-level sales activity.
- The current SAU-hosted policy (effective 20 February 2026) states one CC for each AED 958.00 SRP sales activity.
- The previous SAU-hosted policy (June 2025) stated AED 835.75 per CC. The published threshold therefore changed between policy editions; the 2026 edition is the current source located in this audit.
- Because the policy expresses the threshold in AED while the Saudi storefront prices are displayed in SAR, Forever Saudi/Regional Support must confirm the operational conversion/rounding basis used to generate Saudi per-item CC. The threshold alone is not a per-product CC list.
- The official Saudi FAQ defines CC but does not expose a per-product CC table in the retrieved page.
- Therefore the 23 zero-CC rows must not be filled using a price ratio, foreign-market CC, or a manually derived formula.
- Required authoritative evidence: current Saudi operating-company product/CC price list or written confirmation from Forever Saudi/Regional Sales Support clarifying the applicable conversion basis and the per-item CC values.

## Online-store compliance — release gate
The Saudi-hosted Company Policies & Procedures PDF updated 20 February 2026 states:
- Online product sales must be through a Forever personal web shop or an independent FBO website approved by the Company.
- An independent website must be authorized in writing two months before launch; substantial revisions require advance written authorization.
- The independent FBO identity must be clear; product photos and descriptions must be supplied or approved by Forever; medical prevention/diagnosis/treatment/cure claims are prohibited.
- It requires customer, price, delivery, payment, ordering/cancellation and returns information, encrypted payment/customer data, and sales records.
- The policy also restricts advertising product prices below Suggested Retail Price.

**Action required:** obtain and archive the written Forever approval for the BizMindMakers independent store, its URL/trade name, and any substantial revisions. Do not assume that the fact the site is online constitutes approval.

## Official sources reviewed
Saudi storefront and pages:
- https://foreverliving.com/shop/sau/en-us/products
- https://foreverliving.com/shop/sau/en-US/products/personal-care/284-AVOCADO-FACE-BODY-SOAP
- https://foreverliving.com/shop/sau/en-US/products/028-Forever-Bright-Toothgel
- https://foreverliving.com/shop/sau/en-US/products/612-ALOE-ACTIVATOR-MIT-FREE
- https://foreverliving.com/shop/sau/en-US/products/040-ALOE-FIRST-SPRAY
- https://foreverliving.com/shop/sau/en-us/products/034-ALOE-BERRY-NECTAR
- https://foreverliving.com/sau/en-us/business-opportunity-faq

Saudi company policy:
- https://cdn.foreverliving.com/content/document-library/SAU/Company%20Policy-FEB2026_en.pdf (current; AED 958.00 per CC)
- https://cdn.foreverliving.com/content/document-library/SAU/Company%20Policy-JUN2025_en.pdf (previous edition; AED 835.75 per CC)

Cross-market identity pages (USA; not Saudi price/availability authority):
- https://foreverliving.com/shop/usa/en-US/products/375-Vitolize-For-Women
- https://foreverliving.com/shop/usa/en-US/products/439-FOREVER-DAILY
- https://foreverliving.com/shop/usa/en-US/products/610-Forever-Active-Pro-B
- https://foreverliving.com/shop/usa/en-US/products/206-Forever-Calcium
- https://foreverliving.com/shop/usa/en-US/products/215-Forever-Multi-Maca
- https://foreverliving.com/shop/usa/en-US/products/354-Forever-Kids
- https://foreverliving.com/shop/usa/en-US/products/068-Forever-Fields-Of-Greens
- https://foreverliving.com/shop/usa/en-US/products/037-Forever-Nature-Min
- https://foreverliving.com/shop/usa/en-US/products/836-FOREVER-ALOE-MANGO-PET
- https://foreverliving.com/shop/USA/en-US/products/613-FOREVER-MARINE-COLLAGEN
- https://foreverliving.com/shop/usa/en-US/products/551-FOREVER-MOVE

## Next execution sequence
1. Obtain the Saudi per-product CC list / written CC clarification.
2. Reconcile all 53 live products against the current Saudi catalog: item number, Arabic/English name, size, image, price, stock, registration/market status.
3. Reconcile the 16 missing item numbers and the 23 zero CC entries.
4. Validate VAT treatment, member tiers and price display rules against Saudi policy; keep shipping separate from product SRP.
5. Prepare a versioned import file and rollback snapshot; run automated checks in staging.
6. Apply only fully verified Saudi data to production after a final diff and backup.
7. Repeat the same process for UAE as a separate market dataset, then other countries.

## Audit status
Research has established useful identity matches and surfaced at least one material price/stock mismatch. It has **not** established a complete official per-product CC list or completed all 53 price/availability checks. Production data remains unchanged.
