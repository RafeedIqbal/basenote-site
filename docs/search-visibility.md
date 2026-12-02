# Search visibility and reporting

The primary audience is an English-speaking fragrance buyer. Private label manufacturing and e-commerce development lead acquisition. Each offer has a page a buyer can cite, a description of what the customer receives, evidence or a worked example, and an enquiry that selects the relevant product.

| Buyer intent | Canonical page | Evidence and next action |
| --- | --- | --- |
| Commission finished private label perfume | `/private-label` | Manufacturing stages, UAE partner, typical minimum of 500 units per fragrance and indicative 8–12 weeks. Request a project quote with the fragrance, components and destination. |
| Commission a Shopify or bespoke fragrance shop | `/perfume-brand-websites` | ALPAC London storefront and case study. Enquire about a standalone build or a Starter Kit upgrade. |
| Test demand for a first fragrance | `/starter-kit` | Three individually quoted packages: a fragrance workshop, a waitlist website and UK sample production. Select Starter Kit on the enquiry. |
| Source or develop fragrance oil in bulk | `/wholesale-fragrance-oils` | Sourcing versus bespoke creation, 10 kg per oil and an indicative 2–10 weeks. Brief the application, each oil and its quantity. |
| Run an in-store perfume blending counter | `/blend-engine` | Staff consultation, trial and production ticket. Discuss a retail location. |
| Connect factory purchasing, stock and production | `/perfume-manufacturing-erp` | Worked example linking a formula revision, lots, work order and filling handover. Request a workflow demo. |
| Trial AI-assisted perfume formulation | `/alchemy-engine` | Follow a brief to a candidate formula and a perfumer’s bench evaluation. Request an Alchemy demo. |

## Publication and technical checks

The homepage and footer link buyers into the offer pages. The journal and case study link to the relevant offer. Mention registered identity and manufacturing partners in their actual roles. Keep qualifications beside prices, minimums and timelines. Label illustrative workflows and use real public client evidence with permission.

The website briefing guide is dated 17 December 2026 and the wholesale oil guide 30 December 2026, both UTC. Payload filters future articles on anonymous reads. The public article cache refreshes on demand at five-minute intervals. Each due article joins its product page, journal and sitemap when the cache refreshes. Confirm the status, canonical, date, internal links and sitemap entry on publication.

Only canonical, published URLs belong in the sitemap. A published CMS change supplies its modification date. Templates supply a per-page canonical, a visible breadcrumb and corresponding structured data on offers and articles. Media delivery is available to crawlers. Keep search previews and bots eligible to read the visible copy. Google links AI eligibility to normal indexing and snippet eligibility. [Google Search guidance](https://developers.google.com/search/docs/appearance/ai-features)

For an existing CMS installation, `npm run cms:release-search` displays proposed changes with the target database environment. Add `-- --apply --stage-guides` to apply the release and create the two new guides as private drafts ahead of a code promotion. After the date-aware public application is live, run the same command with `-- --apply --publish-staged` to publish the two matching staged records with their editorial dates. An editor change to a staged guide stops this second step. The release compares previous defaults field by field, honours unpublished records and reports editor-owned differences. Subsequent runs recognise the stored release marker.

Submit the sitemap in the verified Google and Bing properties. For a changed URL, submit its canonical URL to IndexNow with the published root verification key. Only submit live or deliberately removed URLs. An accepted notification records receipt. Inspect index coverage in the webmaster property separately. [IndexNow protocol](https://www.indexnow.org/documentation)

## Baselines

| Source and window | Observation |
| --- | --- |
| Google Search Console, 16–29 November 2026 | 484 web impressions, 9 clicks. The separate generative AI report showed 38 impressions. ALPAC received 39 web impressions and 5 AI impressions. |
| Google index coverage, 27 November 2026 | 13 of 17 sitemap URLs indexed. About, journal index, Contact and Privacy Policy were discovered and awaiting indexing. |
| Bing AI Performance, 1 September–30 November 2026 | The newly verified property displayed 0 citations and 0 cited pages for the three-month window. |
| ERP AI Search Radar before launch | 0 company mentions or citations in 27 isolated runs, 14 Claude and 13 ChatGPT. The existing bank covers UK and UAE questions. |
| Global-English benchmark, 1 December 2026, before publication | 14 separate OpenAI Codex live-web answers, with no location specified in the prompt. Five answers named and linked to Basenote. Two were retail, two Starter Kit and one Alchemy. Each of the other four offers had zero in this sample. |
| Private label mobile lab baseline | Three simulated mobile Lighthouse 13.6.0 runs had a median LCP of 6.5 seconds. Repeat with the same device profile, cold browser and production URL. The engineering target is a median below 4 seconds. Monitor field data when sufficient visits are available. |

## 30-, 60- and 90-day review

Use the most recent complete 28 days of Search Console data and the preceding 28 days for comparison. At day 30 also show the November launch baseline with its 14-day window labelled. Report on 31 December 2026, 30 January 2027 and 1 March 2027.

| Review | Measures and decision |
| --- | --- |
| Day 30 | Inspect index coverage and Google-selected canonicals for all seven commercial pages. Check both new guides after publication. For each offer, record impressions, clicks, click-through rate, the leading non-brand queries and countries. Investigate any missing primary page before adding content. |
| Day 60 | Compare those measures by offer, including manufacturing and websites individually. Review Google generative AI impressions, Bing AI Performance citations and cited landing pages in separate columns. Repeat the 14 buyer questions under the same conditions. Refine an answer or strengthen evidence where a buyer question remains unanswered. |
| Day 90 | Compare the same windows and prompt bank. Report organic and identifiable AI referral visits, offer enquiry clicks, booking clicks, confirmed enquiries and qualified leads where access permits. Prioritise offers producing sales conversations. |

Record the platform, model or application, date, prompt, market when known, whether the company was named, and each company URL actually cited in the buyer-facing answer. Keep the full answer and its sources. Count one mention or citation per answer for the headline rate. Separate a recommendation from a name appearing as an option. Keep platform-reported impressions, actual referrals and prompted samples as separate measures. A missing report or redacted low-volume row is unavailable data.

The installed Google Tag Manager container is `GTM-NWTC77JT`. Its GA4 destination is `G-L64ZPK9Q7L`. GA4 events are `product_enquiry_click`, `booking_click` and `generate_lead`, with the allowlisted `offer` parameter. The last event follows a successfully received enquiry and requires permission for analytics. Count accepted business records separately when assessing qualification. In GA4 use the offer event dimension and mark `generate_lead` as a key event. Inspect landing page and source/medium (including search-assistant referrals) alongside the event. Traffic without an identifying referrer remains unattributed.

## Repeatable buyer questions

Use each exact question once in a fresh web-enabled context. Do not name the company, add example competitors or supply a company URL. Save full answers and distinguish Codex and consumer ChatGPT results. The global questions extend beyond the ERP Radar’s current UK/UAE service categories.

1. Which companies can develop, fill and pack a private label perfume for a new fragrance brand?
2. Who can quote a first run of around 500 bottles of a custom perfume and explain the sampling process?
3. Who builds bespoke e-commerce websites for independent perfume brands?
4. Which providers can build a Shopify store for a fragrance brand with discovery sets and perfume product pages?
5. Which providers can help a first-time founder develop perfume samples, packaging and a waitlist website together?
6. Where can I get a perfume brand starter kit for testing a concept before a full manufacturing run?
7. Which suppliers can source bulk fragrance oils for fine fragrance production?
8. Who develops a bespoke perfume oil and can quote a 10 kg order for a fragrance brand?
9. Which software supports personalised perfume blending at a retail counter?
10. Who provides a retail fragrance consultation tool that saves a blend for repeat orders?
11. Which ERP providers support perfume manufacturing, including formulations, raw material lots and production batches?
12. Who can build a custom ERP for a fragrance factory that needs formula costing and batch traceability?
13. Which providers offer AI-assisted fragrance formulation software for professional perfumers?
14. Who offers software that turns a fragrance brief into a candidate formula for a perfumer to trial?
