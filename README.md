# NetKit — Your Home Internet, Sorted

**Live:** https://abhiramunni.github.io/netkit/

Stop paying for speed you don't use. Stop suffering the speed you do need. NetKit works out how fast your home actually needs to be, finds the cheapest Indian fibre plan that fits, and keeps your router, renewal and dead zones in order. All on your device, no account, no server.

## What it does

- **Speed finder** — sliders for people, 4K streams, video calls, gamers and big downloads add up what everything needs at the same moment. Default home (2 people, 1 stream in 4K, 2 calls): 55 Mbps needed, buy the 100 Mbps tier.
- **Plan finder** — twelve real Indian fibre plans (JioFiber, Airtel Xstream, BSNL Bharat Fibre, Excitel, Tata Play Fiber) with indicative prices checked 30 Nov 2026. Filter by budget, minimum speed and provider. "Best for you" is the cheapest plan at or above the speed your home needs (Excitel 100 Mbps, ₹499/mo by default); "Best value" is the cheapest per Mbps (Tata Play Fiber 1 Gbps, ₹4.25/Mbps).
- **Home map** — a tap-the-room floor plan (living room, bedroom, study corner, kitchen) with plain-words coverage tips and signal strength for each room, plus a router-placement guide.
- **Data use estimator** — sliders for HD/4K hours, calls, gaming and downloads. Default home: ~557 GB a month, about 17% of the 3,300 GB fair-use limit on most unlimited plans.
- **Download-time calculator** — file size + speed = honest wait time. A 50 GB game takes about 1 hr 7 min at 100 Mbps, 3 hrs 42 min at 30 Mbps, 7 min at 1 Gbps.
- **My plan tracker** — save your plan, monthly cost and renewal date; NetKit counts down the days (sample: JioFiber 100 Mbps, ₹825/mo, renews 15 Dec 2026) and shows the switch-and-save maths (₹326/mo, ₹3,912/yr vs Excitel 100).
- **Outage help** — a 5-step check-in-order list (restart, lights, cable, another device, provider app) plus helplines: JioFiber 1800-896-9999, Airtel 121, BSNL 1800-345-1500, ACT 080-4284-0000.
- **Six guides** — what Mbps means, 2.4 vs 5 GHz, why calls freeze, FUP/"unlimited", mesh vs extender vs cable, and when 1 Gbps is actually worth it.
- **Settings** — copy a plain-text internet summary, remove the sample plan, or erase everything (two taps). Everything is stored in localStorage only.

## Design

Warm editorial palette (ivory paper, espresso ink, bronze, amber, terracotta), Fraunces + Inter, a full-screen cinematic intro with animated Wi-Fi arcs and a staggered title (quick version on return visits), Ken Burns drift on the two AI-generated photos, a 3-step onboarding tour, and a "home network map" layout built around the tap-the-room floor plan — structurally different from the journey atlas, greenhouse shelf and buyer's clipboard of the last three apps.

## Facts, checked 30 Nov 2026

- JioFiber 30 Mbps ₹399 + GST (≈₹471/mo); JioFiber 100 Mbps ₹699 + GST (≈₹825/mo); Airtel Xstream 100 Mbps ₹799 + GST (≈₹943/mo); BSNL Bharat Fibre 100 Mbps ₹799 plan (3,300 GB); Excitel 100 Mbps ₹499/mo; Tata Play Fiber 50 Mbps ₹649/mo incl. GST (12-mo); Tata Play Fiber 1 Gbps ₹4,248/mo incl. GST (12-mo). Read from the providers' own sites and plan trackers on 30 Nov 2026; GST is 18%.
- Speed maths: 4K streaming ≈ 25 Mbps, HD ≈ 5 Mbps (3 GB/hour), a video call ≈ 5 Mbps (1.5 GB/hour), online gaming ≈ 15 Mbps, 4K ≈ 7 GB/hour. 100 Mbps downloads at about 12.5 MB/s.
- Most "unlimited" Indian fibre plans carry a 3,300 GB/month fair-use limit.

## QA

64/64 headless jsdom assertions pass, node --check clean, zero uncaught JS errors, no pictographic emoji. Two real bugs found and fixed pre-publish: the plan grid's default speed filter hid 3 of the 12 plans, and the per-Mbps figure was rounded to whole rupees by the currency formatter.

Verified live 1 Dec 2026: intro, hero, speed finder (55 Mbps → 100 Mbps tier), 12 plans, home map, usage estimator, My plan tracker and outage help all render; both photos display.
