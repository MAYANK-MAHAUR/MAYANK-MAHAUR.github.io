# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Hack Clubbers, hackathon teammates, and fellow builders visiting to see what Mayank Mahaur ships across software, AI agents, security, and hardware, and to reach out for collaboration or hang out across socials.

## Product Purpose
Personal portfolio and maker hub showcasing Mayank Mahaur's real shipped builds, Hack Club YSWS projects, KiCad/Onshape hardware designs, hackathon wins, live activity/socials, and personality in one memorable place. Success means a visitor understands who he is, explores his best work in seconds, and can easily connect via GitHub, X/Twitter, Discord, Hack Club Slack, or email.

## Positioning
Combines a distinct personal builder identity (software, AI agents, cybersecurity learning, Hack Club, and custom KiCad/Onshape/firmware hardware) with real shipped proof: 1st place in Sentient Labs OfficeQA (`SENTIENT_ARENA`), Morph Build Sprint track win (`PAYMEMO`), live deployments, and live social previews (GitHub contribution graph, featured X posts, Discord presence via Lanyard, unique visitor counter, and full-length YouTube Music playback).

## Operating Context
Single-page Vite + React + TypeScript + Tailwind CSS v4 web app (`e:\portfolio`), responsive across desktop and mobile (`390x844` verified). Live previews fetch public APIs client-side with `localStorage` caching.

## Capabilities and Constraints
- **Real content only:** Top 5 curated software/AI/security projects (`BYTER`, `SENTIENT_ARENA`, `PAYMEMO`, `TRIPWEAVE`, `GUARDIAN_SENTINEL`), dedicated expandable Hack Club projects drawer (`PAWPAD`, `HOW DOES ELECTRICITY WORK?`, `BLUETOOTH_SPLITTER`), Hardware Lab (`BLUETOOTH_SPLITTER`, `PAWPAD`), and Recognition (`SENTIENT OFFICEQA`, `MORPH BUILD SPRINT`, `#CLAWDKITCHEN`).
- **Hardware scope:** No soldering references anywhere. Hardware work is strictly KiCad PCB design, Onshape CAD modeling, and firmware (CircuitPython / C++ on ESP32 / RP2040).
- **Copy rules:** Zero em dashes anywhere in copy or UI. No `Scrapbook`, no `VEX // BUILDER`, no `REPLAY` button, no `OPEN TO COLLABS` badge, no exact birth date exposed publicly (`16 y/o` only).
- **Intro & media:** Preserve `public/art/intro.mp4` zero-click auto-start intro (1s black, 2 blinks, 1s black, natural speed ramp, Veo corner watermark blacked out, no face censorship), `public/audio/pew.mp3`, and random full-length Tame Impala track via YouTube Music player.
- **Gallery:** Kept intentionally empty (`GALLERY_ITEMS = []`) until the owner adds personal photos. Do not remove the gallery component or add placeholder photos.
- **Undecided / future:** Real build/personal photos for the gallery; optional additional Hack Club repo entries; optional Discord `discord.gg/lanyard` server join to activate live presence; custom production domain/deployment.

## Brand Commitments
- **Name:** Mayank Mahaur (`CODER`, `HARDWARE`, `HACK CLUBBER`).
- **Voice:** Casual, honest, builder-first ("HEY!! I am Mayank Mahaur", concise impact lines, zero corporate fluff).
- **Binding socials:** GitHub (`https://github.com/MAYANK-MAHAUR/`), X/Twitter (`https://x.com/_MAYANKMAHAUR_`), Discord (`um.mayankmahaur`, ID `835074252981010472`), Hack Club Slack (`https://hackclub.enterprise.slack.com/team/U0BNVKGBZJ5`), Email (`mayankmahaurhere@gmail.com`).

## Evidence on Hand
- Public GitHub repos & verified `raw.githubusercontent.com` / OpenGraph previews for `Byter`, `sentient_arena`, `Paymemo`, `TripWeave`, `SAFETY_AGENT`, `PawPad`, `how-does-electricity-works`, `bluetooth-splitter`, and `BaseTrust`.
- Uploaded CAD asset: `public/art/bluetooth-splitter-cad.png`.
- Intro video & audio assets: `public/art/intro.mp4`, `public/audio/pew.mp3`.
- Verified live integrations: GitHub contribution heatmap (`jogruber.de`), featured X posts (`api.fxtwitter.com`), YouTube Music official `tameimpalaVEVO` track IDs, SHA-256 IP+browser unique visitor counter (`abacus.jasoncameron.dev`).
- Absences not to fabricate: No gallery photos yet, no bug bounty hall-of-fame claims or CV/resume file yet.

## Product Principles
1. **Real shipped proof first:** Every highlighted project, win, and image traces to real repos and verified assets.
2. **Respect visitor attention:** Zero-click fast entry, hover-intent non-blocking previews, scannable concise cards, and effortless mobile usability.
3. **Personal and honest:** Keep exact builder voice, quirks, and constraints intact without corporate filler or fabricated metrics.
4. **Privacy-minded by default:** Hash visitor IPs client-side (never store raw IPs) and avoid exposing exact birth dates publicly.

## Accessibility & Inclusion
- Maintain WCAG 2.1 AA contrast across all four themes (`OLIVE`, `DARK`, `AMBER`, `WHITE`).
- Preserve keyboard navigation (`focus-visible`, `Escape` dismissal, `ArrowLeft`/`ArrowRight` in gallery lightbox) and `prefers-reduced-motion` support.
