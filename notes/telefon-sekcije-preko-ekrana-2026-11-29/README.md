# Sekcije više od jednog ekrana na telefonu (29.11.2026)

Tvoje „pošalji mi screenshot svake sekcije koja prelazi više od jedne visine ekrana (100vh)“. Telefon 390 × 844, staging. Na sajtu ništa nije menjano.

- Na svakom listu su sekcije jedne stranice jedna pored druge, u pravoj veličini; crvena isprekidana linija je granica jednog ekrana (844 px).
- Footer je isti na svakoj stranici, pa je prikazan jednom (`22-footer.jpg`). Blog postovi imaju isti raspored, pa je prikazan jedan (partner post), a visine svih 23 su u tabeli ispod.
- Brojke „Measured after launch“ (Services, 4 servisne, Our Work): tamni prazan deo ispod krugova je prostor za skrolovanje. Krugovi i brojke stoje na ekranu dok se skroluje, a krugovi se pune.
- Snimci: `notes/qa-2026-11-28-2/tall-shots.js`, listovi: `tall-sheets.py`.

| List | Stranica | Sekcije (visina na telefonu) |
|---|---|---|
| `01-home.jpg` | Home | home-hero 1.052 px (1,2 ekr.); trusted 1.282 px (1,5 ekr.); home-projects 1.474 px (1,7 ekr.); home-ways 1.516 px (1,8 ekr.); home-why 1.163 px (1,4 ekr.); video-testimonials 1.117 px (1,3 ekr.); home-crew 1.573 px (1,9 ekr.); reviews 857 px (1,0 ekr.) |
| `02-about.jpg` | /about | about-story 1.135 px (1,3 ekr.); team 1.145 px (1,4 ekr.); about-timeline 956 px (1,1 ekr.); about-photos 1.460 px (1,7 ekr.); reviews 857 px (1,0 ekr.) |
| `03-services.jpg` | /services | trusted 1.282 px (1,5 ekr.); services-tabs 1.284 px (1,5 ekr.); services-compare 1.052 px (1,2 ekr.); services-ask 1.133 px (1,3 ekr.); svc-section-dark 1.939 px (2,3 ekr.); reviews 857 px (1,0 ekr.); svc-section-dark 903 px (1,1 ekr.) |
| `04-services-design-development.jpg` | /services/design-development | svc-hero 860 px (1,0 ekr.); trusted is-launch 1.282 px (1,5 ekr.); svc-section-dark 1.139 px (1,3 ekr.); svc-section-dark 1.425 px (1,7 ekr.); svc-section-dark 1.939 px (2,3 ekr.); video-testimonials 1.117 px (1,3 ekr.); reviews 857 px (1,0 ekr.); svc-section-dark 903 px (1,1 ekr.) |
| `05-services-webflow-development.jpg` | /services/webflow-development | svc-hero 860 px (1,0 ekr.); trusted is-build 1.282 px (1,5 ekr.); svc-section-dark is-build 1.139 px (1,3 ekr.); svc-section-dark 1.425 px (1,7 ekr.); svc-section-dark 1.939 px (2,3 ekr.); video-testimonials 1.117 px (1,3 ekr.); reviews 857 px (1,0 ekr.); svc-section-dark 903 px (1,1 ekr.) |
| `06-services-seo-aeo.jpg` | /services/seo-aeo | svc-hero 860 px (1,0 ekr.); trusted is-seo 1.282 px (1,5 ekr.); svc-section-dark is-seo 1.179 px (1,4 ekr.); svc-section-dark 1.425 px (1,7 ekr.); svc-section-dark 1.939 px (2,3 ekr.); video-testimonials 1.117 px (1,3 ekr.); reviews 857 px (1,0 ekr.); svc-section-dark 903 px (1,1 ekr.) |
| `07-services-growth.jpg` | /services/growth | svc-hero 860 px (1,0 ekr.); trusted is-plus 1.282 px (1,5 ekr.); svc-section-dark is-plus 1.139 px (1,3 ekr.); svc-section-dark 1.425 px (1,7 ekr.); svc-section-dark 1.939 px (2,3 ekr.); video-testimonials 1.117 px (1,3 ekr.); reviews 857 px (1,0 ekr.); svc-section-dark 903 px (1,1 ekr.) |
| `08-pricing.jpg` | /pricing | pr-hero 1.759 px (2,1 ekr.); pr-section is-light 2.031 px (2,4 ekr.); pr-section is-dark 1.327 px (1,6 ekr.); pr-section is-dark 954 px (1,1 ekr.); video-testimonials 1.117 px (1,3 ekr.); pr-section is-faq 944 px (1,1 ekr.) |
| `09-our-work.jpg` | /our-work | ow-hero 1.352 px (1,6 ekr.); ow-case 1.043 px (1,2 ekr.); ow-work 3.745 px (4,4 ekr.); ow-numbers 1.939 px (2,3 ekr.); video-testimonials 1.117 px (1,3 ekr.) |
| `10-our-work-ballerine.jpg` | /our-work/ballerine | cs-hero 1.043 px (1,2 ekr.); cs-body 4.799 px (5,7 ekr.); cs-next 871 px (1,0 ekr.) |
| `11-our-work-shiftolic.jpg` | /our-work/shiftolic | cs-hero 1.002 px (1,2 ekr.); cs-body 4.416 px (5,2 ekr.); cs-next 871 px (1,0 ekr.) |
| `12-our-work-sustain-commercial-solar.jpg` | /our-work/sustain-commercial-solar | cs-hero 1.041 px (1,2 ekr.); cs-body 4.506 px (5,3 ekr.); cs-next 871 px (1,0 ekr.) |
| `13-our-work-trak-pro.jpg` | /our-work/trak-pro | cs-hero 1.041 px (1,2 ekr.); cs-body 4.994 px (5,9 ekr.); cs-next 871 px (1,0 ekr.) |
| `14-our-work-veyor-digital.jpg` | /our-work/veyor-digital | cs-hero 1.041 px (1,2 ekr.); cs-body 7.128 px (8,4 ekr.); cs-next 872 px (1,0 ekr.) |
| `15-resources.jpg` | /resources | res-notes 1.430 px (1,7 ekr.); res-cases 1.013 px (1,2 ekr.) |
| `16-blog.jpg` | /blog | ins-hero 975 px (1,2 ekr.); ins-list 3.778 px (4,5 ekr.) |
| `17-blog-nues-is-officialy-certified-webflow-partner.jpg` | /blog/nues-is-officialy-certified-webflow-partner | bp-main 5.943 px (7,0 ekr.); bp-more 1.340 px (1,6 ekr.) |
| `18-careers.jpg` | /careers | careers-hero 894 px (1,1 ekr.); careers-values 853 px (1,0 ekr.); careers-benefits 871 px (1,0 ekr.); team 1.145 px (1,4 ekr.) |
| `19-lets-talk.jpg` | /lets-talk | lt-hero 1.533 px (1,8 ekr.) |
| `20-privacy-policy.jpg` | /privacy-policy | content28 3.256 px (3,9 ekr.) |
| `21-terms-of-service.jpg` | /terms-of-service | content28 4.304 px (5,1 ekr.) |
| `22-footer.jpg` | Footer (isti na svakoj stranici) | padding-global is-wide 1.303 px (1,5 ekr.) |

**Blog postovi (svih 23):** tekst posta (`bp-main`) je najduži deo stranice; ispod su i naslov (`bp-hero`, na nekim postovima malo viši od ekrana) i „More insights“ (`bp-more`, 1.340 px).

| Post | Sekcije |
|---|---|
| webflow-vs-wordpress-for-b2b-saas-in-2026-whats-changed-and-when-each-one-wins | bp-hero 906 px; bp-main 19.290 px; bp-more 1.340 px |
| best-15-webflow-apps-for-marketing-teams-in-2026 | bp-main 15.915 px; bp-more 1.340 px |
| webflow-vs-squarespace-in-2026-when-each-one-makes-sense | bp-hero 868 px; bp-main 15.898 px; bp-more 1.340 px |
| webflow-vs-wix-in-2026-which-one-is-right-for-your-site | bp-main 15.412 px; bp-more 1.340 px |
| webflow-forms-in-2026-how-to-turn-them-into-a-lead-engine | bp-main 14.630 px; bp-more 1.340 px |
| webflow-vs-framer-in-2026-which-one-is-right-for-your-site | bp-main 14.298 px; bp-more 1.340 px |
| aeo-vs-seo-in-2026-whats-the-difference-and-why-it-matters | bp-main 13.739 px; bp-more 1.340 px |
| b2b-saas-seo-in-2026-a-strategy-guide-for-marketing-leaders | bp-main 13.495 px; bp-more 1.340 px |
| aeo-for-marketing-teams-what-you-can-do-without-a-developer | bp-hero 868 px; bp-main 13.224 px; bp-more 1.340 px |
| saas-content-marketing-in-2026-a-strategy-guide | bp-main 12.937 px; bp-more 1.340 px |
| how-to-improve-your-website-conversion-rate-in-2026 | bp-main 12.273 px; bp-more 1.340 px |
| aeo-tools-in-2026-what-you-actually-need-to-optimize-for-ai-search | bp-hero 868 px; bp-main 11.771 px; bp-more 1.340 px |
| is-webflow-good-for-ecommerce-an-honest-answer-for-2026 | bp-hero 868 px; bp-main 10.944 px; bp-more 1.340 px |
| webflow-for-b2b-lead-generation-how-to-turn-your-site-into-a-pipeline-engine | bp-hero 868 px; bp-main 10.853 px; bp-more 1.340 px |
| sanity-vs-webflow-cms-which-one-your-team-actually-needs | bp-main 8.587 px; bp-more 1.340 px |
| how-to-delete-a-cms-collection-page-in-webflow-without-breaking-your-site | bp-hero 868 px; bp-main 8.511 px; bp-more 1.340 px |
| source-by-webflow-what-it-is-and-what-it-means-for-teams-on-webflow | bp-hero 868 px; bp-main 8.301 px; bp-more 1.340 px |
| webflow-templates-how-to-choose-one-and-when-to-go-custom | bp-main 8.102 px; bp-more 1.340 px |
| the-signs-your-current-webflow-site-is-holding-your-business-back | bp-hero 868 px; bp-main 7.820 px; bp-more 1.340 px |
| three-webflow-features-from-2026-worth-paying-attention-to-and-one-to-skip | bp-hero 906 px; bp-main 7.720 px; bp-more 1.340 px |
| from-guests-to-sponsors-notes-from-flow-conf-2026 | bp-main 7.474 px; bp-more 1.340 px |
| the-website-redesign-process-a-step-by-step-guide | bp-main 6.567 px; bp-more 1.340 px |
| nues-is-officialy-certified-webflow-partner | bp-main 5.943 px; bp-more 1.340 px |
