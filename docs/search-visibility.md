# Search visibility and reporting

The homepage introduces three ways to work with Basenote. Visitors can launch a private label fragrance, run a perfume bar with Blend Engine or register interest in Alchemy AI. The Starter Kit and supporting services have their own pages and enquiry links.

| Buyer intent | Canonical page | Evidence and next action |
| --- | --- | --- |
| Commission finished private label perfume | `/private-label` | Manufacturing stages, UAE partner, typical minimum of 500 units per fragrance and indicative 8–12 weeks. Request a project quote with the fragrance, components and destination. |
| Commission a Shopify or bespoke fragrance shop | `/perfume-brand-websites` | ALPAC London storefront and case study. Enquire about a standalone build or a Starter Kit upgrade. |
| Test demand for a first fragrance | `/starter-kit` | Fragrance Development includes up to two rounds of up to five samples each and one approved 50ml bottle. Digital Launch adds a waitlist and mockups. Digital + Sample Batch adds 10–20 UK-made units. Each package is quoted individually. |
| Source or develop fragrance oil in bulk | `/wholesale-fragrance-oils` | Sourcing versus bespoke creation, 10 kg per oil and an indicative 2–10 weeks. Brief the application, each oil and its quantity. |
| Run an in-store perfume blending counter | `/blend-engine` | Staff consultation, trial and production ticket. Discuss licensing per location. |
| Connect factory purchasing, stock and production | `/perfume-manufacturing-erp` | Worked example linking a formula revision, lots, work order and filling handover. Book a discovery call for a bespoke implementation. |
| Explore AI-assisted perfume formulation | `/alchemy-engine` | Alchemy AI is in development. The proposed workflow keeps physical evaluation and approval with the chemist. Register interest. |

## Structured data and AI reference text

The page graphs in `lib/structured-data.ts` use the same metadata, team profiles and FAQ pairs as the rendered pages. The homepage defines the organisation and website. Other pages refer to those IDs. Blend Engine and Alchemy AI are software applications. Factory ERP and the four other services use the Service type. The existing `#offer` IDs stay stable. Keep the visible breadcrumbs and their markup in sync.

The Articles index at `/blogs` uses its own title and description. Each published article uses its real byline, cover and dates. Blog posts use BlogPosting. Case studies have separate URLs and use Article. Check the seven FAQ sections, including the retained homepage and Private Label questions, against their rendered JSON-LD after changing copy.

The `/llms.txt` route uses the curated summaries in `data/llms.ts` from the December 2026 GEO package and filters links against the same public pages and articles used by the sitemap. Check the summaries when products, team roles or commercial terms change. New articles require an explicit entry in the curated list to appear here. Crawler permissions remain in `robots.txt`.

Run `node --import tsx --test lib/site.test.ts lib/structured-data.test.ts` to check graph identities, FAQ text, metadata, article details and link filtering.

## Publication and technical checks

The homepage and footer link buyers into the offer pages. Articles and case studies link to the relevant offer. Mention registered identity and manufacturing partners in their actual roles. Keep qualifications beside prices, minimums and timelines. Label illustrative workflows and use real public client evidence with permission.

The website briefing guide is dated 17 December 2026 and the wholesale oil guide 30 December 2026, both UTC. Payload filters future articles on anonymous reads. The public article cache refreshes on demand at five-minute intervals. Each due article joins its product page, Articles index and sitemap when the cache refreshes. Confirm the status, canonical, date, internal links and sitemap entry on publication.

Only canonical, published URLs belong in the sitemap. A published CMS change supplies its modification date. Templates supply a per-page canonical, a visible breadcrumb and corresponding structured data on offers and articles. Media delivery is available to crawlers. Keep search previews and bots eligible to read the visible copy. Google links AI eligibility to normal indexing and snippet eligibility. [Google Search guidance](https://developers.google.com/search/docs/appearance/ai-features)

For existing CMS content, `npm run cms:release-geo` previews page updates and corrections to the published Starter Kit and factory workflow guides. Review the field differences and any conflicts before applying changes to an authorised target. The update preserves editorial changes and skips draft and scheduled records. It creates no articles. The older `cms:release-search` workflow for staging guides is separate.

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
