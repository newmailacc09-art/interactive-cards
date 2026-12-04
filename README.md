# Interactive Cards — Vercel version

Static site, no build step, no framework. Upload this whole folder to the
GitHub repo `newmailacc09-art/interactive-cards` and deploy it on Vercel.

## Files

| File | What it is |
|---|---|
| `index.html` | Card creator app — 7 events (Valentine, Can I See You, Coffee Date, Kiss, Hug, Sorry, Thank You), each with its own design, bear scene, Yes-grows / No-cycles behaviour. The card link is generated from the page's own URL, so on Vercel the shared links are `...vercel.app` links — no Muse name anywhere. |
| `hira.html` | Hira's Coffee Date card — "Hira, aj mosam bht piara hai, thand hai — kia tum mere sath coffee piyogi?" from Shahzaib. Bear with coffee, falling snow, No cycles, Yes grows, success "Knew you would say yes! — Coffee date pakki!" |
| `stats.html` | Stats page for Shahzaib — reads `card_events` from Supabase and shows per card: recipient, event, times opened, total No clicks, Yes or not yet, last activity. Auto-refreshes every 30 seconds. |
| `supabase.js` | Shared Supabase config + `trackCardEvent()` used by both card pages, and `supabaseFetchEvents()` used by stats.html. |
| `vercel.json` | Clean URLs, so `/hira` works as well as `/hira.html`. |

## Tracking (Supabase)

- Project: `interactive-cards` — https://vcwmgnxlkjbhjhzlsxpb.supabase.co
- Table: `card_events` (id, card_slug, recipient_name, event_type, action, no_count, created_at)
- Actions logged: `card_opened` (link opened), `no_click` (each No press, with running `no_count`), `yes_click` (once per card view).
- All tracking calls fail silently — if Supabase is unreachable or the key
  is not set yet, the cards still work fully.

## Setup — do this BEFORE deploying (1 minute)

1. Supabase dashboard → project `interactive-cards` → **Settings → API Keys**
   → copy the **anon public** key.
2. Open `supabase.js` and paste it in place of `PASTE_YOUR_ANON_KEY_HERE`
   (keep the quotes). Only that one line changes.
3. Upload this folder to GitHub repo `newmailacc09-art/interactive-cards`.
4. Vercel → Add New → Project → Import the `interactive-cards` repo →
   Framework Preset: **Other** (no build command, no output directory) → Deploy.
5. Test: open `/hira.html`, click No twice, click Yes, then open
   `/stats.html` — Hira's card should show 2 No clicks and Yes done.
   The same rows also appear in Supabase → Table Editor → `card_events`.

## No branding

No Muse logo, watermark, "Made with Muse" text, or muse.ai links anywhere
in these files. The only external loads are Google Fonts.
